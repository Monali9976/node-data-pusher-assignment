
const express = require('express');
const { body, validationResult } = require('express-validator');
const Account = require('../models/Account');
const AccountMember = require('../models/AccountMember');
const auth = require('../middlewares/auth');
const router = express.Router();

router.post('/', auth, [ body('account_name').notEmpty() ], async (req,res)=>{
  if(!req.user) return res.status(401).json({ success:false, message:'Login required' });
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
  const acc = new Account({ account_name: req.body.account_name }); await acc.save();
  const m = new AccountMember({ account: acc._id, user: req.user._id, role: 'admin' }); await m.save();
  res.json({ success:true, account: acc });
});

router.delete('/:account_id', auth, async (req,res)=>{
  if(!req.user) return res.status(401).json({ success:false, message:'Login required' });
  const acc = await Account.findOne({ account_id: req.params.account_id }); if(!acc) return res.status(404).json({ success:false, message:'Not found' });
  const member = await AccountMember.findOne({ account: acc._id, user: req.user._id }); if(!member || member.role !== 'admin') return res.status(403).json({ success:false, message:'Admin required' });
  await acc.remove();
  res.json({ success:true, message:'Deleted with cascade' });
});

module.exports = router;
