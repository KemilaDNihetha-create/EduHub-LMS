import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import './StudentViewCourse.css';
import StudentNavbar from './StudentNavbar';
 
const StudentViewCourse = () => {
    const [courses, setCourses] = useState([]);
    const [enrollmentMap, setEnrollmentMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('');
    const [enrolling, setEnrolling] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
 
    // PAGINATION STATES
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;
 
    const { token, userId } = useSelector((state) => state.user);
 
    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
    };
 
    useEffect(() => {
        if (toast.show) {
            const timer = setTimeout(() => setToast({ ...toast, show: false }), 4000);
            return () => clearTimeout(timer);
        }
    }, [toast.show]);
 
    // Reset to page 1 when search or sort changes
    useEffect(() => {
        setCurrentPage(1);
    }, [search, sortBy]);
 
    const fetchData = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
 
        try {
            const [coursesRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/courses`),
                userId ? fetchUserEnrollments() : Promise.resolve()
            ]);
            setCourses(coursesRes.data.courses || coursesRes.data);
        } catch (err) {
            console.error('Failed to load data');
            showToast('Failed to sync data', 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };
 
    useEffect(() => {
        fetchData(false);
    }, [userId]);
 
    const fetchUserEnrollments = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/enrollments/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const statuses = {};
            response.data.forEach(enrollment => {
                const cId = typeof enrollment.courseId === 'object' ? enrollment.courseId._id : enrollment.courseId;
                statuses[cId] = enrollment.status.toLowerCase();
            });
            setEnrollmentMap(statuses);
        } catch (err) {
            console.error('Failed to load user enrollments');
        }
    };
 
    const handleEnroll = async (courseId) => {
        setEnrolling(courseId);
        try {
            await axios.post(`${API_BASE_URL}/enrollments`,
                { userId, courseId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setEnrollmentMap(prev => ({ ...prev, [courseId]: 'pending' }));
            showToast('Enrollment request submitted!', 'success');
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to enroll', 'error');
        } finally {
            setEnrolling(null);
        }
    };
 
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };
 
    // 1. Filter and Sort the data
    const filteredAndSortedCourses = courses
        .filter(course =>
            course.title.toLowerCase().includes(search.toLowerCase()) ||
            course.category.toLowerCase().includes(search.toLowerCase()) ||
            course.description.toLowerCase().includes(search.toLowerCase())
        )
        .sort((a, b) => {
            if (sortBy === 'asc') return new Date(a.courseStartDate) - new Date(b.courseStartDate);
            if (sortBy === 'desc') return new Date(b.courseStartDate) - new Date(a.courseStartDate);
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
 
    // 2. PAGINATION LOGIC: Slice the filtered list
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredAndSortedCourses.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredAndSortedCourses.length / itemsPerPage);
 
    const getEnrollmentButton = (courseId) => {
        const status = enrollmentMap[courseId];
        if (enrolling === courseId) return <button className="btn btn-sm btn-secondary" disabled>Enrolling...</button>;
        if (status === 'pending') return <button className="btn btn-sm btn-warning" disabled style={{ opacity: 0.7 }}>Requested</button>;
        if (status === 'accepted' || status === 'approved') return <button className="btn btn-sm btn-success" disabled style={{ opacity: 0.7 }}>Enrolled</button>;
        if (status === 'rejected') return <button className="btn btn-sm btn-danger" disabled title="The educator has declined your request">Rejected</button>;
        return <button onClick={() => handleEnroll(courseId)} className="btn btn-sm btn-primary">Enroll</button>;
    };
 
    return (
        <>
            <StudentNavbar />
            <div className="main-content">
                {toast.show && (
                    <div className={`toast-notification toast-${toast.type}`}>
                        <span className="toast-icon">{toast.type === 'success' ? '✅' : '❌'}</span>
                        <span className="toast-message">{toast.message}</span>
                    </div>
                )}
 
                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading courses...</p>
                    </div>
                ) : (
                    <div className="student-view-course fade-in">
                        <div className="page-header">
                            <h1 className="page-title">Available Courses</h1>
                            <p className="page-subtitle">Discover and enroll in courses that interest you</p>
                        </div>
 
                        <div className="search-filter-container">
                            <div className="search-box">
                                <span className="search-icon">🔍</span>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search by title, category, or description..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
 
                            <div className="filter-actions">
                                <div className="sort-box">
                                    <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                        <option value="">Recently Added</option>
                                        <option value="asc">Course Date (Oldest First)</option>
                                        <option value="desc">Course Date (Newest First)</option>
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
                                        <th>Course Title</th>
                                        <th>Description</th>
                                        <th>Category</th>
                                        <th>Lecturer</th>
                                        <th>Level</th>
                                        <th>Duration</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {refreshing ? (
                                        <tr>
                                            <td colSpan="7">
                                                <div className="loading-container" style={{ minHeight: '200px' }}>
                                                    <div className="spinner"></div>
                                                    <p>Syncing latest courses...</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        currentItems.map((course) => (
                                            <tr key={course._id}>
                                                <td><span className="course-title">{course.title}</span></td>
                                                <td><span className="course-description-small">{course.description}</span></td>
                                                <td><span className="badge badge-secondary">{course.category}</span></td>
                                                <td>{course.educatorId?.userName || 'Unknown'}</td>
                                                <td>{course.level}</td>
                                                <td>
                                                    <span>{formatDate(course.courseStartDate)} - {formatDate(course.courseEndDate)}</span>
                                                </td>
                                                <td>{getEnrollmentButton(course._id)}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
 
                        {/* PAGINATION UI */}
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
 
                        {!refreshing && filteredAndSortedCourses.length === 0 && (
                            <div className="empty-state">
                                <h3>No Courses Found</h3>
                                <p>Try adjusting your search or refresh the page.</p>
                                <button className="btn btn-primary" onClick={() => fetchData(true)} style={{ marginTop: '15px' }}>Refresh Now</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
};
 
export default StudentViewCourse;
 