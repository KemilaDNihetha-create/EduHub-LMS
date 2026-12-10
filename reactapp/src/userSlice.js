import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isLoggedIn: false,
    userName: null,
    role: null,
    token: null,
    userId: null,
    isLoading: true
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        login: (state, action) => {
            state.isLoggedIn = true;
            state.userName = action.payload.userName;
            state.role = action.payload.role;
            state.token = action.payload.token;
            state.userId = action.payload.id;
            state.isLoading = false;

            // Persist to localStorage
            localStorage.setItem('userToken', action.payload.token);
            localStorage.setItem('userRole', action.payload.role);
            localStorage.setItem('userName', action.payload.userName);
            localStorage.setItem('userId', action.payload.id);
        },
        logout: (state) => {
            state.isLoggedIn = false;
            state.userName = null;
            state.role = null;
            state.token = null;
            state.userId = null;
            state.isLoading = false;

            // Clear localStorage
            localStorage.removeItem('userToken');
            localStorage.removeItem('userRole');
            localStorage.removeItem('userName');
            localStorage.removeItem('userId');
        },
        loadUserFromStorage: (state) => {
            const token = localStorage.getItem('userToken');
            const role = localStorage.getItem('userRole');
            const userName = localStorage.getItem('userName');
            const userId = localStorage.getItem('userId');

            if (token && role) {
                // Check if token is still valid by trying to decode it
                try {
                    // Handle mock tokens and real JWT tokens
                    if (token === 'mock-token') {
                        // Mock token is always valid for development
                        state.isLoggedIn = true;
                        state.token = token;
                        state.role = role;
                        state.userName = userName;
                        state.userId = userId;
                        state.isLoading = false;
                        return;
                    }

                    // Real JWT token - decode and check expiration
                    const parts = token.split('.');
                    if (parts.length === 3) {
                        const payload = JSON.parse(atob(parts[1]));
                        const currentTime = Date.now() / 1000;
                        
                        // Check if token is expired
                        if (payload.exp && payload.exp < currentTime) {
                        // Token expired, clear localStorage and stay logged out
                        localStorage.removeItem('userToken');
                        localStorage.removeItem('userRole');
                        localStorage.removeItem('userName');
                        localStorage.removeItem('userId');
                        state.isLoading = false;
                        return;
                        }
                        
                        // Token is valid, load user data
                        state.isLoggedIn = true;
                        state.token = token;
                        state.role = role;
                        state.userName = userName;
                        state.userId = userId;
                        state.isLoading = false;
                    } else {
                        // Invalid token format, clear localStorage
                        localStorage.removeItem('userToken');
                        localStorage.removeItem('userRole');
                        localStorage.removeItem('userName');
                        localStorage.removeItem('userId');
                        state.isLoading = false;
                    }
                } catch (error) {
                    // Invalid token, clear localStorage
                    localStorage.removeItem('userToken');
                    localStorage.removeItem('userRole');
                    localStorage.removeItem('userName');
                    localStorage.removeItem('userId');
                    state.isLoading = false;
                }
            } else {
                // No token found, set loading to false
                state.isLoading = false;
            }
        }
    }
});

export const { login, logout, loadUserFromStorage } = userSlice.actions;
export default userSlice.reducer;
