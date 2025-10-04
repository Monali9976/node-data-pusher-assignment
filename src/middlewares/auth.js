
const jwt = require('jsonwebtoken');
const User = require('../models/User');
module.exports = async function(req,res,next){
  const auth = req.headers.authorization;
  if(!auth) return next();
  const token = auth.split(' ')[1];
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(payload.id);
  }catch(e){ return res.status(401).json({ success:false, message:'Invalid token' }); }
  next();
};
