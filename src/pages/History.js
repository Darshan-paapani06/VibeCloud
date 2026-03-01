import React from 'react';
import { getAuthState, subscribeAuth } from '../context/AuthContext';
import { getVibeState, subscribeVibe, deleteVibe, getMoodStats } from '../context/VibeContext';
import './History.css';

export default class History extends React.Component {
    constructor(props) {
        super(props);
        this.state = { tick: 0 };
        this.unsubAuth = null;
        this.unsubVibe = null;
        this.handleAuth = this.handleAuth.bind(this);
        this.handleVibe = this.handleVibe.bind(this);
    }

    handleAuth(authState) {
        if (!authState.loading && !authState.user) {
            if (window.__navigate) window.__navigate('/');
        } else {
            this.setState(function(prev) { return { tick: prev.tick + 1 }; });
        }
    }

    handleVibe() {
        this.setState(function(prev) { return { tick: prev.tick + 1 }; });
    }

    componentDidMount() {
        this.unsubAuth = subscribeAuth(this.handleAuth);
        this.unsubVibe = subscribeVibe(this.handleVibe);
    }

    componentWillUnmount() {
        if (this.unsubAuth) this.unsubAuth();
        if (this.unsubVibe) this.unsubVibe();
    }

    formatDate(ts) {
        if (!ts) return '';
        var d;
        if (ts.toDate) {
            d = ts.toDate();
        } else {
            d = new Date(ts);
        }
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    renderStats(history, stats) {
        if (!history || history.length === 0) return null;

        var topMood = stats.length > 0 ? stats[0][0] : '';

        var statCards = React.createElement(
            'div', { className: 'stats-row' },
            React.createElement(
                'div', { className: 'stat-card' },
                React.createElement('span', { className: 'stat-num' }, history.length),
                React.createElement('span', { className: 'stat-label' }, 'Total Vibes')
            ),
            topMood ? React.createElement(
                'div', { className: 'stat-card' },
                React.createElement('span', { className: 'stat-num' }, topMood),
                React.createElement('span', { className: 'stat-label' }, 'Top Mood')
            ) : null,
            React.createElement(
                'div', { className: 'stat-card' },
                React.createElement('span', { className: 'stat-num' }, stats.length),
                React.createElement('span', { className: 'stat-label' }, 'Moods Used')
            )
        );

        var barRows = stats.map(function(item, i) {
            var label = item[0];
            var count = item[1];
            var width = ((count / history.length) * 100) + '%';
            var color = 'hsl(' + (i * 60 + 20) + ',90%,60%)';
            return React.createElement(
                'div', { key: label, className: 'stat-bar-row' },
                React.createElement('span', { className: 'bar-label' }, label),
                React.createElement(
                    'div', { className: 'bar-track' },
                    React.createElement('div', {
                        className: 'bar-fill',
                        style: { width: width, background: color }
                    })
                ),
                React.createElement('span', { className: 'bar-count' }, count + 'x')
            );
        });

        var moodStats = React.createElement(
            'div', { className: 'mood-stats glass' },
            React.createElement('h3', { className: 'section-label' }, '🏆 Your Most Common Moods'),
            React.createElement('div', { className: 'stat-bars' }, barRows)
        );

        return React.createElement(React.Fragment, null, statCards, moodStats);
    }

    renderHistoryList(history) {
        var self = this;

        if (!history || history.length === 0) {
            return React.createElement(
                'div', { className: 'history-empty' },
                React.createElement('div', { style: { fontSize: '4rem', marginBottom: '16px' } }, '🎵'),
                React.createElement('h3', null, 'No vibes yet!'),
                React.createElement('p', null, 'Go pick a mood and start your journey'),
                React.createElement(
                    'button', {
                        className: 'btn-primary',
                        style: { marginTop: '20px' },
                        onClick: function() {
                            if (window.__navigate) window.__navigate('/dashboard');
                        }
                    },
                    'Pick a Mood 🎭'
                )
            );
        }

        var items = history.map(function(vibe, i) {
            return React.createElement(
                'div', {
                    key: vibe.id,
                    className: 'history-item',
                    style: { '--mood-color': vibe.moodColor || '#FF69B4' }
                },
                React.createElement('div', { className: 'history-emoji' }, vibe.moodEmoji),
                React.createElement(
                    'div', { className: 'history-info' },
                    React.createElement('span', { className: 'history-mood' }, vibe.moodLabel),
                    React.createElement('span', { className: 'history-date' }, self.formatDate(vibe.createdAt)),
                    vibe.language ? React.createElement(
                        'span', { className: 'history-lang' },
                        vibe.language.charAt(0).toUpperCase() + vibe.language.slice(1)
                    ) : null
                ),
                React.createElement(
                    'button', {
                        className: 'delete-btn',
                        onClick: function() { deleteVibe(vibe.id); }
                    },
                    '🗑️'
                )
            );
        });

        return React.createElement('div', { className: 'history-items' }, items);
    }

    render() {
        var authState = getAuthState();
        var user = authState.user;

        if (!user) {
            return React.createElement(
                'div', {
                    style: {
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '100vh'
                    }
                },
                React.createElement('div', { className: 'spinner' })
            );
        }

        var vibeState = getVibeState();
        var history = vibeState.history || [];
        var loading = vibeState.loadingHistory;
        var stats = getMoodStats();

        return React.createElement(
            'div', { className: 'history-page page-enter' },
            React.createElement(
                'div', { className: 'container' },

                React.createElement(
                    'div', { className: 'history-header' },
                    React.createElement('h1', { className: 'history-title' }, '📖 Your Vibe History'),
                    React.createElement('p', { className: 'history-sub' }, 'See how your moods have been vibing over time')
                ),

                this.renderStats(history, stats),

                React.createElement(
                    'div', { className: 'history-list' },
                    React.createElement('h3', { className: 'section-label' }, '🕐 Recent Vibes'),
                    loading ?
                    React.createElement(
                        'div', { style: { display: 'flex', justifyContent: 'center', padding: '60px 0' } },
                        React.createElement('div', { className: 'spinner' })
                    ) :
                    this.renderHistoryList(history)
                )
            )
        );
    }
}