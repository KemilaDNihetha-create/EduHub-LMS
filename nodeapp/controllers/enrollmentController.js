const Enrollment = require('../models/enrollmentModel');
const Course = require('../models/courseModel')

/**
 * Get all enrollments
 * GET /api/enrollments
 */
const getAllEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({})
            .populate('userId', 'userName email')
            .populate('courseId', 'title description');
        console.log(enrollments)
        res.status(200).json(enrollments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

/**
 * Get enrollments by course ID
 * GET /api/enrollments/course/:courseId
 */

const getEnrollmentsByCourseId = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ courseId: req.params.courseId })
            .populate('userId', 'userName email mobile')
            .populate('courseId', 'title description')
            .sort({createdAt: -1});

        res.status(200).json(enrollments);

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Get enrollment by ID
 * GET /api/enrollments/:id
 */
const getEnrollmentById = async (req, res) => {
    try {
        const enrollment = await Enrollment.findById(req.params.id);
        if (enrollment && enrollment.populate) {
            await enrollment.populate('userId', 'userName email');
            await enrollment.populate('courseId', 'title description');
        }

        if (!enrollment) {
            return res.status(404).json({ message: 'Enrollment not found' });
        }

        res.status(200).json(enrollment);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Get enrollments by user ID
 * GET /api/enrollments/user/:userId
 */


const getEnrollmentsByUserId = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ userId: req.params.userId })
            .populate({
                path: 'courseId',
                // Select the fields you need from Course, including educatorId
                select: 'title description courseStartDate courseEndDate category level educatorId',
                // Nested populate: reach into the courseId and get the educator's userName
                populate: {
                    path: 'educatorId',
                    select: 'userName'
                }
            })
            .sort({createdAt: -1});

        res.status(200).json(enrollments);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Add a new enrollment
 * POST /api/enrollments
 */
const addEnrollment = async (req, res) => {
    try {
        const { userId, courseId } = req.body;
        const existingEnrollment = await Enrollment.findOne({ userId, courseId });
        if (existingEnrollment) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }

        const newEnrollment = await Enrollment.create({
            userId,
            courseId,
            enrollmentDate: new Date(),
            status: 'Pending'
        });

        res.status(200).json({
            message: 'Enrollment request submitted successfully',
            enrollment: newEnrollment
        });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};

/**
 * Update an existing enrollment (change status)
 * PUT /api/enrollments/:id
 */
const updateEnrollment = async (req, res) => {
    try {
        const updatedEnrollment = await Enrollment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        ).populate('userId', 'userName email')
            .populate('courseId', 'title');

        if (!updatedEnrollment) {
            return res.status(404).json({ message: 'Enrollment not found' });
        }

        res.status(200).json({
            message: 'Enrollment updated successfully',
            enrollment: updatedEnrollment
        });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
}

/**
 * Delete an enrollment
 * DELETE /api/enrollments/:id
 */
const deleteEnrollment = async (req, res) => {
    try {
        const deletedEnrollment = await Enrollment.findByIdAndDelete(req.params.id);

        if (!deletedEnrollment) {
            return res.status(404).json({ message: 'Enrollment not found' });
        }

        res.status(200).json({ message: 'Enrollment deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
}

/**
 * Get enrollments for all courses belonging to a specific educator
 * GET /api/enrollments/educator/:educatorId
 */
const getEnrollmentsByEducatorId = async (req, res) => {
    try {
        const { educatorId } = req.params;

        // 1. Find all courses created by this educator
        const educatorCourses = await Course.find({ educatorId });

        if (educatorCourses.length === 0) {
            return res.status(200).json([]);
        }

        const courseIds = educatorCourses.map(course => course._id);

        // 2. Find enrollments for those specific courses
        const enrollments = await Enrollment.find({ courseId: { $in: courseIds } })
            .populate('userId', 'userName email mobile')
            .populate('courseId', 'title description')
            .sort({createdAt: -1});

        res.status(200).json(enrollments);
    } catch (error) {
        res.status(500).json({ message: "Internal Server Error" });
    }
};


module.exports = {
    getAllEnrollments,
    getEnrollmentsByCourseId,
    getEnrollmentById,
    getEnrollmentsByUserId,
    addEnrollment,
    updateEnrollment,
    deleteEnrollment,
    getEnrollmentsByEducatorId
}
