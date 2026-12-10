import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import './ViewCourse.css';
import EducatorNavbar from './EducatorNavbar';

const ViewCourse = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    // SEARCH, SORT & PAGINATION STATES
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('recent');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    // MODAL STATES
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showBlockedModal, setShowBlockedModal] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState(null);
    const [checkingCourseId, setCheckingCourseId] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const { token, userId } = useSelector((state) => state.user);

    useEffect(() => {
        if (userId) fetchCourses(false);
    }, [userId]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, sortBy]);

    const fetchCourses = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            // Fetch both Courses and Enrollments simultaneously
            const [coursesRes, enrollmentsRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/courses/educator/${userId}`),
                axios.get(`${API_BASE_URL}/enrollments/educator/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            const fetchedCourses = coursesRes.data;
            const fetchedEnrollments = enrollmentsRes.data;

            // Map enrollment counts to courses based on courseId
            const coursesWithCounts = fetchedCourses.map(course => {
                const count = fetchedEnrollments.filter(en => 
                    // Match course ID and ensure status is active
                    en.courseId._id === course._id && 
                    ['pending', 'accepted', 'approved'].includes(en.status?.toLowerCase())
                ).length;
                
                return { ...course, enrolledCount: count };
            });

            setCourses(coursesWithCounts);
            setError('');
        } catch (err) {
            setError('Failed to load courses and enrollment data');
            setCourses([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // FILTER & SORT LOGIC
    const filteredAndSortedCourses = courses
        .filter(course => {
            const term = searchTerm.toLowerCase();
            return (
                (course.title || '').toLowerCase().includes(term) ||
                (course.category || '').toLowerCase().includes(term)
            );
        })
        .sort((a, b) => {
            if (sortBy === 'recent') return new Date(b.createdAt) - new Date(a.createdAt);
            if (sortBy === 'dateAsc') return new Date(a.courseStartDate) - new Date(b.courseStartDate);
            if (sortBy === 'dateDesc') return new Date(b.courseStartDate) - new Date(a.courseStartDate);
            return 0;
        });

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredAndSortedCourses.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredAndSortedCourses.length / itemsPerPage);

    const initiateDelete = async (courseId) => {
        setCheckingCourseId(courseId);
        try {
            const response = await axios.get(`${API_BASE_URL}/enrollments/course/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const activeEnrollments = (response.data || []).filter(en =>
                ['pending', 'accepted', 'approved'].includes(en.status?.toLowerCase())
            );

            if (activeEnrollments.length > 0) {
                setShowBlockedModal(true);
            } else {
                setCourseToDelete(courseId);
                setShowDeleteModal(true);
            }
        } catch (err) {
            if (err.response?.status === 404) {
                setCourseToDelete(courseId);
                setShowDeleteModal(true);
            } else {
                showToast('Error checking course status', 'error');
            }
        } finally {
            setCheckingCourseId(null);
        }
    };

    const confirmDelete = async (e) => {
        if (!courseToDelete) return;
        try {
            await axios.delete(`${API_BASE_URL}/courses/${courseToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCourses(courses.filter(c => c._id !== courseToDelete));
            showToast('Course deleted successfully', 'success');
        } catch (err) {
            showToast('Failed to delete course', 'error');
        } finally {
            setShowDeleteModal(false);
            setCourseToDelete(null);
        }
    };

    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    return (
        <>
            <EducatorNavbar />

            {toast.show && (
                <div className={`toast-notification toast-${toast.type}`} style={{ position: 'fixed', top: '90px', right: '20px', zIndex: 9999 }}>
                    <span className="toast-icon">{toast.type === 'success' ? '✅' : '❌'}</span>
                    <span className="toast-message">{toast.message}</span>
                </div>
            )}

            <div className="main-content">
                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading your courses...</p>
                    </div>
                ) : (
                    <div className="view-course-container fade-in">
                        <div className="page-header">
                            <div className="breadcrumb">
                                <Link to="/">Home</Link>
                                <span> / </span>
                                <span>My Courses</span>
                            </div>
                        </div>

                        <div className="search-filter-container">
                            <div className="search-box">
                                <span className="search-icon">🔍</span>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search by title or category..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="filter-actions">
                                <div className="sort-box">
                                    <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                        <option value="recent">Recently Added</option>
                                        <option value="dateAsc">Start Date (Oldest First)</option>
                                        <option value="dateDesc">Start Date (Newest First)</option>
                                    </select>
                                </div>
                                <button className="refresh-btn" onClick={() => fetchCourses(true)} disabled={refreshing}>
                                    {refreshing ? "Refreshing..." : "Refresh"}
                                </button>
                            </div>
                        </div>

                        {error && <div className="error-banner">{error}</div>}

                        <div className="table-responsive" style={{ background: '#1e293b', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th className="header-align">Title</th>
                                        <th className="header-align">Level</th>
                                        <th className="header-align">Category</th>
                                        <th className="header-align">Schedule</th>
                                        <th className="header-align">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {refreshing ? (
                                        <tr>
                                            <td colSpan="5">
                                                <div className="loading-container" style={{ minHeight: '250px' }}>
                                                    <div className="spinner"></div>
                                                    <p>Syncing latest data...</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        currentItems.map((course) => (
                                            <tr key={course._id}>
                                                <td className="header-align">
                                                    <div className="title-with-tooltip">
                                                        <span style={{ fontWeight: '600' }}>{course.title}</span>
                                                        <div className="enrollment-tooltip" data-tooltip={`${course.enrolledCount || 0} Students Enrolled`}>
                                                            <span className="info-icon">👤</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="header-align">{course.level}</td>
                                                <td className="header-align">
                                                    <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#a5b4fc', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem' }}>{course.category}</span>
                                                </td>
                                                <td className="header-align" style={{ fontSize: '0.85rem' }}>
                                                    {formatDate(course.courseStartDate)} - {formatDate(course.courseEndDate)}
                                                </td>
                                                <td className="header-align">
                                                    <div className="action-buttons" style={{ justifyContent: 'center' }}>
                                                        <Link to={`/educator/courses/${course._id}/materials`} style={{ color: '#a5b4fc', textDecoration: 'none', marginRight: '10px', fontWeight: '500' }}>Materials</Link>
                                                        <Link to={`/educator/courses/${course._id}/enrollments`} className="btn btn-sm btn-success" style={{ backgroundColor: '#10b981', color: 'white' }}>Enrollments</Link>
                                                        <Link to={`/educator/courses/edit/${course._id}`} style={{ color: '#a5b4fc', textDecoration: 'none', marginLeft: '10px', marginRight: '10px', fontWeight: '500' }}>Edit</Link>
                                                        <button onClick={() => initiateDelete(course._id)} className="btn btn-sm btn-danger" disabled={checkingCourseId === course._id} style={{ minWidth: '70px' }}>
                                                            {checkingCourseId === course._id ? <div className="btn-spinner"></div> : 'Delete'}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                            {!refreshing && filteredAndSortedCourses.length === 0 && (
                                <div className="empty-state">
                                    <div className="empty-state-icon">{searchTerm ? '🔍' : '📚'}</div>
                                    <h3>{searchTerm ? 'No Matches Found' : 'Ready to Start Teaching?'}</h3>
                                    <p>{searchTerm ? `No matches found for "${searchTerm}"` : "You haven't created any courses yet."}</p>
                                </div>
                            )}
                        </div>

                        {!refreshing && totalPages > 1 && (
                            <div className="pagination-container">
                                <button className="pagination-btn" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>Previous</button>
                                {[...Array(totalPages)].map((_, index) => (
                                    <button key={index + 1} className={`pagination-number ${currentPage === index + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(index + 1)}>{index + 1}</button>
                                ))}
                                <button className="pagination-btn" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>Next</button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* MODALS */}
            {showDeleteModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Delete</h3>
                        <p>Are you sure you want to delete this course? This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>Cancel</button>
                            <button className="confirm-logout-btn" onClick={confirmDelete} style={{ background: '#ef4444' }}>Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {showBlockedModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>⚠️</div>
                        <h3>Action Blocked</h3>
                        <p>This course has active students or pending enrollment requests. Manage all enrollments before deleting.</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" style={{ width: '100%', background: '#4b5563', color: 'white' }} onClick={() => setShowBlockedModal(false)}>Go Back</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ViewCourse;