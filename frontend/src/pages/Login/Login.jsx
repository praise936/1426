// src/pages/login/Login.css

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apij from '../../servces/apij'; // Your api instance
import api from '../../servces/api'; // Your api instance
import './login.css';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        rememberMe: false
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        // Clear errors when user starts typing
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic validation
        if (!formData.username.trim() || !formData.password) {
            setError('Please enter both username and password');
            return;
        }

        // Username validation (adjust rules as needed)
        if (formData.username.length < 3) {
            setError('Username must be at least 3 characters long');
            return;
        }

        // Remove extra spaces
        const cleanUsername = formData.username.trim();

        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            // Make api call to your Django JWT endpoint
            const response = await apij.post('login/', {
                username: cleanUsername,
                password: formData.password
            });

            // Success - we got tokens back
            const { access, refresh } = response.data;

            // Store tokens based on rememberMe choice
            const storage = formData.rememberMe ? localStorage : sessionStorage;
            storage.setItem('access_token', access);
            storage.setItem('refresh_token', refresh);

            // Get user profile information
            try {
                const userResponse = await api.get('users/profile/');
                const userData = userResponse.data;

                // Store user info
                storage.setItem('user_info', JSON.stringify(userData));

                // Show personalized welcome message
                const welcomeName = userData.first_name || userData.username || 'Engineer';
                setSuccess(`Welcome back, ${welcomeName}! Redirecting to your dashboard...`);

            } catch (profileError) {
                console.warn('Could not fetch user profile:', profileError);
                // Store basic user info from login
                const basicUserInfo = {
                    username: cleanUsername,
                    login_time: new Date().toISOString()
                };
                storage.setItem('user_info', JSON.stringify(basicUserInfo));

                setSuccess(`Welcome back, ${cleanUsername}! Redirecting...`);
            }

            // Set token in api headers for future requests
            // api.defaults.headers.common.Authorization = `Bearer ${access}`;

            // Redirect to dashboard/home after successful login
            setTimeout(() => {
                navigate('/');
            }, 2000);

        } catch (err) {
            console.error('Login api error:', err);

            // Handle different error responses from Django
            if (err.response) {
                // Django JWT returns 401 for invalid credentials
                if (err.response.status === 401) {
                    setError('Invalid username or password. Please try again.');
                }
                // Django might return 400 for validation errors
                else if (err.response.status === 400) {
                    const errorData = err.response.data;

                    // Handle different error formats from DRF
                    if (errorData.non_field_errors) {
                        // Usually: "Unable to log in with provided credentials."
                        setError('Invalid username or password. Please check your credentials.');
                    } else if (errorData.username) {
                        setError(`Username error: ${errorData.username[0]}`);
                    } else if (errorData.password) {
                        setError(`Password error: ${errorData.password[0]}`);
                    } else if (errorData.detail) {
                        setError(errorData.detail);
                    } else {
                        setError('Invalid login credentials. Please check your input.');
                    }
                }
                // Account not active/verified
                else if (err.response.status === 403) {
                    setError('Your account is not active. Please contact support.');
                }
                // Server errors
                else if (err.response.status >= 500) {
                    setError('Server error. Please try again later.');
                }
                // Other errors
                else {
                    setError('Login failed. Please check your credentials.');
                }
            }
            // Network errors
            else if (err.request) {
                setError('Cannot connect to server. Please check your internet connection.');
            }
            // Other errors
            else {
                setError('An unexpected error occurred. Please try again.');
            }

            // Clear password field for security
            setFormData(prev => ({ ...prev, password: '' }));
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = (provider) => {
        // If you have social auth endpoints
        const socialAuthUrl = `http://localhost:8000/api/social/login/${provider.toLowerCase()}/`;
        window.location.href = socialAuthUrl;
    };

    const handleDemoLogin = () => {
        // For demonstration/testing purposes
        setFormData({
            username: 'demo_engineer',
            password: 'demo123',
            rememberMe: false
        });
        setError('');
    };

    // Optional: Check if user is already logged in
    React.useEffect(() => {
        const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
        if (token) {
            // User is already logged in, redirect to home
            navigate('/');
        }
    }, [navigate]);

    return (
        <div className="login-page">
            <Link to="/" className="login-back-btn">
                ← Back to Home
            </Link>

            <div className="login-container">
                {/* Left Panel - Login Form */}
                <div className="login-left">
                    <div className="login-header">
                        <div className="login-logo">
                            <div className="login-logo-icon">⚗️</div>
                            <div>
                                <div className="login-logo-text">CPEC</div>
                                <div className="login-subtitle">ChemProcess Engineers Connect</div>
                            </div>
                        </div>
                        <h1 className="login-title">Engineer Login</h1>
                        <p className="login-description">
                            Sign in with your username to access exclusive chemical engineering
                            resources, mentorship programs, and community networks.
                        </p>
                    </div>

                    <form className="login-form" onSubmit={handleSubmit}>
                        {error && (
                            <div className="error-message">
                                ⚠️ {error}
                            </div>
                        )}

                        {success && (
                            <div className="success-message">
                                ✅ {success}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label" htmlFor="username">
                                Username
                            </label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Enter your username"
                                required
                                disabled={isLoading}
                                autoComplete="username"
                                minLength="3"
                                maxLength="30"
                                pattern="[A-Za-z0-9_]+"
                                title="Username can contain letters, numbers, and underscores"
                            />
                            <small style={{ color: '#7986cb', marginTop: '0.5rem', display: 'block' }}>
                                Enter your unique CPEC username
                            </small>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="password">
                                Password
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Enter your password"
                                    required
                                    disabled={isLoading}
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={isLoading}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                        </div>

                        <div className="form-options">
                            <label className="remember-me">
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                    className="remember-checkbox"
                                    disabled={isLoading}
                                />
                                Keep me logged in
                            </label>
                            <Link to="#" className="forgot-password">
                                Forgot Password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className="login-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="loading-spinner"></span>
                                    &nbsp; Signing in...
                                </>
                            ) : (
                                'Access Engineering Hub'
                            )}
                        </button>

                        

                        <div className="login-divider">
                            <span className="divider-text">Or continue with</span>
                        </div>

                        <div className="social-login">
                            <button
                                type="button"
                                className="social-btn"
                                // onClick={() => handleSocialLogin('google')}
                                disabled={isLoading}
                            >
                                <span className="social-icon">🔍</span>
                                Google
                            </button>
                            <button
                                type="button"
                                className="social-btn"
                                // onClick={() => handleSocialLogin('linkedin')}
                                disabled={isLoading}
                            >
                                <span className="social-icon">💼</span>
                                LinkedIn
                            </button>
                        </div>

                        <div className="register-link">
                            New to CPEC?
                            <Link to="/join"> Create your engineer profile</Link>
                        </div>

                        {/* Support Link */}
                        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                            <Link
                                to="/help"
                                style={{
                                    color: '#7986cb',
                                    fontSize: '0.9rem',
                                    textDecoration: 'none'
                                }}
                            >
                                Need help logging in? Contact Support
                            </Link>
                        </div>
                    </form>
                </div>

                {/* Right Panel - Benefits for Engineers */}
                <div className="login-right">
                    <div className="login-right-content">
                        <div className="login-right-icon">👨‍🔬</div>
                        <h2>Professional Benefits</h2>
                        <p>
                            Your CPEC account gives you access to specialized tools and
                            networks designed for chemical process engineers.
                        </p>

                        <ul className="login-features">
                            <li>
                                <div className="feature-icon">📊</div>
                                <div>
                                    <strong>Project Portfolio</strong>
                                    <span style={{ fontSize: '0.9rem', display: 'block' }}>
                                        Showcase your engineering projects
                                    </span>
                                </div>
                            </li>
                            <li>
                                <div className="feature-icon">🤝</div>
                                <div>
                                    <strong>Peer Networking</strong>
                                    <span style={{ fontSize: '0.9rem', display: 'block' }}>
                                        Connect with engineers in your specialty
                                    </span>
                                </div>
                            </li>
                            <li>
                                <div className="feature-icon">📈</div>
                                <div>
                                    <strong>Career Tracking</strong>
                                    <span style={{ fontSize: '0.9rem', display: 'block' }}>
                                        Monitor your professional development
                                    </span>
                                </div>
                            </li>
                            <li>
                                <div className="feature-icon">🎯</div>
                                <div>
                                    <strong>Job Matching</strong>
                                    <span style={{ fontSize: '0.9rem', display: 'block' }}>
                                        Find opportunities matching your skills
                                    </span>
                                </div>
                            </li>
                        </ul>

                        {/* Quick Stats */}
                        <div style={{
                            marginTop: '2rem',
                            padding: '1rem',
                            background: 'rgba(255, 255, 255, 0.1)',
                            borderRadius: '10px',
                            textAlign: 'center'
                        }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-around',
                                fontSize: '0.9rem'
                            }}>
                                <div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#4fc3f7' }}>
                                        500+
                                    </div>
                                    <div style={{ color: '#bbdefb' }}>Active Engineers</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#4fc3f7' }}>
                                        100+
                                    </div>
                                    <div style={{ color: '#bbdefb' }}>Industry Projects</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#4fc3f7' }}>
                                        50+
                                    </div>
                                    <div style={{ color: '#bbdefb' }}>Mentors Online</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;