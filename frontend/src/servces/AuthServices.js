// src/services/authservices.js

import api from './api';

// Check if user is authenticated
export const isAuthenticated = () => {
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    return !!token;
};

// Get user info
export const getUserInfo = () => {
    const userStr = localStorage.getItem('user_info') || sessionStorage.getItem('user_info');
    return userStr ? JSON.parse(userStr) : null;
};

// Check if user is admin
export const isAdmin = () => {
    const user = getUserInfo();
    return user && (user.is_staff || user.is_superuser || user.is_admin || user.role === 'admin');
};

// Logout function with API call
export const logout = async () => {
    try {
        const refreshToken = localStorage.getItem('refresh_token') || sessionStorage.getItem('refresh_token');

        // If we have a refresh token, call the logout API to blacklist it
        if (refreshToken) {
            await api.post('logout/', { refresh: refreshToken });
        }
    } catch (error) {
        console.error('Logout API error:', error);
        // Continue with local logout even if API call fails
    } finally {
        // Clear all local storage and session storage
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_info');
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('refresh_token');
        sessionStorage.removeItem('user_info');

        // Clear API authorization header
        delete api.defaults.headers.common.Authorization;

        // Redirect to home page
        window.location.href = '/';
    }
};

// Helper function to get user's display name
export const getUserDisplayName = () => {
    const user = getUserInfo();
    if (!user) return '';

    if (user.first_name && user.last_name) {
        return `${user.first_name} ${user.last_name}`;
    } else if (user.first_name) {
        return user.first_name;
    } else {
        return user.username;
    }
};