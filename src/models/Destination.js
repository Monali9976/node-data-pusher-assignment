
const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  account:{type:mongoose.Schema.Types.ObjectId,ref:'Account'},
  url:String, method:{type:String,default:'POST'}, headers:Object,
  created_at:{type:Date,default:Date.now}
});
module.exports=mongoose.model('Destination',schema);
