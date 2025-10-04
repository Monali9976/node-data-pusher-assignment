
const express=require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Account = require('../models/Account');
const AccountMember = require('../models/AccountMember');
const router = express.Router();

router.post('/signup',[ body('email').isEmail(), body('password').isLength({min:6}) ], async (req,res)=>{
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
  const { email, password } = req.body;
  if (await User.findOne({ email })) return res.status(400).json({ success:false, message:'User exists' });
  const u = new User({ email, password }); await u.save();
  const token = jwt.sign({ id: u._id }, process.env.JWT_SECRET || 'secret');
  res.json({ success:true, token });
});

router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  const u = await User.findOne({ email }); if(!u) return res.status(400).json({ success:false, message:'Invalid' });
  const ok = await u.comparePassword(password); if(!ok) return res.status(400).json({ success:false, message:'Invalid' });
  const token = jwt.sign({ id: u._id }, process.env.JWT_SECRET || 'secret');
  res.json({ success:true, token });
});

router.post('/invite', async (req,res)=>{
  const { email, account_id, role } = req.body;
  if(!email || !account_id) return res.status(400).json({ success:false, message:'Missing' });
  const acc = await Account.findOne({ account_id }); if(!acc) return res.status(404).json({ success:false, message:'Account not found' });
  let user = await User.findOne({ email });
  if(!user){ user = new User({ email, password: Math.random().toString(36).slice(-8) }); await user.save(); }
  const member = new AccountMember({ account: acc._id, user: user._id, role: role === 'admin' ? 'admin' : 'user' });
  await member.save();
  res.json({ success:true, member });
});

module.exports = router;
