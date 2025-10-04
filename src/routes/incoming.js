
const express = require('express');
const rateLimit = require('express-rate-limit');
const Account = require('../models/Account');
const Log = require('../models/Log');
const Destination = require('../models/Destination');
const axios = require('axios');
const router = express.Router();

const createAccountLimiter = () => rateLimit({
  windowMs: 1000,
  max: 5,
  keyGenerator: (req) => req.account ? req.account.account_id : req.ip,
  handler: (req,res) => res.status(429).json({ success:false, message:'Too many requests' })
});

// In-memory job store (array of jobs). Each job: { eventId, accountId, data, attempts, nextRun }
const jobs = [];
// background processor checks due jobs and processes with retry/backoff
if (process.env.NODE_ENV !== 'test') {
setInterval(async ()=>{
  const now = Date.now();
  for(let i=0;i<jobs.length;i++){
    const job = jobs[i];
    if(job.nextRun > now) continue;
    // process
    const { eventId, accountId, data } = job;
    const dests = await Destination.find({ account: accountId });
    if(!dests || dests.length===0){
      await Log.findOneAndUpdate({ event_id: eventId }, { status:'failed', processed_timestamp: new Date(), attempts: job.attempts });
      jobs.splice(i,1); i--; continue;
    }
    let successAny = false;
    for(const d of dests){
      try{
        await axios({ url: d.url, method: d.method || 'POST', headers: d.headers || {}, data, timeout: 10000 });
        successAny = true;
        await Log.findOneAndUpdate({ event_id: eventId }, { status:'success', processed_timestamp: new Date(), destination: d._id, attempts: job.attempts+1 });
      }catch(e){
        // log attempt and continue
      }
    }
    if(successAny){
      jobs.splice(i,1); i--; // done
    } else {
      job.attempts = (job.attempts || 0) + 1;
      if(job.attempts >= 3){
        await Log.findOneAndUpdate({ event_id: eventId }, { status:'failed', processed_timestamp: new Date(), attempts: job.attempts });
        jobs.splice(i,1); i--; // give up
      } else {
        // exponential backoff: 2^attempts * 1000 ms
        const delay = Math.pow(2, job.attempts) * 1000;
        job.nextRun = Date.now() + delay;
      }
    }
  }
}, 1000);
}
router.post('/incoming_data', async (req,res)=>{
  const token = req.header('CL-X-TOKEN'); const eventId = req.header('CL-X-EVENT-ID');
  if(!token||!eventId) return res.status(400).json({ success:false, message:'Missing headers' });
  const account = await Account.findOne({ app_secret_token: token }); if(!account) return res.status(401).json({ success:false, message:'Invalid token' });
  req.account = account;
  const limiter = createAccountLimiter();
  limiter(req, res, async ()=>{
    // upsert log (idempotent)
    await Log.findOneAndUpdate({ event_id: eventId }, { account: account._id, received_data: req.body, status:'pending', received_timestamp: new Date() }, { upsert: true });
    // enqueue job with attempts=0 and nextRun=now
    jobs.push({ eventId, accountId: account._id, data: req.body, attempts: 0, nextRun: Date.now() });
    return res.json({ success:true, message:'Data Received' });
  });
});

module.exports = router;
