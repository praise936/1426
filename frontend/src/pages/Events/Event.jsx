// frontend/src/Events/Events.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './events.css';
import Navbar from '../Nav/Navbar';
import { isAdmin, isAuthenticated, getUserInfo } from '../../servces/authservices';
import api from '../../servces/api';

const Events = () => {
    const [user, setUser] = useState(null);
    const [isUserAdmin, setIsUserAdmin] = useState(false);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');
    const navigate = useNavigate();

    // Check authentication on component mount
    useEffect(() => {
        const checkAuth = () => {
            if (isAuthenticated()) {
                const userInfo = getUserInfo();
                setUser(userInfo);
                const adminStatus = isAdmin();
                setIsUserAdmin(adminStatus);
            }
            fetchEvents();
        };

        checkAuth();
    }, []);

    // Fetch events from Django REST API
    const fetchEvents = async () => {
        try {
            setLoading(true);
            setError('');

            // ENDPOINT: GET /api/events/ - Get all events
            const response = await api.get('events/');

            console.log('API Response:', response); // Debug log

            // Handle different response structures
            if (response.data) {
                // Check if response.data is an array
                if (Array.isArray(response.data)) {
                    setEvents(response.data);
                }
                // If response.data has a results property (common in DRF pagination)
                else if (response.data.results && Array.isArray(response.data.results)) {
                    setEvents(response.data.results);
                }
                // If response.data has a data property
                else if (response.data.data && Array.isArray(response.data.data)) {
                    setEvents(response.data.data);
                }
                // If it's an object with events array
                else if (response.data.events && Array.isArray(response.data.events)) {
                    setEvents(response.data.events);
                }
                else {
                    console.warn('Unexpected API response structure:', response.data);
                    setEvents([]);
                    setError('Unexpected data format received from server');
                }
            } else {
                console.warn('No data in response');
                setEvents([]);
            }

        } catch (error) {
            console.error('Error fetching events:', error);
            setError('Failed to load events. Please try again later.');
            setEvents([]); // Ensure events is always an array

            // For development - use mock data if API fails
            if (process.env.NODE_ENV === 'development') {
                console.log('Using mock data for development');
                setEvents([
                    {
                        id: 1,
                        title: 'Annual Chemical Process Engineering Conference',
                        description: 'The largest gathering of chemical process engineers in the region.',
                        category: 'Conference',
                        date: '2024-04-15',
                        time: '09:00 AM',
                        end_date: '2024-04-17',
                        end_time: '05:00 PM',
                        location: 'San Francisco Convention Center',
                        virtual: false,
                        virtual_link: null,
                        speaker: 'Dr. Michael Anderson',
                        speaker_title: 'Chief Technology Officer, Global ChemTech',
                        price: '299',
                        is_free: false,
                        status: 'upcoming',
                        created_by: 'Admin',
                        created_at: '2024-01-10'
                    },
                    // Add more mock events as needed
                ]);
            }
        } finally {
            setLoading(false);
        }
    };

    // Delete event (Admin only)
    const handleDeleteEvent = async (eventId) => {
        if (!window.confirm('Are you sure you want to delete this event?')) {
            return;
        }

        try {
            // ENDPOINT: DELETE /api/events/{id}/ - Delete event
            const response = await api.delete(`events/${eventId}/`);

            if (response.status === 200 || response.status === 204) {
                // Remove event from state
                setEvents(prevEvents => prevEvents.filter(event => event.id !== eventId));
                alert('Event deleted successfully');
            } else {
                throw new Error('Failed to delete event');
            }
        } catch (error) {
            console.error('Error deleting event:', error);
            alert('Error deleting event. Please try again.');
        }
    };

    // Confirm attendance (Regular users)
    const handleConfirmAttendance = async (eventId) => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            // ENDPOINT: POST /api/events/{id}/attend/ - Confirm attendance
            const attendanceData = {
                user_id: user.id,
                user_name: user.name || user.username,
                user_email: user.email,
                confirmed_at: new Date().toISOString()
            };

            const response = await api.post(`events/${eventId}/attend/`, attendanceData);

            if (response.status === 200 || response.status === 201) {
                alert('Attendance confirmed! You have been registered for this event.');

                // Update the event to show user has confirmed
                setEvents(prevEvents =>
                    prevEvents.map(event =>
                        event.id === eventId
                            ? { ...event, user_attending: true }
                            : event
                    )
                );
            } else {
                throw new Error('Failed to confirm attendance');
            }
        } catch (error) {
            console.error('Error confirming attendance:', error);
            alert('Error confirming attendance. Please try again.');
        }
    };

    // Check if user has already confirmed attendance
    const hasUserConfirmedAttendance = (eventId) => {
        const event = events.find(e => e.id === eventId);
        return event && (event.user_attending || event.attending);
    };

    // Filter events based on selected category - SAFE VERSION
    const filteredEvents = Array.isArray(events)
        ? events.filter(event => {
            if (!event) return false;
            if (filter === 'all') return true;
            if (filter === 'upcoming') return event.status === 'upcoming';
            if (filter === 'past') return event.status === 'past';
            return event.category === filter;
        })
        : [];

    // Event categories
    const categories = [
        { id: 'all', name: 'All Events' },
        { id: 'upcoming', name: 'Upcoming' },
        { id: 'past', name: 'Past Events' },
        { id: 'Conference', name: 'Conference' },
        { id: 'Workshop', name: 'Workshop' },
        { id: 'Seminar', name: 'Seminar' },
        { id: 'Forum', name: 'Forum' }
    ];

    // Format date for display - SAFE VERSION
    const formatDate = (dateString) => {
        if (!dateString) return 'Date not specified';
        try {
            const options = { month: 'short', day: 'numeric', year: 'numeric' };
            return new Date(dateString).toLocaleDateString('en-US', options);
        } catch (error) {
            console.error('Error formatting date:', dateString, error);
            return 'Invalid date';
        }
    };

    // Format month for badge - SAFE VERSION
    const formatMonth = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleString('default', { month: 'short' });
        } catch (error) {
            return 'N/A';
        }
    };

    // Get day for badge - SAFE VERSION
    const getDay = (dateString) => {
        if (!dateString) return '?';
        try {
            return new Date(dateString).getDate();
        } catch (error) {
            return '?';
        }
    };

    // Registration button component
    const RegistrationButton = ({ event }) => {
        if (!event) return null;

        if (event.status === 'past') {
            return (
                <button className="event-btn past" disabled>
                    Event Ended
                </button>
            );
        }

        if (!user) {
            return (
                <button
                    className="event-btn"
                    onClick={() => navigate('/register')}
                >
                    Register to Attend
                </button>
            );
        }

        if (isUserAdmin) {
            return (
                <div className="event-admin-actions">
                    <button
                        className="event-edit-btn"
                        onClick={() => navigate(`/admin/events/edit/${event.id}`)}
                    >
                        Edit
                    </button>
                    <button
                        className="event-delete-btn"
                        onClick={() => handleDeleteEvent(event.id)}
                    >
                        Delete
                    </button>
                </div>
            );
        }

        // Regular user - Check if already confirmed
        const hasConfirmed = hasUserConfirmedAttendance(event.id);

        if (hasConfirmed) {
            return (
                <button className="event-btn confirmed" disabled>
                    ✓ Confirmed
                </button>
            );
        }

        return (
            <button
                className="event-btn"
                onClick={() => handleConfirmAttendance(event.id)}
            >
                Confirm Attendance
            </button>
        );
    };

    if (loading) {
        return (
            <div className="events-container">
                <Navbar />
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading events...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="events-container">
            <Navbar />

            {/* Hero Section */}
            <section className="events-hero">
                <div className="events-hero-content">
                    <h1>Industry Events & Conferences</h1>
                    <p className="events-subtitle">
                        Connect, learn, and network with chemical engineering professionals
                    </p>
                    <p className="events-description">
                        {isUserAdmin
                            ? "Manage all CPEC events, conferences, and networking sessions."
                            : user
                                ? "Stay updated with the latest industry events and expand your professional network."
                                : "Browse our events calendar. Register to attend workshops, conferences, and networking sessions."
                        }
                    </p>

                    {/* Admin actions */}
                    {isUserAdmin && (
                        <div className="admin-actions">
                            <button
                                className="admin-action-btn"
                                onClick={() => navigate('/admin/events/create')}
                            >
                                + Create New Event
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Filter Section */}
            <section className="events-filter">
                <div className="filter-container">
                    <div className="filter-categories">
                        {categories.map(category => (
                            <button
                                key={category.id}
                                className={`category-btn ${filter === category.id ? 'active' : ''}`}
                                onClick={() => setFilter(category.id)}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Error Message */}
            {error && (
                <div className="error-message">
                    <p>{error}</p>
                </div>
            )}

            {/* Events Grid */}
            <section className="all-events">
                <div className="events-header">
                    <h2 className="section-title">
                        {filter === 'upcoming' ? 'Upcoming Events' :
                            filter === 'past' ? 'Past Events' : 'All Events'}
                    </h2>
                    <p className="section-subtitle">
                        Showing {filteredEvents.length} of {events.length} events
                    </p>
                </div>

                {!Array.isArray(events) || events.length === 0 ? (
                    <div className="no-events">
                        <p>No events found.</p>
                        {error && <p className="error-text">{error}</p>}
                        {isUserAdmin && (
                            <button
                                className="create-event-btn"
                                onClick={() => navigate('/admin/events/create')}
                            >
                                Create your first event
                            </button>
                        )}
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="no-events">
                        <p>No events match the selected filter.</p>
                        <button
                            className="category-btn"
                            onClick={() => setFilter('all')}
                        >
                            Show All Events
                        </button>
                    </div>
                ) : (
                    <div className="events-grid">
                        {filteredEvents.map(event => {
                            if (!event) return null;

                            return (
                                <div key={event.id || Math.random()} className="event-card">
                                    <div className="event-card-header">
                                        <div className="event-date-badge">
                                            <span className="date-month">
                                                {formatMonth(event.date)}
                                            </span>
                                            <span className="date-day">
                                                {getDay(event.date)}
                                            </span>
                                        </div>
                                        <div className="event-type-badges">
                                            <span className={`event-type ${(event.category || '').toLowerCase()}`}>
                                                {event.category || 'Event'}
                                            </span>
                                            {event.is_free && (
                                                <span className="free-badge">Free</span>
                                            )}
                                            {event.virtual && (
                                                <span className="virtual-badge">Virtual</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="event-card-body">
                                        <h3>{event.title || 'Untitled Event'}</h3>
                                        <p className="event-description">
                                            {event.description || 'No description available.'}
                                        </p>

                                        <div className="event-details">
                                            <div className="detail-item">
                                                <span className="detail-label">Date:</span>
                                                <span className="detail-value">{formatDate(event.date)}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Time:</span>
                                                <span className="detail-value">{event.time || 'TBA'}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Location:</span>
                                                <span className="detail-value">
                                                    {event.virtual ? 'Virtual' : (event.location || 'Location TBA')}
                                                </span>
                                            </div>
                                            {event.speaker && (
                                                <div className="detail-item">
                                                    <span className="detail-label">Speaker:</span>
                                                    <span className="detail-value">{event.speaker}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="event-footer">
                                            <div className="event-price">
                                                {event.is_free ? 'Free' : `$${event.price || '0'}`}
                                            </div>
                                            <RegistrationButton event={event} />
                                        </div>

                                        {/* Admin info (only visible to admins) */}
                                        {isUserAdmin && event.created_by && (
                                            <div className="admin-info">
                                                <small>
                                                    Created by: {event.created_by} on {event.created_at ? formatDate(event.created_at) : 'N/A'}
                                                </small>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Call to Action */}
            <section className="events-cta">
                <div className="cta-content">
                    {user ? (
                        <>
                            <h2>Stay Connected with Industry Events</h2>
                            <p>Register for upcoming events to expand your network and knowledge.</p>
                            <button className="cta-button" onClick={() => setFilter('upcoming')}>
                                View Upcoming Events
                            </button>
                        </>
                    ) : (
                        <>
                            <h2>Join CPEC to Attend Events</h2>
                            <p>Register now to access all our industry events and networking opportunities.</p>
                            <button className="cta-button" onClick={() => navigate('/register')}>
                                Register Now
                            </button>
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
                        <button className="footer-link" onClick={() => navigate('/')}>Home</button>
                        <button className="footer-link" onClick={() => navigate('/programs')}>Programs</button>
                        <button className="footer-link" onClick={() => navigate('/about')}>About</button>
                        <button className="footer-link" onClick={() => navigate('/contact')}>Contact</button>
                    </div>
                    <p className="footer-copyright">
                        © {new Date().getFullYear()} CPEC - Industry Events Calendar
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Events;