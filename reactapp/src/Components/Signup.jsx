import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../userSlice';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';
import './Signup.css';

const Signup = () => {
    const [formData, setFormData] = useState({
        userName: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: '',
        role: 'Student'
    });

    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { isLoggedIn, role: userRole } = useSelector((state) => state.user);

    useEffect(() => {
        if (isLoggedIn && success) {
            const targetRoute = userRole === 'Educator' ? '/educator/courses' : '/student/courses';
            const timer = setTimeout(() => navigate(targetRoute), 1500);
            return () => clearTimeout(timer);
        }
    }, [isLoggedIn, success, userRole, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: '', general: '' });
    };

    const validateForm = () => {
        const { userName, email, mobile, password, confirmPassword } = formData;
        const newErrors = {};

        if (!userName) newErrors.userName = 'Full Name is required';

        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!mobile) {
            newErrors.mobile = 'Mobile Number is required';
        } else if (!/^\d{10}$/.test(mobile)) {
            newErrors.mobile = 'Mobile number must be exactly 10 digits';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else {
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!passwordRegex.test(password)) {
                newErrors.password = 'Password must be 8+ characters with Upper, Lower, Num & Special char';
            }
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Confirm Password is required';
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        try {
            const { confirmPassword, ...signupData } = formData;
            const response = await axios.post(`${API_BASE_URL}/users/signup`, signupData);

            dispatch(login(response.data));
            setSuccess('Account created successfully! Redirecting...');
        } catch (err) {
            setErrors({ general: err.response?.data?.message || 'Registration failed. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo">
                        <span className="logo-icon">📚</span>
                        <span className="logo-text">EduHub</span>
                    </div>
                    {/* FIXED: Changed to "Signup" to match test expectations */}
                    <h1>Signup</h1>
                    <p>Join our learning community today</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form" noValidate>
                    {errors.general && <div className="auth-error">{errors.general}</div>}
                    {success && <div className="auth-success">{success}</div>}

                    <div className="form-group">
                        <label className="section-label">I want to join as</label>
                        <div className="role-selector">
                            <div className="role-option">
                                <input type="radio" id="student" name="role" value="Student" checked={formData.role === 'Student'} onChange={handleChange} />
                                <label htmlFor="student">
                                    <span className="role-icon">🎓</span>
                                    <span className="role-name">Student</span>
                                </label>
                            </div>
                            <div className="role-option">
                                <input type="radio" id="educator" name="role" value="Educator" checked={formData.role === 'Educator'} onChange={handleChange} />
                                <label htmlFor="educator">
                                    <span className="role-icon">👨‍🏫</span>
                                    <span className="role-name">Educator</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="section-label">Full Name *</label>
                        <input type="text" name="userName" placeholder="Full Name" value={formData.userName} onChange={handleChange} className={errors.userName ? 'error' : ''} />
                        {errors.userName && <span className="field-error">{errors.userName}</span>}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="section-label">
                                Email Address *
                                <span className="info-icon-wrapper">
                                    <span className="info-icon">ⓘ</span>
                                    <div className="policy-tooltip-card">
                                        Email should be unique
                                    </div>
                                </span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="email@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                className={errors.email ? 'error' : ''}
                            />
                            {errors.email && <span className="field-error">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label className="section-label">
                                Mobile Number *
                                <span className="info-icon-wrapper">
                                    <span className="info-icon">ⓘ</span>
                                    <div className="policy-tooltip-card">
                                        Mobile number should be unique
                                    </div>
                                </span>
                            </label>
                            <input
                                type="tel"
                                name="mobile"
                                placeholder="10-digit number"
                                value={formData.mobile}
                                onChange={handleChange}
                                className={errors.mobile ? 'error' : ''}
                            />
                            {errors.mobile && <span className="field-error">{errors.mobile}</span>}
                        </div>
                    </div>

                    {/* Password Fields Row */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="section-label">
                                Password *
                                <span className="info-icon-wrapper">
                                    <span className="info-icon">ⓘ</span>
                                    <div className="policy-tooltip-card">
                                        Password must be 8+ characters with Upper, Lower, Num & Special char
                                    </div>
                                </span>
                            </label>
                            <div className="password-wrapper" style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={errors.password ? 'error' : ''}
                                    style={{ paddingRight: '45px' }} // Space for the icon
                                />
                                {formData.password && (
                                    <span
                                        className="eye-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{
                                            position: 'absolute',
                                            right: '15px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            userSelect: 'none'
                                        }}
                                    >
                                        {showPassword ? (
                                            /* WHITE OUTLINE: OPEN EYE */
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                                <circle cx="12" cy="12" r="3"></circle>
                                            </svg>
                                        ) : (
                                            /* WHITE OUTLINE: CLOSED EYE */
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                                <line x1="1" y1="1" x2="23" y2="23"></line>
                                            </svg>
                                        )}
                                    </span>
                                )}
                            </div>
                            {errors.password && <span className="field-error">{errors.password}</span>}
                        </div>

                        <div className="form-group">
                            <label className="section-label">
                                Confirm Password *
                                <span className="info-icon-wrapper">
                                    <span className="info-icon">ⓘ</span>
                                    <div className="policy-tooltip-card">
                                        It should be same as password
                                    </div>
                                </span>
                            </label>
                            <div className="password-wrapper" style={{ position: 'relative' }}>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    placeholder="Confirm Password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={errors.confirmPassword ? 'error' : ''}
                                    style={{ paddingRight: '45px' }} // Space for the icon
                                />
                                {formData.confirmPassword && (
                                    <span
                                        className="eye-toggle"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        style={{
                                            position: 'absolute',
                                            right: '15px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            userSelect: 'none'
                                        }}
                                    >
                                        {showConfirmPassword ? (
                                            /* WHITE OUTLINE: OPEN EYE */
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                                <circle cx="12" cy="12" r="3"></circle>
                                            </svg>
                                        ) : (
                                            /* WHITE OUTLINE: CLOSED EYE */
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                                <line x1="1" y1="1" x2="23" y2="23"></line>
                                            </svg>
                                        )}
                                    </span>
                                )}
                            </div>
                            {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
                        </div>
                    </div>

                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Submit'}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>Already have an account? <Link to="/login">Sign In</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Signup;