const express = require('express');
const router = express.Router();
const { validateToken } = require('../authUtils');
const {
    getAllMaterials,
    getMaterialById,
    getMaterialsByCourseId,
    addMaterial,
    updateMaterial,
    deleteMaterial
} = require('../controllers/materialController');

// Public routes (for enrolled students)
router.get('/', getAllMaterials);
router.get('/course/:courseId', getMaterialsByCourseId);
router.get('/:id', getMaterialById);

// Protected routes (for educators)
router.post('/', validateToken, addMaterial);
router.put('/:id', validateToken, updateMaterial);
router.delete('/:id', validateToken, deleteMaterial);

module.exports = router;
