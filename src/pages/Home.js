import React from 'react';
import { getAuthState, subscribeAuth, loginWithGoogle } from '../context/AuthContext';
import './Home.css';

var floatingNotes = ['🎵', '🎶', '🎸', '🎹', '🎺', '🎻', '🥁', '🎤'];

var previewMoods = [
    { emoji: '😊', label: 'Happy', bg: 'linear-gradient(135deg,#FFD700,#FF8C00)' },
    { emoji: '😌', label: 'Chill', bg: 'linear-gradient(135deg,#44BBFF,#0066CC)' },
    { emoji: '⚡', label: 'Energetic', bg: 'linear-gradient(135deg,#FF4444,#FF0080)' },
    { emoji: '💖', label: 'Romantic', bg: 'linear-gradient(135deg,#FF69B4,#CC0066)' },
    { emoji: '🎯', label: 'Focused', bg: 'linear-gradient(135deg,#9B59B6,#6C3483)' },
    { emoji: '🎉', label: 'Party', bg: 'linear-gradient(135deg,#FF6B35,#F7C59F)' },
];

export default class Home extends React.Component {
    constructor(props) {
        super(props);
        this.state = { tick: 0 };
        this.unsubAuth = null;
        this.handleAuth = this.handleAuth.bind(this);
    }

    handleAuth(authState) {
        if (authState.loading) return;
        if (authState.user) {
            if (window.__navigate) window.__navigate('/dashboard');
        } else {
            this.setState(function(prev) { return { tick: prev.tick + 1 }; });
        }
    }

    componentDidMount() {
        this.unsubAuth = subscribeAuth(this.handleAuth);
    }

    componentWillUnmount() {
        if (this.unsubAuth) this.unsubAuth();
    }

    render() {
        var authState = getAuthState();
        if (authState.loading || authState.user) return null;

        var notes = floatingNotes.map(function(note, i) {
            return React.createElement(
                'span', {
                    key: i,
                    className: 'floating-note',
                    style: {
                        left: (10 + i * 11) + '%',
                        animationDelay: (i * 0.7) + 's',
                        animationDuration: (4 + i * 0.5) + 's',
                        fontSize: (1.2 + (i % 3) * 0.4) + 'rem'
                    }
                },
                note
            );
        });

        var previewCards = previewMoods.map(function(m, i) {
            return React.createElement(
                'div', { key: i, className: 'preview-card', style: { background: m.bg } },
                React.createElement('span', { className: 'preview-emoji' }, m.emoji),
                React.createElement('span', { className: 'preview-label' }, m.label)
            );
        });

        return React.createElement(
            'div', { className: 'home-page' },
            React.createElement('div', { className: 'floating-notes' }, notes),
            React.createElement(
                'div', { className: 'container home-inner' },
                React.createElement(
                    'div', { className: 'hero-section' },
                    React.createElement('div', { className: 'hero-badge' }, '🎵 Music for Every Mood'),
                    React.createElement(
                        'h1', { className: 'hero-title' },
                        'How are you ',
                        React.createElement('br', null),
                        React.createElement('span', { className: 'gradient-title' }, 'feeling today?')
                    ),
                    React.createElement(
                        'p', { className: 'hero-subtitle' },
                        "Tell VibeCloud your mood and we'll find the perfect songs — powered by Spotify + Firebase ☁️"
                    ),
                    React.createElement(
                        'div', { className: 'feature-pills' },
                        React.createElement('span', { className: 'pill' }, '😊 8 Moods'),
                        React.createElement('span', { className: 'pill' }, '🎵 Spotify Songs'),
                        React.createElement('span', { className: 'pill' }, '☁️ Cloud Saved'),
                        React.createElement('span', { className: 'pill' }, '📖 Mood History')
                    ),
                    React.createElement(
                        'button', { className: 'btn btn-google login-btn', onClick: loginWithGoogle },
                        React.createElement('img', {
                            src: 'https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg',
                            width: '22',
                            alt: 'Google'
                        }),
                        'Continue with Google'
                    ),
                    React.createElement('p', { className: 'login-note' }, 'Free forever · No credit card needed')
                ),
                React.createElement('div', { className: 'mood-preview' }, previewCards)
            )
        );
    }
}