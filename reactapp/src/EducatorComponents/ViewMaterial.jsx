import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import EducatorNavbar from './EducatorNavbar';
import './ViewMaterial.css';

const ViewMaterial = () => {
    const { courseId } = useParams();
    const [materials, setMaterials] = useState([]);
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // MODAL AND TOAST STATES
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [materialToDelete, setMaterialToDelete] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const { token } = useSelector((state) => state.user);

    useEffect(() => {
        if (token) {
            fetchData();
        }
    }, [courseId, token]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [materialsRes, courseRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/materials/course/${courseId}`),
                axios.get(`${API_BASE_URL}/courses/${courseId}`)
            ]);
            setMaterials(materialsRes.data);
            setCourse(courseRes.data);
        } catch (err) {
            console.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const initiateDelete = (materialId) => {
        setMaterialToDelete(materialId);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!materialToDelete) return;
        try {
            await axios.delete(`${API_BASE_URL}/materials/${materialToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMaterials(materials.filter(m => m._id !== materialToDelete));
            showToast('Material deleted successfully', 'success');
        } catch (err) {
            showToast('Failed to delete material', 'error');
        } finally {
            setShowDeleteModal(false);
            setMaterialToDelete(null);
        }
    };

    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const getTypeIcon = (type) => {
        const icons = { video: '🎬', document: '📄', pdf: '📕', link: '🔗', other: '📎' };
        return icons[type] || '📎';
    };

    return (
        <>
            {/* Navbar is outside the loading check so it stays visible */}
            <EducatorNavbar />

            {/* TOAST NOTIFICATION */}
            {toast.show && (
                <div className={`toast-notification toast-${toast.type}`} style={{
                    position: 'fixed', top: '90px', right: '20px', zIndex: 9999
                }}>
                    {toast.message}
                </div>
            )}

            <div className="main-content">
                {loading ? (
                    <div className="loading-container" style={{ paddingTop: '100px' }}>
                        <div className="spinner"></div>
                        <p>Loading materials...</p>
                    </div>
                ) : (
                    <div className="view-material-container fade-in">
                        <div className="page-header">
                            <div className="breadcrumb">
                                <Link to="/educator/courses">My Courses</Link>
                                <span>/</span>
                                <span>{course?.title || 'Course'}</span>
                                <span>/</span>
                                <span>Materials</span>
                            </div>
                            <div className="flex-between">
                                <div>
                                    <h1 className="page-title">Materials</h1>
                                    <p className="page-subtitle">Manage learning resources for {course?.title}</p>
                                </div>
                                <Link to={`/educator/courses/${courseId}/materials/new`} className="btn btn-primary">
                                    ➕ Add Material
                                </Link>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Description</th>
                                        <th>Type</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {materials.map((material) => (
                                        <tr key={material._id}>
                                            <td>{material.title}</td>
                                            <td>{material.description}</td>
                                            <td>
                                                <span className="material-type-badge">
                                                    {getTypeIcon(material.contentType)} {material.contentType}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '10px' }}>
                                                    <a href={material.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-secondary">Open</a>
                                                    <button onClick={() => initiateDelete(material._id)} className="btn btn-sm btn-danger">Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            
                            {materials.length === 0 && (
                                <div className="empty-state" style={{ marginTop: '20px' }}>
                                    <div className="empty-state-icon">📁</div>
                                    <h3>No Materials Yet</h3>
                                    <p>Start adding learning materials for your students.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Delete</h3>
                        <p>Are you sure you want to delete this material? This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>Cancel</button>
                            <button className="confirm-logout-btn" onClick={confirmDelete}>Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ViewMaterial;