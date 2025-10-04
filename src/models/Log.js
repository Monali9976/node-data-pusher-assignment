
const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  event_id:{type:String},
  account:{type:mongoose.Schema.Types.ObjectId,ref:'Account'},
  destination:{type:mongoose.Schema.Types.ObjectId,ref:'Destination'},
  received_data:Object,
  status:{type:String,default:'pending'},
  received_timestamp:{type:Date,default:Date.now},
  processed_timestamp:Date,
  attempts:{type:Number,default:0}
});
module.exports=mongoose.model('Log',schema);
