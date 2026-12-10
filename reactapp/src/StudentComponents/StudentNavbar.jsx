import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../userSlice';
import './StudentNavbar.css';

const StudentNavbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { userName, role } = useSelector((state) => state.user);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
    };

    // Helper to determine if a link is active
    const isActive = (path) => location.pathname === path;

    return (
        <div className="home-container-nav">
            <nav className="home-nav-srs">
                <Link to="/student/courses" className="navbar-logo">
                    <span className="logo-icon">📚</span>
                    <span className="logo-text-srs">Edu-Hub</span>
                </Link>

                <div className="nav-right-side-srs">
                    {/* 1. User Badge Pill */}
                    <span className="user-badge-pill-srs">
                        {role || 'Student'}/{userName || 'User'}
                    </span>

                    {/* 2. Navigation Links Group */}
                    <div className="nav-links-group-srs">
                        <Link 
                            to="/student/homepage" 
                            className={`nav-link-item-srs ${isActive('/student/homepage') ? 'active' : ''}`}
                        >
                            Home
                        </Link>
                        
                        <Link 
                            to="/student/courses" 
                            className={`nav-link-item-srs ${isActive('/student/courses') ? 'active' : ''}`}
                        >
                            Course
                        </Link>

                        <Link 
                            to="/student/enrolled" 
                            className={`nav-link-item-srs ${isActive('/student/enrolled') ? 'active' : ''}`}
                        >
                            My Enrollments
                        </Link>
                    </div>

                    {/* 3. Logout Button */}
                    <button className="btn-logout-srs" onClick={() => setShowLogoutModal(true)}>
                        Logout
                    </button>
                </div>
            </nav>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Logout</h3>
                        <p>Are you sure you want to log out of your student account?</p>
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

export default StudentNavbar;