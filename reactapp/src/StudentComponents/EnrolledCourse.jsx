import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import './EnrolledCourse.css';
import StudentNavbar from './StudentNavbar';

const EnrolledCourse = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [expandedCourse, setExpandedCourse] = useState(null);
    const [materials, setMaterials] = useState({});
    const [processingId, setProcessingId] = useState(null);

    // SEARCH, FILTER & PAGINATION STATES
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 4;

    // MODAL STATES
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState({ id: null, isRejected: false });

    const { token, userId } = useSelector((state) => state.user);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    useEffect(() => {
        if (userId) fetchData(false);
    }, [userId]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter]);

    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const fetchData = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const response = await axios.get(`${API_BASE_URL}/enrollments/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEnrollments(response.data);
        } catch (err) {
            console.error('Failed to load enrollments');
            showToast('Failed to sync data', 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // FILTER, SORT & PAGINATION LOGIC
    const filteredAndSortedEnrollments = enrollments
        .filter((e) => {
            const courseTitle = (e.courseId?.title || '').toLowerCase();
            const lecturerName = (e.courseId?.educatorId?.userName || '').toLowerCase();
            const searchTerm = search.toLowerCase();

            const matchesSearch = courseTitle.includes(searchTerm) || lecturerName.includes(searchTerm);

            const status = e.status?.toLowerCase();
            let matchesStatus = true;
            if (statusFilter === 'accepted') matchesStatus = (status === 'accepted' || status === 'approved');
            else if (statusFilter === 'rejected') matchesStatus = (status === 'rejected');
            else if (statusFilter === 'pending') matchesStatus = (status === 'pending');

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredAndSortedEnrollments.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredAndSortedEnrollments.length / itemsPerPage);

    const fetchMaterials = async (courseId) => {
        if (expandedCourse === courseId) {
            setExpandedCourse(null);
            return;
        }

        if (!materials[courseId]) {
            try {
                const response = await axios.get(`${API_BASE_URL}/materials/course/${courseId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMaterials(prev => ({ ...prev, [courseId]: response.data }));
            } catch (err) {
                showToast('Failed to load materials', 'error');
                return;
            }
        }
        setExpandedCourse(courseId);
    };

    const initiateAction = (enrollmentId, status) => {
        const isRejected = status?.toLowerCase() === 'rejected';
        setModalData({ id: enrollmentId, isRejected });
        setShowModal(true);
    };

    const handleConfirmAction = async () => {
        const { id } = modalData;
        setProcessingId(id);
        setShowModal(false);

        try {
            await axios.delete(`${API_BASE_URL}/enrollments/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showToast(modalData.isRejected ? 'Removed successfully' : 'Unenrolled successfully', 'success');
            setEnrollments(enrollments.filter(e => e._id !== id));
        } catch (err) {
            showToast('Action failed. Please try again.', 'error');
        } finally {
            setProcessingId(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    const getStatusClass = (status) => {
        const s = status?.toLowerCase();
        if (s === 'accepted' || s === 'approved') return 'status-accepted';
        if (s === 'pending') return 'status-pending';
        if (s === 'rejected') return 'status-rejected';
        return '';
    };

    // UPDATED BASIS FOR COMPLETION: Includes "Not Started Yet" check
    const getCompletionStatus = (status, startDate, endDate) => {
        const s = status?.toLowerCase();
        if (s !== 'accepted' && s !== 'approved') return { label: '---', class: 'status-na' };

        const today = new Date();
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (today < start) {
            return { label: 'Not Started Yet', class: 'status-pending' }; // Reusing pending color or custom
        }
        if (today > end) {
            return { label: 'Completed', class: 'status-completed' };
        }
        return { label: 'In Progress', class: 'status-progress' };
    };

    return (
        <>
            <StudentNavbar />

            <div className="main-content">
                {toast.show && (
                    <div className={`toast-notification toast-${toast.type}`} style={{
                        position: 'fixed', top: '80px', right: '28px', zIndex: 9999
                    }}>
                        <span className="toast-icon">{toast.type === 'success' ? '✅' : '❌'}</span>
                        <span className="toast-message">{toast.message}</span>
                    </div>
                )}

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading your enrollments...</p>
                    </div>
                ) : (
                    <div className="enrolled-course-container fade-in">
                        <div className="page-header">
                            <h1 className="page-title">Enrolled Courses</h1>
                            <p className="page-subtitle">Manage your enrollments and access course resources</p>
                        </div>

                        <div className="search-filter-container">
                            <div className="search-box">
                                <span className="search-icon">🔍</span>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search by course or lecturer..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="filter-actions">
                                <div className="sort-box">
                                    <select
                                        className="sort-select"
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                    >
                                        <option value="all">All Statuses</option>
                                        <option value="accepted">Accepted Courses</option>
                                        <option value="rejected">Rejected Courses</option>
                                        <option value="pending">Pending Requests</option>
                                    </select>
                                </div>

                                <button className="refresh-btn" onClick={() => fetchData(true)} disabled={refreshing}>
                                    {refreshing ? "Refreshing..." : "Refresh"}
                                </button>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Course Details</th>
                                        <th>Lecturer</th>
                                        <th>Schedule</th>
                                        <th>Enrollment</th>
                                        <th>Progress</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {refreshing ? (
                                        <tr>
                                            <td colSpan="6">
                                                <div className="loading-container" style={{ minHeight: '250px' }}>
                                                    <div className="spinner"></div>
                                                    <p>Syncing latest enrollments...</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        currentItems.map((enrollment) => {
                                            const course = enrollment.courseId;
                                            const isAccepted = enrollment.status?.toLowerCase() === 'accepted' || enrollment.status?.toLowerCase() === 'approved';
                                            const isRejected = enrollment.status?.toLowerCase() === 'rejected';
                                            
                                            // Updated: Passing both start and end date
                                            const progress = getCompletionStatus(enrollment.status, course?.courseStartDate, course?.courseEndDate);

                                            return (
                                                <React.Fragment key={enrollment._id}>
                                                    <tr>
                                                        <td>
                                                            <div className="course-info">
                                                                <span className="course-title" style={{ fontWeight: '700', color: '#fff' }}>{course?.title}</span>
                                                                <p className="course-description-small" style={{ fontSize: '0.8rem', color: '#9ca3af', margin: '4px 0' }}>
                                                                    {course?.description}
                                                                </p>
                                                                <span className="badge badge-secondary">{course?.level}</span>
                                                            </div>
                                                        </td>
                                                        <td>{course?.educatorId?.userName || 'Educator'}</td>
                                                        <td>
                                                            <div style={{ fontSize: '0.85rem' }}>
                                                                {formatDate(course?.courseStartDate)} <br />
                                                                <span style={{ color: '#6366f1', fontSize: '0.7rem' }}>TO</span> <br />
                                                                {formatDate(course?.courseEndDate)}
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className={`badge ${getStatusClass(enrollment.status)}`}>
                                                                {enrollment.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`badge ${progress.class}`}>
                                                                {progress.label}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                                {isAccepted && (
                                                                    <button
                                                                        onClick={() => fetchMaterials(course?._id)}
                                                                        className="btn btn-sm btn-primary"
                                                                    >
                                                                        {expandedCourse === course?._id ? 'Hide' : 'Materials'}
                                                                    </button>
                                                                )}

                                                                <button
                                                                    onClick={() => initiateAction(enrollment._id, enrollment.status)}
                                                                    className={`btn btn-sm ${isRejected ? 'btn-secondary' : 'btn-danger'}`}
                                                                    disabled={processingId === enrollment._id}
                                                                >
                                                                    {processingId === enrollment._id ? '...' : (isRejected ? 'Remove' : 'Unenroll')}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>

                                                    {isRejected && enrollment.reason && (
                                                        <tr className="reason-row">
                                                            <td colSpan="6">
                                                                <div className="rejection-reason-box">
                                                                    <strong>⚠️ Rejection Note:</strong> {enrollment.reason}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}

                                                    {expandedCourse === course?._id && (
                                                        <tr>
                                                            <td colSpan="6" className="materials-expanded-row">
                                                                <div className="materials-container">
                                                                    <h4 style={{ marginBottom: '10px', fontSize: '1rem' }}>Course Resources:</h4>
                                                                    {materials[course._id]?.length > 0 ? (
                                                                        <div className="materials-list">
                                                                            {materials[course._id].map(m => (
                                                                                <div key={m._id} className="material-item">
                                                                                    <a href={m.url} target="_blank" rel="noreferrer" className="material-link">
                                                                                        📂 {m.title} <small>({m.contentType})</small>
                                                                                    </a>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    ) : (
                                                                        <p className="no-materials">No resources uploaded by the educator yet.</p>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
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

                        {!refreshing && filteredAndSortedEnrollments.length === 0 && (
                            <div className="empty-state">
                                <div className="empty-state-icon">🔍</div>
                                <h3>{search || statusFilter !== 'all' ? "No Matches Found" : "No Enrollments Found"}</h3>
                                <p>Try adjusting your filters or search terms.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{modalData.isRejected ? 'Confirm Removal' : 'Confirm Unenrollment'}</h3>
                        <p>{modalData.isRejected ? 'Remove this record?' : 'Unenroll from this course?'}</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="confirm-logout-btn" onClick={handleConfirmAction}>{modalData.isRejected ? 'Yes, Remove' : 'Yes, Unenroll'}</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default EnrolledCourse;