
const Account = require('../models/Account');
const AccountMember = require('../models/AccountMember');
module.exports = function(requireAdmin=false){
  return async (req,res,next)=>{
    const accountId = req.params.account_id || req.body.account_id || req.query.account_id;
    if(!accountId) return res.status(400).json({ success:false, message:'account_id required' });
    const acc = await Account.findOne({ account_id: accountId });
    if(!acc) return res.status(404).json({ success:false, message:'Account not found' });
    req.account = acc;
    if(!req.user) return res.status(401).json({ success:false, message:'Login required' });
    const member = await AccountMember.findOne({ account: acc._id, user: req.user._id });
    if(!member) return res.status(403).json({ success:false, message:'Not a member' });
    if(requireAdmin && member.role !== 'admin') return res.status(403).json({ success:false, message:'Admin required' });
    req.member = member;
    next();
  };
};
