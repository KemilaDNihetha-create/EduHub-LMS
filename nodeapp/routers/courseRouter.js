const express = require('express');
const router = express.Router();
const { validateToken } = require('../authUtils');
const {
    getAllCourses,
    getCourseById,
    getCoursesByEducatorId,
    addCourse,
    updateCourse,
    deleteCourse
} = require('../controllers/courseController');

// Public routes
router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.get('/educator/:educatorId', getCoursesByEducatorId);

// Protected routes (require authentication)
router.post('/', validateToken, addCourse);
router.put('/:id', validateToken, updateCourse);
router.delete('/:id', validateToken, deleteCourse);

module.exports = router;
