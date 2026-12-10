import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './ErrorPage.css';

const ErrorPage = () => {
    const navigate = useNavigate();

    return (
        <div className="error-container">
            <div className="error-content fade-in">
                <div className="error-icon">🚫</div>
                <h1 className="error-code">404</h1>
                <h2 className="error-title">Oops! Something Went Wrong</h2>
                <p className="error-message">
                    Oops! The page you're looking for doesn't exist or has been moved.
                    Please try again later.
                </p>
                <div className="error-actions">
                    <button onClick={() => navigate(-1)} className="btn btn-secondary">
                        Go Back
                    </button>
                    <Link to="/" className="btn btn-primary">
                        Go Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ErrorPage;
