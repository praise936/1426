// src/pages/Programs/Programs.jsx

import React, { useState, useEffect } from 'react';
import './programs.css';
import Navbar from '../Nav/Navbar';
import { isAdmin, isAuthenticated, getUserInfo } from '../../servces/authservices';
import api from '../../servces/api';

const Programs = () => {
    const [user, setUser] = useState(null);
    const [isUserAdmin, setIsUserAdmin] = useState(false);
    const [programs, setPrograms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Check authentication on component mount
    useEffect(() => {
        const checkAuth = () => {
            if (isAuthenticated()) {
                const userInfo = getUserInfo();
                setUser(userInfo);
                const adminStatus = isAdmin();
                setIsUserAdmin(adminStatus);
            }
            // Fetch programs data (will later come from backend)
            fetchPrograms();
        };

        checkAuth();
    }, []);

    // This function will later be replaced with actual API call
    const fetchPrograms = async () => {
        try {
            // For now, use mock data. Later: await api.get('programs/')
            const mockPrograms = [
                {
                    id: 1,
                    title: 'Advanced Process Control',
                    description: 'Master modern control strategies for chemical processes including MPC, DMC, and adaptive control.',
                    category: 'Process Control',
                    duration: '8 weeks',
                    level: 'Advanced',
                    instructor: 'Dr. Sarah Chen',
                    price: '$899',
                    is_free: false,
                    start_date: '2024-03-15',
                    end_date: '2024-05-10',
                    created_by: 'Admin',
                    created_at: '2024-01-10'
                },
                {
                    id: 2,
                    title: 'Chemical Reactor Design',
                    description: 'Comprehensive course on designing and optimizing chemical reactors for various industrial applications.',
                    category: 'Reactor Design',
                    duration: '10 weeks',
                    level: 'Intermediate',
                    instructor: 'Prof. Michael Rodriguez',
                    price: '$749',
                    is_free: false,
                    start_date: '2024-04-01',
                    end_date: '2024-06-10',
                    created_by: 'Admin',
                    created_at: '2024-01-15'
                },
                {
                    id: 3,
                    title: 'Process Safety Management',
                    description: 'Learn HAZOP, LOPA, and other safety analysis techniques for chemical plants.',
                    category: 'Process Safety',
                    duration: '6 weeks',
                    level: 'All Levels',
                    instructor: 'James Wilson',
                    price: 'Free',
                    is_free: true,
                    start_date: '2024-03-01',
                    end_date: '2024-04-15',
                    created_by: 'Admin',
                    created_at: '2024-01-20'
                },
                {
                    id: 4,
                    title: 'Sustainable Process Engineering',
                    description: 'Focus on green engineering principles, waste minimization, and sustainable design.',
                    category: 'Sustainability',
                    duration: '12 weeks',
                    level: 'Intermediate',
                    instructor: 'Dr. Emily Park',
                    price: '$999',
                    is_free: false,
                    start_date: '2024-05-01',
                    end_date: '2024-07-20',
                    created_by: 'Admin',
                    created_at: '2024-02-01'
                },
                {
                    id: 5,
                    title: 'Separation Processes',
                    description: 'Deep dive into distillation, extraction, absorption, and membrane separation technologies.',
                    category: 'Separation',
                    duration: '9 weeks',
                    level: 'Advanced',
                    instructor: 'Prof. Robert Kim',
                    price: '$849',
                    is_free: false,
                    start_date: '2024-03-20',
                    end_date: '2024-05-25',
                    created_by: 'Admin',
                    created_at: '2024-02-05'
                },
                {
                    id: 6,
                    title: 'Process Simulation with Aspen Plus',
                    description: 'Hands-on training on process simulation using industry-standard software.',
                    category: 'Simulation',
                    duration: '7 weeks',
                    level: 'Beginner',
                    instructor: 'Lisa Thompson',
                    price: 'Free',
                    is_free: true,
                    start_date: '2024-04-10',
                    end_date: '2024-05-28',
                    created_by: 'Admin',
                    created_at: '2024-02-10'
                }
            ];

            setPrograms(mockPrograms);
        } catch (error) {
            console.error('Error fetching programs:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter programs based on search term
    const filteredPrograms = programs.filter(program => {
        return program.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            program.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            program.category.toLowerCase().includes(searchTerm.toLowerCase());
    });

    // Enrollment button based on user status
    const EnrollmentButton = ({ program }) => {
        if (!user) {
            return (
                <a href="/register" className="program-enroll-btn">
                    Register to Enroll
                </a>
            );
        }

        if (isUserAdmin) {
            return (
                <div className="program-admin-actions">
                    <button className="program-edit-btn">Edit</button>
                    <button className="program-delete-btn">Delete</button>
                </div>
            );
        }

        return (
            <button className="program-enroll-btn">
                Enroll Now
            </button>
        );
    };

    if (loading) {
        return (
            <div className="programs-container">
                <Navbar />
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading programs...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="programs-container">
            <Navbar />

            {/* Hero Section */}
            <section className="programs-hero">
                <div className="programs-hero-content">
                    <h1>Professional Development Programs</h1>
                    <p className="programs-subtitle">
                        Advanced training and certification programs for chemical process engineers
                    </p>
                    <p className="programs-description">
                        {isUserAdmin
                            ? "Manage and oversee all training programs. Create new programs, update existing ones."
                            : user
                                ? "Enhance your skills with our industry-recognized programs designed by experts."
                                : "Browse our catalog of specialized programs. Register to enroll and advance your career."
                        }
                    </p>

                    {/* Search Bar */}
                    <div className="programs-search">
                        <div className="search-bar">
                            <input
                                type="text"
                                placeholder="Search programs by title, description, or category..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                            <span className="search-icon">🔍</span>
                        </div>
                    </div>

                    {/* Admin actions */}
                    {isUserAdmin && (
                        <div className="admin-actions">
                            <a href="/admin/programs/create" className="admin-action-btn">
                                + Create New Program
                            </a>
                        </div>
                    )}
                </div>
            </section>

            {/* All Programs Grid */}
            <section className="all-programs">
                <div className="programs-header">
                    <h2 className="section-title">Training Programs</h2>
                    <p className="section-subtitle">
                        Showing {filteredPrograms.length} of {programs.length} programs
                    </p>
                </div>

                {filteredPrograms.length === 0 ? (
                    <div className="no-programs">
                        <p>No programs found matching your search.</p>
                        {isUserAdmin && (
                            <a href="/admin/programs/create" className="create-program-btn">
                                Create your first program
                            </a>
                        )}
                    </div>
                ) : (
                    <div className="programs-grid">
                        {filteredPrograms.map(program => (
                            <div key={program.id} className="program-card">
                                <div className="program-card-header">
                                    <span className={`program-level ${program.level.toLowerCase().replace(' ', '-')}`}>
                                        {program.level}
                                    </span>
                                    {program.is_free && (
                                        <span className="free-badge">Free</span>
                                    )}
                                </div>

                                <div className="program-card-body">
                                    <h3>{program.title}</h3>
                                    <p className="program-description">{program.description}</p>

                                    <div className="program-details">
                                        <div className="detail-item">
                                            <span className="detail-label">Category:</span>
                                            <span className="detail-value">{program.category}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Duration:</span>
                                            <span className="detail-value">{program.duration}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Instructor:</span>
                                            <span className="detail-value">{program.instructor}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Starts:</span>
                                            <span className="detail-value">{program.start_date}</span>
                                        </div>
                                    </div>

                                    <div className="program-footer">
                                        <div className="program-price">
                                            {program.is_free ? 'Free' : program.price}
                                        </div>
                                        <EnrollmentButton program={program} />
                                    </div>

                                    {/* Admin info (only visible to admins) */}
                                    {isUserAdmin && (
                                        <div className="admin-info">
                                            <small>Created by: {program.created_by} on {program.created_at}</small>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Call to Action */}
            <section className="programs-cta">
                <div className="cta-content">
                    {user ? (
                        <>
                            <h2>Ready to advance your career?</h2>
                            <p>Enroll in our programs today and take your skills to the next level.</p>
                            <a href="/programs" className="cta-button">Browse All Programs</a>
                        </>
                    ) : (
                        <>
                            <h2>Join CPEC Today</h2>
                            <p>Register now to access all our professional development programs and start learning.</p>
                            <a href="/register" className="cta-button">Register Now</a>
                        </>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-logo">CPEC</div>
                    <p className="footer-subtitle">ChemProcess Engineers Connect</p>
                    <div className="footer-links">
                        <a href="/" className="footer-link">Home</a>
                        <a href="/events" className="footer-link">Events</a>
                        <a href="/about" className="footer-link">About</a>
                        <a href="/contact" className="footer-link">Contact</a>
                    </div>
                    <p className="footer-copyright">
                        © {new Date().getFullYear()} CPEC - Professional Development Programs
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Programs;