const Material = require('../models/materialModel');

/**
 * Get all materials
 * GET /api/materials
 */
const getAllMaterials = async (req, res) => {
    try {
        const materials = await Material.find({})
            .populate('courseId', 'title');

        res.status(200).json(materials);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Get material by ID
 * GET /api/materials/:id
 */
const getMaterialById = async (req, res) => {
    try {
        const material = await Material.findById(req.params.id);
        if (material && material.populate) {
            await material.populate('courseId', 'title description');
        }

        if (!material) {
            return res.status(404).json({ message: 'Material not found' });
        }

        res.status(200).json(material);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Get materials by course ID
 * GET /api/materials/course/:courseId
 */
const getMaterialsByCourseId = async (req, res) => {
    try {
        const materials = await Material.find({ courseId: req.params.courseId })
            .populate('courseId', 'title');

        res.status(200).json(materials);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Add a new material
 * POST /api/materials
 */
const addMaterial = async (req, res) => {
    try {
        const materialData = {
            ...req.body,
            uploadDate: new Date()
        };

        const newMaterial = await Material.create(materialData);

        res.status(200).json({
            message: 'Material added successfully',
            material: newMaterial
        });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Update an existing material
 * PUT /api/materials/:id
 */
const updateMaterial = async (req, res) => {
    try {
        const updatedMaterial = await Material.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedMaterial) {
            return res.status(404).json({ message: 'Material not found' });
        }

        res.status(200).json({
            message: 'Material updated successfully',
            material: updatedMaterial
        });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Delete a material
 * DELETE /api/materials/:id
 */
const deleteMaterial = async (req, res) => {
    try {
        const deletedMaterial = await Material.findByIdAndDelete(req.params.id);

        if (!deletedMaterial) {
            return res.status(404).json({ message: 'Material not found' });
        }

        res.status(200).json({ message: 'Material deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

module.exports = {
    getAllMaterials,
    getMaterialById,
    getMaterialsByCourseId,
    addMaterial,
    updateMaterial,
    deleteMaterial
};
