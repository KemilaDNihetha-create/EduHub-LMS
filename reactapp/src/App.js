import React, { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { loadUserFromStorage } from './userSlice';

import Login from './Components/Login';
import Signup from './Components/Signup';
import HomePage from './Components/HomePage';
import PrivateRoute from './Components/PrivateRoute';

import CourseForm from './EducatorComponents/CourseForm';
import ViewCourse from './EducatorComponents/ViewCourse';
import MaterialForm from './EducatorComponents/MaterialForm';
import ViewMaterial from './EducatorComponents/ViewMaterial';
import EnrollRequests from './EducatorComponents/EnrollRequests';

import StudentViewCourse from './StudentComponents/StudentViewCourse';
import EnrolledCourse from './StudentComponents/EnrolledCourse';

import './App.css';
import EducatorNavbar from './EducatorComponents/EducatorNavbar';
import StudentNavbar from './StudentComponents/StudentNavbar';

function App() {
    const dispatch = useDispatch();
    const { isLoading, isLoggedIn, role } = useSelector((state) => state.user);

    useEffect(() => {
        dispatch(loadUserFromStorage());
    }, []);

    if (isLoading) {
        return <div className="loading-container">Loading...</div>;
    }

    // Helper to decide where to send a logged-in user
    const getDashboardPath = () => role === 'Educator' ? '/educator/courses' : '/student/courses';

    return (
        <div className="app">
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />

                <Route 
                    path="/login" 
                    element={isLoggedIn ? <Navigate to={getDashboardPath()} replace /> : <Login />} 
                />
                <Route 
                    path="/signup" 
                    element={isLoggedIn ? <Navigate to={getDashboardPath()} replace /> : <Signup />} 
                />

              
                <Route element={<PrivateRoute allowedRole="Educator" />}>
                    <Route path="/educator" element={<><div className="container"><Outlet /></div></>}>
                        <Route index element={<Navigate to="courses" replace />} />
                        <Route path="homepage" element={<><EducatorNavbar /> <HomePage /></>} />
                        <Route path="courses" element={<ViewCourse />} />
                        <Route path="courses/new" element={<CourseForm />} />
                        <Route path="courses/edit/:id" element={<CourseForm />} />
                        <Route path="courses/:courseId/materials" element={<ViewMaterial />} />
                        <Route path="courses/:courseId/materials/new" element={<MaterialForm />} />
                        <Route path="courses/:courseId/enrollments" element={<EnrollRequests />} />
                        <Route path="enrollments" element={<EnrollRequests />} />
                    </Route>
                </Route>

                
                <Route element={<PrivateRoute allowedRole="Student" />}>
                    <Route path="/student" element={<><div className="container"><Outlet /></div></>}>
                        <Route index element={<Navigate to="courses" replace />} />
                        <Route path="homepage" element={<><StudentNavbar /> <HomePage /></>} />
                        <Route path="courses" element={<StudentViewCourse />} />
                        <Route path="enrolled" element={<EnrolledCourse />} />
                    </Route>
                </Route>

             
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </div>
    );
}

export default App;