// frontend/src/pages/Register.jsx

import apij from '../../servces/apij';
import api from '../../servces/api';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './register.css';


const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirm_password: '',
        agree_to_terms: false
    });

    const [showPassword, setShowPassword] = useState({
        password: false,
        confirm_password: false
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [passwordStrength, setPasswordStrength] = useState({
        score: 0,
        text: 'Weak',
        class: 'weak'
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear errors when user starts typing
        if (error) setError('');

        // Check password strength
        if (name === 'password') {
            calculatePasswordStrength(value);
        }
    };

    const togglePasswordVisibility = (field) => {
        setShowPassword(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const calculatePasswordStrength = (password) => {
        let score = 0;

        // Length check
        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;

        // Complexity checks
        if (/[A-Z]/.test(password)) score += 1; // Has uppercase
        if (/[a-z]/.test(password)) score += 1; // Has lowercase
        if (/[0-9]/.test(password)) score += 1; // Has numbers
        if (/[^A-Za-z0-9]/.test(password)) score += 1; // Has special chars

        let strengthClass = 'weak';
        let strengthText = 'Weak';

        if (score >= 5) {
            strengthClass = 'strong';
            strengthText = 'Strong';
        } else if (score >= 3) {
            strengthClass = 'moderate';
            strengthText = 'Moderate';
        }

        setPasswordStrength({
            score,
            text: strengthText,
            class: strengthClass
        });
    };

    const validateForm = () => {
        // Username validation
        if (!formData.username.trim()) {
            return 'Username is required';
        }
        if (formData.username.length < 3) {
            return 'Username must be at least 3 characters';
        }
        if (!/^[A-Za-z0-9_]+$/.test(formData.username)) {
            return 'Username can only contain letters, numbers, and underscores';
        }

        // Password validation
        if (!formData.password) {
            return 'Password is required';
        }
        if (formData.password.length < 8) {
            return 'Password must be at least 8 characters';
        }
        if (formData.password !== formData.confirm_password) {
            return 'Passwords do not match';
        }

        // Terms agreement
        if (!formData.agree_to_terms) {
            return 'You must agree to the terms and conditions';
        }

        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Form validation
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        // Password strength check
        if (passwordStrength.score < 3) {
            setError('Please use a stronger password');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            // Prepare registration data for Django
            const registrationData = {
                username: formData.username.trim(),
                password: formData.password
            };

            // Make apij call to your Django registration endpoint
            const response = await apij.post('register/', registrationData);
            console.log(response.data);
            
            // If registration is successful, automatically log the user in
            if (response.data.success || response.data.user) {
                setSuccess('Account created successfully! Logging you in...');

                // Auto-login after successful registration
                try {
                    const loginResponse = await apij.post('login/', {
                        username: formData.username.trim(),
                        password: formData.password
                    });

                    const { access, refresh } = loginResponse.data;

                    // Store tokens
                    localStorage.setItem('access_token', access);
                    localStorage.setItem('refresh_token', refresh);

                    // Get user profile
                    const userResponse = await api.get('users/profile/');
                    localStorage.setItem('user_info', JSON.stringify(userResponse.data));

                    setSuccess('Registration successful! Welcome to CPEC. Redirecting...');

                    // Redirect to home or dashboard
                    setTimeout(() => {
                        navigate('/');
                    }, 2000);

                } catch (loginError) {
                    // Registration succeeded but auto-login failed
                    setSuccess('Account created! Please login with your credentials.');
                    setTimeout(() => {
                        navigate('/login');
                    }, 3000);
                }
            }

        } catch (err) {
            console.error('Registration error:', err);

            // Handle Django error responses
            if (err.response) {
                const errorData = err.response.data;

                if (err.response.status === 400) {
                    // Handle validation errors from Django
                    if (errorData.username) {
                        setError(`Username: ${errorData.username[0]}`);
                    } else if (errorData.email) {
                        setError(`Email: ${errorData.email[0]}`);
                    } else if (errorData.password) {
                        setError(`Password: ${errorData.password[0]}`);
                    } else if (errorData.non_field_errors) {
                        setError(errorData.non_field_errors[0]);
                    } else if (errorData.detail) {
                        setError(errorData.detail);
                    } else {
                        setError('Please check your registration details and try again.');
                    }
                } else if (err.response.status === 409) {
                    setError('An account with this username already exists.');
                } else if (err.response.status >= 500) {
                    setError('Server error. Please try again later.');
                } else {
                    setError('Registration failed. Please try again.');
                }
            } else if (err.request) {
                setError('Network error. Please check your connection.');
            } else {
                setError('An unexpected error occurred.');
            }

            // Clear sensitive data on error
            setFormData(prev => ({
                ...prev,
                password: '',
                confirm_password: ''
            }));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="register-page">
            <Link to="/" className="register-back-btn">
                ← Back to Home
            </Link>

            <div className="register-container">
                {/* Left Panel - Registration Form */}
                <div className="register-left">
                    <div className="register-header">
                        <div className="register-logo">
                            <div className="register-logo-icon">⚗️</div>
                            <div>
                                <div className="register-logo-text">CPEC</div>
                                <div className="register-subtitle">ChemProcess Engineers Connect</div>
                            </div>
                        </div>
                        <h1 className="register-title">Join CPEC</h1>
                        <p className="register-description">
                            Create your account to access exclusive chemical engineering
                            resources, mentorship programs, and industry networks.
                        </p>
                    </div>

                    <form className="register-form" onSubmit={handleSubmit}>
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

                        {/* Username Field */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="username">
                                Username <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="johndoe_eng"
                                required
                                disabled={isLoading}
                                minLength="3"
                                maxLength="30"
                                pattern="[A-Za-z0-9_]+"
                                title="Letters, numbers, and underscores only"
                            />
                            <small style={{ color: '#7986cb', marginTop: '0.5rem', display: 'block' }}>
                                This will be your unique identifier on CPEC
                            </small>
                        </div>

                        {/* Password Section */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="password">
                                Password <span className="required">*</span>
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword.password ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Create a strong password"
                                    required
                                    disabled={isLoading}
                                    minLength="8"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => togglePasswordVisibility('password')}
                                    disabled={isLoading}
                                    aria-label={showPassword.password ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword.password ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                            {formData.password && (
                                <div className="password-strength">
                                    <div className="strength-bar">
                                        <div className={`strength-fill ${passwordStrength.class}`}></div>
                                    </div>
                                    <span className="strength-text">{passwordStrength.text}</span>
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="confirm_password">
                                Confirm Password <span className="required">*</span>
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword.confirm_password ? 'text' : 'password'}
                                    id="confirm_password"
                                    name="confirm_password"
                                    value={formData.confirm_password}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Re-enter your password"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => togglePasswordVisibility('confirm_password')}
                                    disabled={isLoading}
                                    aria-label={showPassword.confirm_password ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword.confirm_password ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                            {formData.confirm_password && formData.password !== formData.confirm_password && (
                                <div className="validation-error">
                                    ⚠️ Passwords do not match
                                </div>
                            )}
                        </div>

                        {/* Terms & Conditions */}
                        <div className="terms-agreement">
                            <label className="terms-checkbox">
                                <input
                                    type="checkbox"
                                    name="agree_to_terms"
                                    checked={formData.agree_to_terms}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                    required
                                />
                                <div className="terms-text">
                                    I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>. I understand that my professional profile will be visible to other CPEC members and that I am responsible for maintaining professional conduct.
                                </div>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="register-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="loading-spinner"></span>
                                    &nbsp; Creating Account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>

                        <div className="login-link">
                            Already have an account?
                            <Link to="/login"> Sign in here</Link>
                        </div>
                    </form>
                </div>

                {/* Right Panel - Benefits */}
                <div className="register-right">
                    <div className="register-right-content">
                        <div className="register-right-icon">👨‍🔬</div>
                        <h2>Why Join CPEC?</h2>
                        <p>
                            Become part of the largest network of chemical process engineers worldwide.
                            Access exclusive resources and opportunities tailored for professionals.
                        </p>

                        <ul className="register-benefits">
                            <li>
                                <div className="benefit-icon">🤝</div>
                                <div className="benefit-text">
                                    <strong>Professional Networking</strong>
                                    <span>Connect with engineers in your specialty area</span>
                                </div>
                            </li>
                            <li>
                                <div className="benefit-icon">🎓</div>
                                <div className="benefit-text">
                                    <strong>Continuous Learning</strong>
                                    <span>Access exclusive workshops and training programs</span>
                                </div>
                            </li>
                            <li>
                                <div className="benefit-icon">💼</div>
                                <div className="benefit-text">
                                    <strong>Career Advancement</strong>
                                    <span>Find job opportunities and mentorship programs</span>
                                </div>
                            </li>
                            <li>
                                <div className="benefit-icon">🌐</div>
                                <div className="benefit-text">
                                    <strong>Industry Insights</strong>
                                    <span>Stay updated with latest technologies and trends</span>
                                </div>
                            </li>
                            <li>
                                <div className="benefit-icon">📊</div>
                                <div className="benefit-text">
                                    <strong>Project Collaboration</strong>
                                    <span>Work on real-world engineering challenges</span>
                                </div>
                            </li>
                            <li>
                                <div className="benefit-icon">🏆</div>
                                <div className="benefit-text">
                                    <strong>Professional Recognition</strong>
                                    <span>Showcase your expertise and get certified</span>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;