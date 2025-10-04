
const express = require('express');
const AccountMember = require('../models/AccountMember');
const auth = require('../middlewares/auth');
const memberCheck = require('../middlewares/memberCheck');
const router = express.Router();

router.get('/:account_id', auth, memberCheck(false), async (req,res)=>{
  const members = await AccountMember.find({ account: req.account._id }).populate('user','email');
  res.json({ success:true, members });
});

router.delete('/:account_id/:member_id', auth, memberCheck(true), async (req,res)=>{
  await AccountMember.findByIdAndDelete(req.params.member_id);
  res.json({ success:true });
});

router.put('/:account_id/:member_id', auth, memberCheck(true), async (req,res)=>{
  const m = await AccountMember.findByIdAndUpdate(req.params.member_id, { role: req.body.role }, { new: true });
  res.json({ success:true, member: m });
});

module.exports = router;
