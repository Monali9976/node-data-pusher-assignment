
const mongoose=require('mongoose');
const { nanoid } = require('nanoid');
const schema=new mongoose.Schema({
  account_id:{type:String,unique:true,default:()=>nanoid(10)},
  account_name:{type:String,required:true},
  app_secret_token:{type:String,required:true,default:()=>nanoid(24)},
  created_at:{type:Date,default:Date.now}
});
schema.pre('remove', async function(next){
  const Destination = require('./Destination');
  const Log = require('./Log');
  const AccountMember = require('./AccountMember');
  await Destination.deleteMany({ account: this._id });
  await Log.deleteMany({ account: this._id });
  await AccountMember.deleteMany({ account: this._id });
  next();
});
module.exports = mongoose.model('Account', schema);
