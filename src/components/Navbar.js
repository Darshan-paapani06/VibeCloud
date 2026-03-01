import React from 'react';
import { getAuthState, subscribeAuth, logout } from '../context/AuthContext';
import './Navbar.css';

export default class Navbar extends React.Component {
    constructor(props) {
        super(props);
        this.state = { tick: 0, scrolled: false, imgError: false };
        this.unsubAuth = null;
        this.handleAuth = this.handleAuth.bind(this);
        this.handleScroll = this.handleScroll.bind(this);
    }

    handleAuth() {
        this.setState(function(prev) { return { tick: prev.tick + 1, imgError: false }; });
    }

    handleScroll() {
        this.setState({ scrolled: window.scrollY > 20 });
    }

    goTo(path) {
        if (window.__navigate) window.__navigate(path);
    }

    componentDidMount() {
        this.unsubAuth = subscribeAuth(this.handleAuth);
        window.addEventListener('scroll', this.handleScroll);
    }

    componentWillUnmount() {
        if (this.unsubAuth) this.unsubAuth();
        window.removeEventListener('scroll', this.handleScroll);
    }

    renderAvatar(user) {
        var self = this;
        var userName = user && user.displayName ? user.displayName : 'U';
        var userPhoto = user && user.photoURL ? user.photoURL : '';
        var initial = userName.charAt(0).toUpperCase();

        if (userPhoto && !this.state.imgError) {
            return React.createElement('img', {
                src: userPhoto,
                alt: userName,
                className: 'nav-avatar',
                onError: function() { self.setState({ imgError: true }); }
            });
        }

        return React.createElement(
            'div', { className: 'nav-avatar-fallback' },
            initial
        );
    }

    render() {
        var self = this;
        var authState = getAuthState();
        var user = authState.user;
        var scrolled = this.state.scrolled;
        var navClass = scrolled ? 'navbar scrolled' : 'navbar';
        var route = window.location.pathname;

        var userName = '';
        if (user && user.displayName) userName = user.displayName.split(' ')[0];

        var navLinks = user ? React.createElement(
            'div', { className: 'nav-links' },
            React.createElement(
                'button', {
                    className: route === '/dashboard' ? 'nav-link active' : 'nav-link',
                    onClick: function() { self.goTo('/dashboard'); }
                },
                '🎭 Vibes'
            ),
            React.createElement(
                'button', {
                    className: route === '/history' ? 'nav-link active' : 'nav-link',
                    onClick: function() { self.goTo('/history'); }
                },
                '📖 History'
            )
        ) : null;

        var rightSection = user ?
            React.createElement(
                'div', { className: 'nav-actions' },
                this.renderAvatar(user),
                React.createElement('span', { className: 'nav-username' }, userName),
                React.createElement(
                    'button', {
                        className: 'nav-logout',
                        onClick: function() { logout();
                            self.goTo('/'); }
                    },
                    'Logout'
                )
            ) :
            React.createElement(
                'div', { className: 'nav-actions' },
                React.createElement(
                    'button', { className: 'btn-primary', onClick: function() { self.goTo('/'); } },
                    'Get Started 🎵'
                )
            );

        return React.createElement(
            'nav', { className: navClass },
            React.createElement(
                'div', { className: 'nav-inner' },
                React.createElement(
                    'button', {
                        className: 'nav-logo',
                        onClick: function() { self.goTo('/'); }
                    },
                    React.createElement('span', { className: 'logo-emoji' }, '🎵'),
                    React.createElement(
                        'span', { className: 'logo-text' },
                        'Vibe',
                        React.createElement('span', null, 'Cloud')
                    )
                ),
                navLinks,
                rightSection
            )
        );
    }
}