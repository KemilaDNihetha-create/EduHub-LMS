# EduHub – Learning Management System (MERN Stack)

A full-stack Learning Management System built with MongoDB, Express.js, React.js, Redux Toolkit, and Node.js to manage courses, learning materials, role-based authentication, and student enrollment workflows.

> **Note:** Originally developed as a collaborative team capstone; my key focus areas included RESTful API development, JWT-based authentication & RBAC, MongoDB business validations, and interactive React UI state, search, and filtering workflows.

## Tech Stack
- **Frontend:** React.js (Hooks), Redux Toolkit (`store.js`, `userSlice.js`), JavaScript (ES6+), HTML5, CSS3
- **Backend:** Node.js, Express.js (MVC: Controllers, Models, Routers), RESTful APIs, JWT, bcrypt
- **Database:** MongoDB, Mongoose

## Key Features
- **Authentication & Role-Based Routing:** User signup/login with JWT & `bcrypt` (`authUtils.js`) and protected frontend routes (`PrivateRoute.jsx`) for **Educators** and **Students**.
- **Educator Portal:** Create/manage courses (`CourseForm`), upload/view study materials (`MaterialForm`, `ViewMaterial`), and manage student enrollment requests (`EnrollRequests`), with MongoDB validation preventing deletion of active courses with enrolled students.
- **Student Portal:** Browse, search, filter, and sort courses (`StudentViewCourse`), track enrolled courses (`EnrolledCourse`), and handle loading/error states gracefully.

## Project Structure
- `/reactapp` – React.js + Redux Toolkit frontend (`Components`, `EducatorComponents`, `StudentComponents`)
- `/nodeapp` – Node.js & Express.js REST API (`controllers`, `models`, `routers`, `authUtils.js`)

## Local Setup

1. **Backend (`/nodeapp`):**
   - Run `cd nodeapp && npm install`
   - Configure your MongoDB URI and JWT secret in `/nodeapp/.env` (or local config)
   - Run `npm start`

2. **Frontend (`/reactapp`):**
   - Run `cd reactapp && npm install`
   - Run `npm start`