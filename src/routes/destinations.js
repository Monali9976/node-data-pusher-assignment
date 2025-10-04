
const express = require('express');
const Destination = require('../models/Destination');
const auth = require('../middlewares/auth');
const memberCheck = require('../middlewares/memberCheck');
const router = express.Router();

router.post('/:account_id', auth, memberCheck(true), async (req,res)=>{
  const d = new Destination({ account: req.account._id, url: req.body.url, method: req.body.method || 'POST', headers: req.body.headers || {} });
  await d.save();
  res.json({ success:true, destination: d });
});

router.get('/:account_id', auth, memberCheck(false), async (req,res)=>{
  const dests = await Destination.find({ account: req.account._id });
  res.json({ success:true, destinations: dests });
});

module.exports = router;
