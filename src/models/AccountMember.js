
const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  account:{type:mongoose.Schema.Types.ObjectId,ref:'Account',required:true},
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  role:{type:String,enum:['admin','user'],default:'user'},
  created_at:{type:Date,default:Date.now}
});
module.exports=mongoose.model('AccountMember',schema);
