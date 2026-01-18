// frontend/src/pages/Nav/Navbar.jsx

import React, { useState } from 'react';
import './nav.css';

const Navbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Join', path: '/register' },
        { name: 'Login', path: '/login' },
        { name: 'Programs', path: '/programs' },
        { name: 'Events', path: '/events' },
        { name: 'Mentorships', path: '#' },
        { name: 'Certificate', path: '#' }
    ];

    return (
        <nav className="navbar">
            <div className="nav-container">
                <a href="#" className="logo">
                    <div className="logo-icon">⚗️</div>
                    <div>
                        <div className="logo-text">CPEC</div>
                        <div className="logo-subtext">ChemProcess Engineers Connect</div>
                    </div>
                </a>

                <button
                    className="mobile-menu-btn"
                    onClick={toggleMobileMenu}
                    aria-label="Toggle menu"
                >
                    ☰
                </button>

                <div className={`nav-links ${isMobileMenuOpen ? 'active' : ''}`}>
                    {navLinks.map((link, index) => (
                        <a
                            key={index}
                            href={link.path}
                            className={`nav-link ${link.name === 'Home' ? 'active' : ''}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            {link.name}
                        </a>
                    ))}

                    <div className="auth-buttons">
                        <a href="/login" className="btn-login" onClick={() => setIsMobileMenuOpen(false)}>
                            Login
                        </a>
                        <a href="/register" className="btn-join" onClick={() => setIsMobileMenuOpen(false)}>
                            Join Now
                        </a>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;