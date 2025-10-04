
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const schema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  created_at: { type: Date, default: Date.now }
});
schema.pre('save', async function(next){ if(!this.isModified('password')) return next(); this.password = await bcrypt.hash(this.password,10); next(); });
schema.methods.comparePassword = function(p){ return bcrypt.compare(p,this.password); };
module.exports = mongoose.model('User', schema);
