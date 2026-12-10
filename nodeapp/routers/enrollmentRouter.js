const express = require('express');
const router = express.Router();
const { validateToken } = require('../authUtils');
const {
    getAllEnrollments,
    getEnrollmentsByCourseId,
    getEnrollmentById,
    getEnrollmentsByUserId,
    addEnrollment,
    updateEnrollment,
    deleteEnrollment,
    getEnrollmentsByEducatorId
} = require('../controllers/enrollmentController');

// All enrollment routes require authentication
router.use(validateToken);

// Read routes
router.get('/', getAllEnrollments);
router.get('/course/:courseId', getEnrollmentsByCourseId);
router.get('/user/:userId', getEnrollmentsByUserId);
router.get('/:id', getEnrollmentById);
router.get('/educator/:educatorId', getEnrollmentsByEducatorId);

// Write routes
router.post('/', addEnrollment);
router.put('/:id', updateEnrollment);
router.delete('/:id', deleteEnrollment);

module.exports = router;
