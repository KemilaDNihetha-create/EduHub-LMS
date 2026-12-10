import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PrivateRoute = ({ allowedRole }) => {
    const { isLoggedIn, role, isLoading } = useSelector((state) => state.user);

    if (isLoading) {
        return <div>Loading App...</div>; 
    }

    // 1. If not logged in, redirect to login
    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    // 2. If role doesn't match, redirect to login (as per your request)
    // This prevents a student from even seeing the Educator dashboard structure
    if (allowedRole && role !== allowedRole) {
        return <Navigate to="/login" replace />;
    }

    // 3. If everything is fine, render the requested page
    return <Outlet />;
};

export default PrivateRoute;