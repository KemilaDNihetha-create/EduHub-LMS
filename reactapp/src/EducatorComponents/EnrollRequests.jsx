import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import './EnrollRequests.css';
import EducatorNavbar from './EducatorNavbar';
 
const EnrollRequests = () => {
    const { courseId } = useParams();
    const [enrollments, setEnrollments] = useState([]);
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
 
    // NEW STATES: Status Filter and Pagination
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;
 
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [selectedId, setSelectedId] = useState(null);
 
    const { token, userId } = useSelector((state) => state.user);
 
    useEffect(() => {
        if (token && userId) fetchData(false);
    }, [courseId, token, userId]);
 
    // Reset to page 1 whenever search term or status filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter]);
 
    const fetchData = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
 
        try {
            if (courseId) {
                const [enrollRes, courseRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/enrollments/course/${courseId}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    axios.get(`${API_BASE_URL}/courses/${courseId}`)
                ]);
                setEnrollments(enrollRes.data);
                setCourse(courseRes.data);
            } else {
                const res = await axios.get(`${API_BASE_URL}/enrollments/educator/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setEnrollments(res.data);
                setCourse(null);
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setEnrollments([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };
 
    const handleStatusUpdate = async (id, status, reason = '') => {
        try {
            await axios.put(`${API_BASE_URL}/enrollments/${id}`,
                { status, reason },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setEnrollments(enrollments.map(e => e._id === id ? { ...e, status, reason } : e));
            setShowRejectModal(false);
            setRejectionReason('');
        } catch (err) {
            alert('Failed to update status');
        }
    };
 
    const openRejectModal = (id) => {
        setSelectedId(id);
        setShowRejectModal(true);
    };
 
    // FILTER LOGIC (Search + Status)
    const filteredEnrollments = enrollments.filter((e) => {
        const name = (e.userId?.userName || '').toLowerCase();
        const title = (e.courseId?.title || '').toLowerCase();
        const term = searchTerm.toLowerCase();
        const matchesSearch = name.includes(term) || title.includes(term);
 
        const currentStatus = e.status?.toLowerCase();
        let matchesStatus = true;
        if (statusFilter !== 'all') {
            matchesStatus = currentStatus === statusFilter;
        }
 
        return matchesSearch && matchesStatus;
    });
 
    // PAGINATION LOGIC
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredEnrollments.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredEnrollments.length / itemsPerPage);
 
    const getStatusClass = (status) => {
        const s = status?.toLowerCase();
        if (s === 'pending') return 'status-pending';
        if (s === 'accepted' || s === 'approved') return 'status-accepted';
        if (s === 'rejected') return 'status-rejected';
        return '';
    };
 
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };
 
    return (
        <>
            <EducatorNavbar />
 
            <div className="main-content">
                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading enrollment requests...</p>
                    </div>
                ) : (
                    <div className="enroll-requests-container fade-in">
                        <div className="page-header">
                            <div className="breadcrumb">
                                <Link to="/educator/courses">My Courses</Link>
                                <span> / </span>
                                <span>{course ? course.title : "All Requests"}</span>
                            </div>
                            <h1 className="page-title">
                                {course ? "Course Enrollments" : "All Enrollment Requests"}
                            </h1>
                        </div>
 
                        {/* TOOLBAR: Search, Status Select, and Refresh */}
                        <div className="search-filter-container">
                            <div className="search-box">
                                <span className="search-icon">🔍</span>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search by student or course..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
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
                                        <option value="pending">Pending</option>
                                        <option value="accepted">Accepted</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>
 
                                <button
                                    className="refresh-btn"
                                    onClick={() => fetchData(true)}
                                    disabled={refreshing}
                                >
                                    {refreshing ? "Refreshing..." : "Refresh"}
                                </button>
                            </div>
                        </div>
 
                        <div className="enrollment-table">
                            <table>
                                <thead>
                                    <tr>
                                        {!courseId && <th>Course</th>}
                                        <th>Student Name</th>
                                        <th>Email</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Reason</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {refreshing ? (
                                        <tr>
                                            <td colSpan={courseId ? 6 : 7}>
                                                <div className="loading-container" style={{ minHeight: '200px' }}>
                                                    <div className="spinner"></div>
                                                    <p>Syncing latest requests...</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        currentItems.map((e) => (
                                            <tr key={e._id}>
                                                {!courseId && <td style={{ fontWeight: '600' }}>{e.courseId?.title}</td>}
                                                <td>{e.userId?.userName}</td>
                                                <td>{e.userId?.email}</td>
                                                <td>{formatDate(e.enrollmentDate)}</td>
                                                <td><span className={`badge ${getStatusClass(e.status)}`}>{e.status}</span></td>
                                                <td className="reason-cell">{e.reason || '-'}</td>
                                                <td>
                                                    <div className="action-buttons">
                                                        {e.status === 'Pending' ? (
                                                            <>
                                                                <button onClick={() => handleStatusUpdate(e._id, 'Accepted')} className="btn btn-success btn-sm">Accept</button>
                                                                <button onClick={() => openRejectModal(e._id)} className="btn btn-danger btn-sm">Reject</button>
                                                            </>
                                                        ) : (
                                                            <button onClick={() => handleStatusUpdate(e._id, 'Pending', '')} className="btn btn-secondary btn-sm">Reset</button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
 
                            {!refreshing && filteredEnrollments.length === 0 && (
                                <div className="empty-state">
                                    <div className="empty-state-icon">🔍</div>
                                    <h3>No Results Found</h3>
                                    <p>{searchTerm || statusFilter !== 'all' ? "Try adjusting your search or filters." : "There are currently no requests to display."}</p>
                                </div>
                            )}
                        </div>
 
                        {/* PAGINATION CONTROLS */}
                        {!refreshing && totalPages > 1 && (
                            <div className="pagination-container">
                                <button
                                    className="pagination-btn"
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </button>
 
                                {[...Array(totalPages)].map((_, index) => (
                                    <button
                                        key={index + 1}
                                        className={`pagination-number ${currentPage === index + 1 ? 'active' : ''}`}
                                        onClick={() => setCurrentPage(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                ))}
 
                                <button
                                    className="pagination-btn"
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
 
            {/* Reject Modal Logic remains the same */}
            {showRejectModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Reject Request</h3>
                        <p>Why are you rejecting this student?</p>
                        <textarea
                            className="rejection-textarea"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Enter reason..."
                        />
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowRejectModal(false)}>Cancel</button>
                            <button
                                className="confirm-logout-btn"
                                style={{ background: '#ef4444' }}
                                onClick={() => handleStatusUpdate(selectedId, 'Rejected', rejectionReason)}
                                disabled={!rejectionReason.trim()}
                            >
                                Confirm Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
 
export default EnrollRequests;
 