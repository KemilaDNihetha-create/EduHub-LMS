import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import './MaterialForm.css';
import EducatorNavbar from './EducatorNavbar';

const MaterialForm = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { token } = useSelector((state) => state.user);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        url: '',
        contentType: '',
        file: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // NEW: Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setErrors({
            ...errors,
            [e.target.name]: ''
        });
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.title) newErrors.title = 'Title is required';
        if (!formData.description) newErrors.description = 'Description is required';
        if (!formData.url) newErrors.url = 'URL is required';
        if (!formData.contentType) newErrors.contentType = 'Content Type is required';
        if (!formData.file) newErrors.file = 'File is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setErrors({});

        try {
            const materialData = {
                ...formData,
                courseId
            };

            await axios.post(`${API_BASE_URL}/materials`, materialData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Trigger success toast
            showToast('Material added successfully!', 'success');

            // Delay navigation so the user sees the message
            setTimeout(() => {
                navigate(`/educator/courses/${courseId}/materials`);
            }, 1500);

        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Failed to add material';
            setErrors({ general: errorMsg });
            showToast(errorMsg, 'error');
            setLoading(false);
        }
    };

    return (
        <>
            <EducatorNavbar />

            {/* NEW: Toast Notification Element */}
            {toast.show && (
                <div className={`toast-notification toast-${toast.type}`}>
                    {toast.type === 'success' ? '✅' : '❌'} {toast.message}
                </div>
            )}

            <div className="main-content">
                <div className="material-form-container fade-in">
                    <div className="page-header">
                        <h1 className="page-title">Create New Material</h1>
                        <p className="page-subtitle">Upload learning resources for your course</p>
                    </div>

                    <form onSubmit={handleSubmit} className="material-form card" noValidate>
                        {errors.general && <div className="form-error-banner">{errors.general}</div>}

                        <div className="form-group">
                            <label className="form-label">Material Title *</label>
                            <input
                                type="text"
                                name="title"
                                className={`form-input ${errors.title ? 'error' : ''}`}
                                placeholder="Enter material title"
                                value={formData.title}
                                onChange={handleChange}
                            />
                            {errors.title && <span className="field-error">{errors.title}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description *</label>
                            <textarea
                                name="description"
                                className={`form-textarea ${errors.description ? 'error' : ''}`}
                                placeholder="Describe this learning material"
                                value={formData.description}
                                onChange={handleChange}
                            />
                            {errors.description && <span className="field-error">{errors.description}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Content Type *</label>
                            <select
                                name="contentType"
                                className={`form-select ${errors.contentType ? 'error' : ''}`}
                                value={formData.contentType}
                                onChange={handleChange}
                            >
                                <option value="">Select Content Type</option>
                                <option value="link">External Link</option>
                                <option value="other">Other</option>
                            </select>
                            {errors.contentType && <span className="field-error">{errors.contentType}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Resource URL *</label>
                            <input
                                type="url"
                                name="url"
                                className={`form-input ${errors.url ? 'error' : ''}`}
                                placeholder="https://example.com/resource"
                                value={formData.url}
                                onChange={handleChange}
                            />
                            {errors.url && <span className="field-error">{errors.url}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">File Name *</label>
                            <input
                                type="text"
                                name="file"
                                className={`form-input ${errors.file ? 'error' : ''}`}
                                placeholder="e.g., chapter1.pdf"
                                value={formData.file}
                                onChange={handleChange}
                            />
                            {errors.file && <span className="field-error">{errors.file}</span>}
                        </div>

                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => navigate(`/educator/courses/${courseId}/materials`)}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Adding...' : 'Add Material'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default MaterialForm;