const mongoose = require('mongoose');
 
const materialSchema = new mongoose.Schema({
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    url: {
        type: String,
        required: true
    },
    uploadDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    contentType: {
        type: String,
        required: true,
        enum: ['pdf', 'link']
    },
    file: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});
 
const Material = mongoose.model('Material', materialSchema);
 
module.exports = Material;
 