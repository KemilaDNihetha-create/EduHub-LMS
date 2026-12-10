import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import EducatorNavbar from './EducatorNavbar';
import './CourseForm.css';

const CourseForm = () => {
    const { id } = useParams();
    const isEditing = !!id;
    const navigate = useNavigate();
    const { token, userId } = useSelector((state) => state.user);

    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        courseStartDate: '',
        courseEndDate: '',
        category: '',
        level: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    useEffect(() => {
        if (isEditing) {
            fetchCourse();
        }
    }, [id]);

    const fetchCourse = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/courses/${id}`);
            const course = response.data;
            setFormData({
                title: course.title,
                description: course.description,
                courseStartDate: course.courseStartDate.split('T')[0],
                courseEndDate: course.courseEndDate.split('T')[0],
                category: course.category,
                level: course.level
            });
        } catch (err) {
            setErrors({ general: 'Failed to load course details' });
        }
    };

    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        // Auto hide handled by navigation delay, but added here for safety
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: value };
            if (name === 'courseStartDate' && prev.courseEndDate && value > prev.courseEndDate) {
                newData.courseEndDate = '';
            }
            return newData;
        });
        setErrors({ ...errors, [name]: '' });
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.title) newErrors.title = 'Title is required';
        if (!formData.description) newErrors.description = 'Description is required';
        else if (formData.description.length < 20) newErrors.description = 'Description should have atleast 20 characters';
        if (!formData.courseStartDate) newErrors.courseStartDate = 'Course Start Date is required';
        if (!formData.courseEndDate) newErrors.courseEndDate = 'Course End Date is required';
        if (!formData.category) newErrors.category = 'Category is required';
        if (!formData.level) newErrors.level = 'Level is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);

        try {
            const courseData = { ...formData, educatorId: userId };
            if (isEditing) {
                await axios.put(`${API_BASE_URL}/courses/${id}`, courseData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showToast('Course updated successfully', 'success');
            } else {
                await axios.post(`${API_BASE_URL}/courses`, courseData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showToast('Course added successfully', 'success');
            }

            // Short delay so user can see the toast before moving to list view
            setTimeout(() => {
                navigate('/educator/courses');
            }, 1500);

        } catch (err) {
            setErrors({ general: err.response?.data?.message || 'Failed to save course' });
            showToast('Failed to save course', 'error');
            setLoading(false);
        }
    };

    return (
        <>
            <EducatorNavbar />

            {/* Toast Notification */}
            {toast.show && (
                <div className={`toast-notification toast-${toast.type}`}>
                    {toast.type === 'success' ? '✅' : '❌'} {toast.message}
                </div>
            )}

            <div className="main-content">
                <div className="course-form-container fade-in">
                    <div className="page-header">
                        <h1 className="page-title">{isEditing ? 'Edit Course' : 'Create New Course'}</h1>
                        <p className="page-subtitle">
                            {isEditing ? 'Update your course details' : 'Fill in the details to create a new course'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="course-form card" noValidate>
                        {errors.general && <div className="form-error-banner">{errors.general}</div>}

                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label className="form-label">Course Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    className={`form-input ${errors.title ? 'error' : ''}`}
                                    placeholder="Enter course title"
                                    value={formData.title}
                                    onChange={handleChange}
                                />
                                {errors.title && <span className="field-error">{errors.title}</span>}
                            </div>

                            {/* <div className="form-group full-width">
                                <label className="form-label">Description *</label>
                                <textarea
                                    name="description"
                                    className={`form-textarea ${errors.description ? 'error' : ''}`}
                                    placeholder="Describe your course content and objectives"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                                {errors.description && <span className="field-error">{errors.description}</span>}
                            </div> */}

                            <div className="form-group full-width">
                                <label className="form-label">
                                    Description *
                                    <span className="info-icon-wrapper">
                                        <span className="info-icon">ⓘ</span>
                                        <div className="policy-tooltip-card">
                                            Description should have at least 20 characters
                                        </div>
                                    </span>
                                </label>
                                <textarea
                                    name="description"
                                    className={`form-textarea ${errors.description ? 'error' : ''}`}
                                    placeholder="Describe your course content and objectives"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                                {errors.description && <span className="field-error">{errors.description}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Start Date *</label>
                                <input
                                    type="date"
                                    name="courseStartDate"
                                    className={`form-input ${errors.courseStartDate ? 'error' : ''}`}
                                    min={today}
                                    value={formData.courseStartDate}
                                    onChange={handleChange}
                                />
                                {errors.courseStartDate && <span className="field-error">{errors.courseStartDate}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">End Date *</label>
                                <input
                                    type="date"
                                    name="courseEndDate"
                                    className={`form-input ${errors.courseEndDate ? 'error' : ''}`}
                                    min={formData.courseStartDate || today}
                                    value={formData.courseEndDate}
                                    onChange={handleChange}
                                />
                                {errors.courseEndDate && <span className="field-error">{errors.courseEndDate}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Category *</label>
                                <input
                                    type="text"
                                    name="category"
                                    className={`form-input ${errors.category ? 'error' : ''}`}
                                    placeholder="e.g., Programming, Design, Business"
                                    value={formData.category}
                                    onChange={handleChange}
                                />
                                {errors.category && <span className="field-error">{errors.category}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Difficulty Level *</label>
                                <select
                                    name="level"
                                    className={`form-select ${errors.level ? 'error' : ''}`}
                                    value={formData.level}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Level</option>
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                </select>
                                {errors.level && <span className="field-error">{errors.level}</span>}
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => navigate('/educator/courses')}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Saving...' : (isEditing ? 'Update Course' : 'Add Course')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default CourseForm;