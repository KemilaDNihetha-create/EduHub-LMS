import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { login } from '../userSlice';
import API_BASE_URL from '../apiConfig';
import './Login.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // State to toggle password visibility
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();
    const dispatch = useDispatch();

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
        const { email, password } = formData;
        const newErrors = {};

        // Empty validation
        if (!email) {
            newErrors.email = 'Email is required';
        } else {
            // Email format validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                newErrors.email = 'Please enter a valid email address';
            }
        }

        if (!password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);

        try {
            const response = await axios.post(`${API_BASE_URL}/users/login`, formData);

            dispatch(login(response.data));

            if (response.data.role === 'Educator') {
                navigate('/educator/courses');
            } else {
                navigate('/student/courses');
            }
        } catch (err) {
            const message = err.response?.data?.message;
            if (message === "Email doesn't exist") {
                setErrors({ email: "Email doesn't exist" });
            } else if (message === "Password is incorrect") {
                setErrors({ password: "Password is incorrect" });
            } else if (message === "User not found") {
                setErrors({ email: "User doesn't exist" });
            } else {
                setErrors({ general: message || 'Login failed. Please try again.' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card fade-in">
                <div className="auth-header">
                    <Link to="/" className="auth-logo">
                        <span className="logo-icon">📚</span>
                        <span className="logo-text">EduHub</span>
                    </Link>
                    <h1>Login</h1>
                    <p>Sign in to continue your learning journey</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form" noValidate>
                    {errors.general && <div className="auth-error">{errors.general}</div>}

                    <div className="form-group">
                        <label className="form-label">Email Address *</label>
                        <input
                            type="email"
                            name="email"
                            className={`form-input ${errors.email ? 'error' : ''}`}
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                        />
                        {errors.email && <span className="field-error">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password *</label>
                        <div className="password-input-wrapper" style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                className={`form-input ${errors.password ? 'error' : ''}`}
                                placeholder="Password"
                                value={formData.password}
                                onChange={handleChange}
                                style={{ paddingRight: '45px' }} 
                            />

                            {formData.password && (
                                <span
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
                                        /* WHITE OUTLINE: CLOSED/SLASHED EYE */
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

                    <button
                        type="submit"
                        className="btn btn-primary auth-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner" style={{ width: '20px', height: '20px' }}></span>
                                Signing in...
                            </>
                        ) : (
                            'Login'
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        Don't have an account?{' '}
                        <Link to="/signup">Create Account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;