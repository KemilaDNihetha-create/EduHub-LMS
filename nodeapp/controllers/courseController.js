const Course = require('../models/courseModel');

/**
 * Get all courses with optional search, sort, and pagination
 * GET /api/courses
 */
const getAllCourses = async (req, res) => {
    try {
        const { search, sort, page = 1, limit = 10 } = req.query;

        let searchQuery = {};
        if (search) {
            searchQuery = {
                $or: [
                    { title: { $regex: search, $options: 'i' } },
                    { category: { $regex: search, $options: 'i' } }
                ]
            };
        }

        // DEFAULT: Newest first (createdAt: -1)
        const sortOptions = sort ? { [sort]: 1 } : { createdAt: -1 };
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const courses = await Course.find(searchQuery)
            .populate('educatorId', 'userName email')
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Course.countDocuments(searchQuery);

        res.status(200).json({
            courses,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit))
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
/**
 * Get course by ID
 * GET /api/courses/:id
 */
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (course && course.populate) {
            await course.populate('educatorId', 'userName email');
        }

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.status(200).json(course);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Get courses by educator ID
 * GET /api/courses/educator/:educatorId
 */
const getCoursesByEducatorId = async (req, res) => {
    try {
        const courses = await Course.find({ educatorId: req.params.educatorId })
            .populate('educatorId', 'userName email');

        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Add a new course
 * POST /api/courses
 */
const addCourse = async (req, res) => {
    try {
        const courseData = { ...req.body };

        const newCourse = await Course.create(courseData);

        res.status(200).json({
            message: 'Course added successfully',
            course: newCourse
        });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Update an existing course
 * PUT /api/courses/:id
 */
const updateCourse = async (req, res) => {
    try {
        const updatedCourse = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedCourse) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.status(200).json({
            message: 'Course updated successfully',
            course: updatedCourse
        });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Delete a course
 * DELETE /api/courses/:id
 */
const deleteCourse = async (req, res) => {
    try {
        const deletedCourse = await Course.findByIdAndDelete(req.params.id);

        if (!deletedCourse) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.status(200).json({ message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

module.exports = {
    getAllCourses,
    getCourseById,
    getCoursesByEducatorId,
    addCourse,
    updateCourse,
    deleteCourse
};
