
const express = require('express');
const Log = require('../models/Log');
const Account = require('../models/Account');
const AccountMember = require('../models/AccountMember');
const auth = require('../middlewares/auth');
const router = express.Router();

router.get('/', auth, async (req,res)=>{
  const { account_id, status, event_id, from, to, limit=50, page=1 } = req.query;
  const filter = {};
  if(account_id){
    const acc = await Account.findOne({ account_id }); if(!acc) return res.status(404).json({ success:false, message:'Account not found' });
    if(!req.user) return res.status(401).json({ success:false, message:'Login required' });
    const member = await AccountMember.findOne({ account: acc._id, user: req.user._id }); if(!member) return res.status(403).json({ success:false, message:'Not a member' });
    filter.account = acc._id;
  }
  if(status) filter.status = status;
  if(event_id) filter.event_id = event_id;
  if(from || to) filter.received_timestamp = {};
  if(from) filter.received_timestamp.$gte = new Date(from);
  if(to) filter.received_timestamp.$lte = new Date(to);
  const logs = await Log.find(filter).skip((page-1)*limit).limit(Number(limit)).sort({ received_timestamp:-1 });
  res.json({ success:true, logs });
});

module.exports = router;
