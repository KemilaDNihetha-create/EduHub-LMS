import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../userSlice';
import './EducatorNavbar.css';
 
const EducatorNavbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { userName, role } = useSelector((state) => state.user);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
 
    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
    };
 
    const isActive = (path) => location.pathname.includes(path);
 
    return (
        <div className="home-container-nav">
            <nav className="home-nav-srs">
                <Link to="/student/courses" className="navbar-logo">
                    <span className="logo-icon">📚</span>
                    <span className="logo-text">Edu-Hub</span>
                    {/* <span className="role-badge student">Student</span> */}
                </Link>
 
                <div className="nav-right-side-srs">
                    {/* 1. User Badge Pill: Role/Name */}
                    <span className="user-badge-pill-srs">
                        {role || 'Educator'}/{userName || 'User'}
                    </span>
 
                    {/* 2. Navigation Links Group */}
                    <div className="nav-links-group-srs">
                        <Link
                            to="/educator/homepage"
                            className={`nav-link-item-srs ${location.pathname === '/educator/homepage' ? 'active' : ''}`}
                        >
                            Home
                        </Link>
 
                        <div className="nav-item-dropdown-srs">
                            <span className={`nav-link-item-srs ${isActive('/courses') ? 'active' : ''}`}>
                                Course <small>▼</small>
                            </span>
                            <div className="dropdown-menu-srs">
                                <Link to="/educator/courses" className="dropdown-item-srs">View Courses</Link>
                                <Link to="/educator/courses/new" className="dropdown-item-srs">Add Course</Link>
                            </div>
                        </div>
 
                        <Link
                            to="/educator/enrollments"
                            className={`nav-link-item-srs ${isActive('/enrollments') ? 'active' : ''}`}
                        >
                            Enrollment Requests
                        </Link>
                    </div>
 
                    {/* 3. Logout Button */}
                    <button className="btn-logout-srs" onClick={() => setShowLogoutModal(true)}>
                        Logout
                    </button>
                </div>
            </nav>
 
            {/* Logout Modal */}
            {showLogoutModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Logout</h3>
                        <p>Are you sure you want to log out of your educator account?</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowLogoutModal(false)}>Cancel</button>
                            <button className="confirm-logout-btn" onClick={handleLogout}>Yes, Logout</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
 
export default EducatorNavbar;
 