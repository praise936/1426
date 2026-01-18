// frontend/src/pages/Homes/Home.jsx

import React, { useState, useEffect } from 'react';
import './home.css';
import Navbar from '../Nav/Navbar';
import heroImage from '../../assets/hero-engineers.jpg';
import { isAdmin, isAuthenticated, getUserInfo, logout, getUserDisplayName } from '../../servces/authservices';
import api from '../../servces/api';

const Home = () => {
    const [user, setUser] = useState(null);
    const [isUserAdmin, setIsUserAdmin] = useState(false);
    const [adminStats, setAdminStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // Check authentication on component mount
    useEffect(() => {
        const checkAuth = () => {
            if (isAuthenticated()) {
                const userInfo = getUserInfo();
                setUser(userInfo);
                const adminStatus = isAdmin();
                setIsUserAdmin(adminStatus);

                // If admin, fetch admin-specific data
                if (adminStatus) {
                    fetchAdminData();
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const fetchAdminData = async () => {
        try {
            // This endpoint will be implemented later when backend is ready
            const response = await api.get('admin/dashboard/');
            setAdminStats(response.data);
        } catch (error) {
            console.error('Error fetching admin data:', error);
        }
    };

    // Handle logout
    const handleLogout = async () => {
        if (window.confirm('Are you sure you want to logout?')) {
            setIsLoggingOut(true);
            await logout();
            setIsLoggingOut(false);
        }
    };

    // Admin-specific features
    const adminFeatures = [
        {
            icon: '📝',
            title: 'Create Events',
            description: 'Add new industry events, workshops, and conferences for the community.',
            buttonText: 'Add Event',
            link: '/admin/events/create'
        },
        {
            icon: '🎓',
            title: 'Manage Programs',
            description: 'Create and update training programs, courses, and certifications.',
            buttonText: 'Manage Programs',
            link: '/admin/programs'
        },
        {
            icon: '👥',
            title: 'User Management',
            description: 'View and manage member accounts, verify engineers, and handle requests.',
            buttonText: 'Manage Users',
            link: '/admin/users'
        },
        {
            icon: '📊',
            title: 'Analytics Dashboard',
            description: 'View platform analytics, engagement metrics, and growth statistics.',
            buttonText: 'View Analytics',
            link: '/admin/analytics'
        },
        {
            icon: '📢',
            title: 'Announcements',
            description: 'Post important announcements and updates to all members.',
            buttonText: 'Create Announcement',
            link: '/admin/announcements'
        },
        {
            icon: '✅',
            title: 'Content Moderation',
            description: 'Review and approve user-generated content, posts, and discussions.',
            buttonText: 'Moderate Content',
            link: '/admin/moderate'
        }
    ];

    // Regular member features (original features)
    const memberFeatures = [
        {
            icon: '📅',
            title: 'Industry Events',
            description: 'Connect with industry leaders through workshops, conferences, and networking sessions.',
            buttonText: 'View Events',
            link: '/events' // Link to events page
        },
        {
            icon: '🎓',
            title: 'Training Programs',
            description: 'Enhance your skills with our specialized training programs.',
            buttonText: 'Explore Programs',
            link: '/programs' // Link to programs page
        },
        {
            icon: '🤝',
            title: 'Mentorship',
            description: 'Get guidance from experienced professionals in chemical process engineering.',
            buttonText: 'Find Mentors',
            link: '/mentorship'
        },
        {
            icon: '📜',
            title: 'Certification',
            description: 'Earn recognized certifications that validate your expertise.',
            buttonText: 'Get Certified',
            link: '/certification'
        },
        {
            icon: '🌐',
            title: 'Networking',
            description: 'Join our exclusive community and expand your professional network.',
            buttonText: 'Connect Now',
            link: '/network'
        },
        {
            icon: '💼',
            title: 'Career Support',
            description: 'Access job opportunities and industry insights for chemical engineers.',
            buttonText: 'Explore Careers',
            link: '/careers'
        }
    ];

    const stats = [
        { number: '500+', label: 'Active Members' },
        { number: '50+', label: 'Industry Events' },
        { number: '100+', label: 'Expert Mentors' },
        { number: '25+', label: 'Certification Programs' }
    ];

    // Admin greeting with logout button
    const AdminGreeting = () => (
        <div className="admin-alert">
            <div className="admin-alert-content">
                <span className="admin-badge">👑 ADMIN PANEL</span>
                <div className="admin-header">
                    <div>
                        <h3>Welcome back, {getUserDisplayName() || 'Administrator'}!</h3>
                        <p>You have full access to manage the CPEC platform.</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="logout-btn"
                        disabled={isLoggingOut}
                    >
                        {isLoggingOut ? 'Logging out...' : 'Logout'}
                    </button>
                </div>
                {adminStats && (
                    <div className="admin-quick-stats">
                        <div className="quick-stat">
                            <span className="stat-number">{adminStats.pending_requests || 0}</span>
                            <span className="stat-label">Pending Requests</span>
                        </div>
                        <div className="quick-stat">
                            <span className="stat-number">{adminStats.total_events || 0}</span>
                            <span className="stat-label">Total Events</span>
                        </div>
                        <div className="quick-stat">
                            <span className="stat-number">{adminStats.new_members_today || 0}</span>
                            <span className="stat-label">New Members Today</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    // User greeting (logged in but not admin) with logout button
    const UserGreeting = () => (
        <div className="user-greeting">
            <div className="user-greeting-content">
                <div className="user-header">
                    <div>
                        <h3>Welcome back, {getUserDisplayName() || 'Engineer'}! 👋</h3>
                        <p>Good to see you again. Continue your professional journey with CPEC.</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="logout-btn"
                        disabled={isLoggingOut}
                    >
                        {isLoggingOut ? 'Logging out...' : 'Logout'}
                    </button>
                </div>
                <div className="user-quick-actions">
                    <a href="/dashboard" className="quick-action-btn">Go to Dashboard</a>
                    <a href="/profile" className="quick-action-btn secondary">Update Profile</a>
                </div>
            </div>
        </div>
    );

    // Guest CTA (not logged in)
    const GuestCTA = () => (
        <div className="guest-cta">
            <a href="/register" className="cta-button">
                Join Our Community
            </a>
            <a href="/programs" className="cta-button secondary">
                Explore Programs
            </a>
        </div>
    );

    if (loading) {
        return (
            <div className="home-container">
                <Navbar />
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="home-container">
            <Navbar />

            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <h1>ChemProcess Engineers Connect</h1>
                    <p className="hero-subtitle">Bridging Excellence in Chemical Process Engineering</p>
                    <p className="hero-description">
                        {isUserAdmin
                            ? "Manage the premier network for chemical process engineers. Oversee events, programs, and community growth."
                            : user
                                ? "Welcome to your professional network. Connect, learn, and grow with industry experts."
                                : "Join the premier network for chemical process engineers. Connect, learn, and grow with industry professionals."
                        }
                    </p>

                    {/* Show different CTA based on user role */}
                    {isUserAdmin ? (
                        <div className="admin-hero-actions">
                            <a href="/admin/dashboard" className="cta-button admin">Go to Admin Dashboard</a>
                            <a href="/admin/events/create" className="cta-button secondary">Create New Event</a>
                        </div>
                    ) : user ? (
                        <div className="user-hero-actions">
                            <a href="/dashboard" className="cta-button">Go to Dashboard</a>
                            <a href="/events" className="cta-button secondary">Browse Events</a>
                        </div>
                    ) : (
                        <GuestCTA />
                    )}
                </div>
            </section>

            {/* Admin/Member Greeting Section */}
            {isUserAdmin && <AdminGreeting />}
            {user && !isUserAdmin && <UserGreeting />}

            {/* Mission Section */}
            <section className="mission-section">
                <div className="mission-container">
                    <div className="mission-content">
                        <h2 className="mission-title">
                            {isUserAdmin ? 'Platform Management' : 'Our Mission & Vision'}
                        </h2>
                        <p className="mission-description">
                            {isUserAdmin
                                ? "As an administrator, you play a crucial role in shaping the CPEC community. Your decisions impact thousands of chemical engineers worldwide."
                                : "At CPEC, we're dedicated to revolutionizing the chemical process engineering landscape by creating a dynamic ecosystem where professionals connect, collaborate, and innovate."
                            }
                        </p>
                        <p className="mission-description">
                            {isUserAdmin
                                ? "Use the tools below to manage events, programs, users, and content. Remember that your actions should align with our community guidelines and values."
                                : "Our vision is to build the world's most comprehensive network of chemical process engineers, empowering them with the tools, knowledge, and connections needed to drive industrial innovation."
                            }
                        </p>
                        <ul className="mission-features">
                            {isUserAdmin ? [
                                <li key="1">Real-time platform analytics and insights</li>,
                                <li key="2">Automated moderation tools</li>,
                                <li key="3">Bulk content management capabilities</li>,
                                <li key="4">User activity monitoring and reporting</li>
                            ] : [
                                <li key="1">Global Network of Chemical Engineering Professionals</li>,
                                <li key="2">Cutting-edge Training and Development Programs</li>,
                                <li key="3">Industry-Academia Collaboration Platforms</li>,
                                <li key="4">Sustainable Engineering Solutions</li>
                            ]}
                        </ul>
                    </div>
                    <div className="mission-image-wrapper">
                        <img
                            src={heroImage}
                            alt={isUserAdmin ? "Admin dashboard for CPEC platform" : "Chemical and process engineering professionals collaborating"}
                            className="home-hero-image"
                        />
                    </div>
                </div>
            </section>

            {/* Features/Admin Tools Section */}
            <section className="features">
                <h2 className="section-title">
                    {isUserAdmin ? 'Admin Management Tools' : 'Our Core Offerings'}
                </h2>
                <p className="section-subtitle">
                    {isUserAdmin
                        ? "Tools and features to manage the CPEC platform effectively"
                        : "Empowering chemical process engineers with resources, connections, and opportunities"
                    }
                </p>

                <div className="cards-container">
                    {(isUserAdmin ? adminFeatures : memberFeatures).map((feature, index) => (
                        <div
                            key={index}
                            className="card"
                            style={{ '--card-index': index }}
                        >
                            <div className="card-icon">
                                {feature.icon}
                            </div>
                            <div className="card-content">
                                <h3>{feature.title}</h3>
                                <p>{feature.description}</p>
                                <a href={feature.link} className="card-button">
                                    {feature.buttonText} →
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Stats Section - Show for all users */}
            <section className="stats">
                <div className="stats-container">
                    {stats.map((stat, index) => (
                        <div key={index} className="stat-item">
                            <div className="stat-number">{stat.number}</div>
                            <div className="stat-label">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-logo">CPEC</div>
                    <p className="footer-subtitle">ChemProcess Engineers Connect</p>

                    <div className="footer-links">
                        <a href="#" className="footer-link">About Us</a>
                        <a href="#" className="footer-link">Contact</a>
                        <a href="#" className="footer-link">Privacy Policy</a>
                        <a href="#" className="footer-link">Terms of Service</a>
                        <a href="#" className="footer-link">Blog</a>
                        <a href="#" className="footer-link">FAQs</a>
                        {isUserAdmin && <a href="/admin/support" className="footer-link">Admin Support</a>}
                    </div>

                    <p className="footer-copyright">
                        © {new Date().getFullYear()} CPEC - ChemProcess Engineers Connect. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Home;