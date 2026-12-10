const mongoose = require('mongoose');
 
const userSchema = new mongoose.Schema({
    userName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true, enum: ['Educator', 'Student', 'user'] }
}, {
    timestamps: true
});
 
const User = mongoose.model('User', userSchema);
module.exports = User;