

const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    courseStartDate: { type: Date, required: true },
    courseEndDate: { type: Date, required: true },
    category: { type: String, required: true },
    level: { type: String, required: true, enum: ['Beginner', 'Intermediate', 'Advanced'] },
    educatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, {
    timestamps: true 
});

courseSchema.index({ createdAt: -1 });

const Course = mongoose.model('Course', courseSchema);
module.exports = Course;