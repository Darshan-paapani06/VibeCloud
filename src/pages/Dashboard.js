import React from 'react';
import { getAuthState, subscribeAuth } from '../context/AuthContext';
import { getVibeState, subscribeVibe, selectMood, MOODS } from '../context/VibeContext';
import './Dashboard.css';

var LANGUAGES = [
    { id: 'english', label: 'English', flag: '🇬🇧' },
    { id: 'hindi', label: 'Hindi', flag: '🇮🇳' },
    { id: 'kannada', label: 'Kannada', flag: '🏳️' },
];

export default class Dashboard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tick: 0,
            language: 'english',
            selectedSong: null,
            imgError: false
        };
        this.unsubVibe = null;
        this.unsubAuth = null;
        this.handleVibe = this.handleVibe.bind(this);
        this.handleAuth = this.handleAuth.bind(this);
    }

    handleVibe() {
        this.setState(function(prev) { return { tick: prev.tick + 1 }; });
    }

    handleAuth(authState) {
        if (!authState.loading && !authState.user) {
            if (window.__navigate) window.__navigate('/');
        }
    }

    componentDidMount() {
        this.unsubVibe = subscribeVibe(this.handleVibe);
        this.unsubAuth = subscribeAuth(this.handleAuth);
    }

    componentWillUnmount() {
        if (this.unsubVibe) this.unsubVibe();
        if (this.unsubAuth) this.unsubAuth();
    }

    setLanguage(lang) {
        this.setState({ language: lang, selectedSong: null });
        var vibeState = getVibeState();
        if (vibeState.currentMood) {
            selectMood(vibeState.currentMood, lang);
        }
    }

    // ── Header ────────────────────────────────────────────────────────────────
    renderHeader(user) {
        var self = this;
        var userName = user && user.displayName ? user.displayName.split(' ')[0] : 'Friend';
        var userPhoto = user && user.photoURL ? user.photoURL : '';
        var initial = userName.charAt(0).toUpperCase();

        var avatarEl;
        if (userPhoto && !this.state.imgError) {
            avatarEl = React.createElement('img', {
                src: userPhoto,
                alt: userName,
                className: 'dash-avatar',
                onError: function() { self.setState({ imgError: true }); }
            });
        } else {
            avatarEl = React.createElement(
                'div', { className: 'dash-avatar-fallback' },
                initial
            );
        }

        return React.createElement(
            'div', { className: 'dash-header' },
            React.createElement(
                'div', { className: 'dash-greeting' },
                avatarEl,
                React.createElement(
                    'div', null,
                    React.createElement('h2', { className: 'dash-name' }, 'Hey, ' + userName + '! 👋'),
                    React.createElement('p', { className: 'dash-sub' }, "What's your vibe today?")
                )
            )
        );
    }

    // ── Language Tabs ─────────────────────────────────────────────────────────
    renderLanguageTabs() {
        var self = this;
        var language = this.state.language;

        var tabs = LANGUAGES.map(function(lang) {
            var className = lang.id === language ? 'lang-tab active' : 'lang-tab';
            return React.createElement(
                'button', {
                    key: lang.id,
                    className: className,
                    onClick: function() { self.setLanguage(lang.id); }
                },
                React.createElement('span', { className: 'lang-flag' }, lang.flag),
                React.createElement('span', { className: 'lang-label' }, lang.label)
            );
        });

        return React.createElement(
            'div', { className: 'language-section' },
            React.createElement(
                'h3', { className: 'section-title' },
                React.createElement('span', { className: 'title-emoji' }, '🌐'),
                ' Choose Language'
            ),
            React.createElement('div', { className: 'language-tabs' }, tabs)
        );
    }

    // ── Mood Grid ─────────────────────────────────────────────────────────────
    renderMoodGrid() {
        var self = this;
        var language = this.state.language;
        var vibeState = getVibeState();
        var currentMood = vibeState.currentMood;
        var currentId = currentMood ? currentMood.id : '';

        var cards = MOODS.map(function(mood) {
            var className = mood.id === currentId ? 'mood-card selected' : 'mood-card';
            return React.createElement(
                'button', {
                    key: mood.id,
                    className: className,
                    style: { '--mood-color': mood.color, '--mood-bg': mood.bg },
                    onClick: function() {
                        self.setState({ selectedSong: null });
                        selectMood(mood, language);
                    }
                },
                React.createElement('div', { className: 'mood-emoji' }, mood.emoji),
                React.createElement('div', { className: 'mood-label' }, mood.label)
            );
        });

        return React.createElement(
            'section', { className: 'mood-section' },
            React.createElement(
                'h3', { className: 'section-title' },
                React.createElement('span', { className: 'title-emoji' }, '🎭'),
                ' Pick Your Mood'
            ),
            React.createElement('div', { className: 'mood-grid' }, cards)
        );
    }

    // ── Embed Player ──────────────────────────────────────────────────────────
    renderEmbedPlayer() {
        var self = this;
        var selectedSong = this.state.selectedSong;
        if (!selectedSong) return null;

        // Only block embed if ID is clearly invalid (too short)
        // isMock does NOT block embed — mock songs still have real Spotify IDs
        var hasValidId = selectedSong.id && selectedSong.id.length >= 10;

        var playerContent;

        if (hasValidId) {
            playerContent = React.createElement('iframe', {
                key: selectedSong.id,
                src: 'https://open.spotify.com/embed/track/' + selectedSong.id + '?utm_source=generator&theme=0&autoplay=1',
                width: '100%',
                height: '80',
                frameBorder: '0',
                allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',
                loading: 'lazy',
                title: selectedSong.name,
                style: { borderRadius: '12px', display: 'block' }
            });
        } else {
            playerContent = React.createElement(
                'div', {
                    style: {
                        padding: '16px 20px',
                        textAlign: 'center',
                        background: 'rgba(29,185,84,0.08)',
                        borderRadius: '12px',
                        border: '1px solid rgba(29,185,84,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '16px',
                        flexWrap: 'wrap'
                    }
                },
                React.createElement(
                    'p', { style: { color: 'rgba(255,255,255,0.55)', margin: 0, fontSize: '0.85rem' } },
                    'No preview available for this track'
                ),
                React.createElement(
                    'a', { href: selectedSong.url, target: '_blank', rel: 'noreferrer', className: 'spotify-link' },
                    '🎧 Open Spotify'
                )
            );
        }

        return React.createElement(
            'div', { className: 'embed-player' },
            React.createElement(
                'div', { className: 'embed-header' },
                React.createElement(
                    'div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
                    React.createElement('span', { style: { fontSize: '1.2rem' } }, '🎵'),
                    React.createElement(
                        'div', null,
                        React.createElement(
                            'div', { style: { fontWeight: 700, color: '#fff', fontSize: '0.92rem' } },
                            selectedSong.name
                        ),
                        React.createElement(
                            'div', { style: { color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginTop: '2px' } },
                            selectedSong.artist
                        )
                    )
                ),
                React.createElement(
                    'button', {
                        className: 'close-embed',
                        onClick: function() { self.setState({ selectedSong: null }); }
                    },
                    '✕'
                )
            ),
            playerContent
        );
    }

    // ── Song Card ─────────────────────────────────────────────────────────────
    renderSongCard(song, index, moodColor) {
        var self = this;
        var selectedSong = this.state.selectedSong;
        var isPlaying = selectedSong && selectedSong.id === song.id;

        var imgSrc = '';
        if (song.image && song.image.length > 5) {
            imgSrc = song.image;
        } else {
            imgSrc = 'https://via.placeholder.com/60/221845/FF69B4?text=' +
                encodeURIComponent((song.name || 'S').charAt(0));
        }

        return React.createElement(
            'div', {
                key: song.id || index,
                className: isPlaying ? 'song-card playing' : 'song-card',
                style: { '--mood-color': moodColor || '#FF69B4' }
            },

            // Album image
            React.createElement(
                'div', {
                    className: 'song-img-wrap',
                    onClick: function() { self.setState({ selectedSong: isPlaying ? null : song }); }
                },
                React.createElement('img', {
                    src: imgSrc,
                    alt: song.name || 'Song',
                    className: 'song-img',
                    onError: function(e) {
                        e.target.src = 'https://via.placeholder.com/60/221845/FF69B4?text=🎵';
                    }
                }),
                React.createElement(
                    'div', { className: 'img-overlay' },
                    isPlaying ? '⏸' : '▶'
                )
            ),

            // Song info
            React.createElement(
                'div', { className: 'song-info' },
                React.createElement('h4', { className: 'song-name' }, song.name || 'Unknown'),
                React.createElement('p', { className: 'song-artist' }, song.artist || 'Unknown Artist'),
                React.createElement('p', { className: 'song-album' }, song.album || '')
            ),

            // Controls
            React.createElement(
                'div', { className: 'song-meta' },
                React.createElement('span', { className: 'song-duration' }, song.duration || ''),
                React.createElement(
                    'div', { className: 'song-actions' },
                    React.createElement(
                        'button', {
                            className: isPlaying ? 'play-in-app active' : 'play-in-app',
                            onClick: function() { self.setState({ selectedSong: isPlaying ? null : song }); }
                        },
                        isPlaying ? '⏸ Playing' : '▶ Play'
                    ),
                    song.url && song.url !== '#' ?
                    React.createElement(
                        'a', {
                            href: song.url,
                            target: '_blank',
                            rel: 'noreferrer',
                            className: 'spotify-link'
                        },
                        '🎧 Spotify'
                    ) :
                    null
                )
            ),

            // Equalizer animation when playing
            isPlaying ? React.createElement(
                'div', { className: 'equalizer' }, [1, 2, 3, 4].map(function(i) {
                    return React.createElement('span', {
                        key: i,
                        className: 'eq-bar',
                        style: { animationDelay: (i * 0.12) + 's' }
                    });
                })
            ) : null
        );
    }

    // ── Songs Section ─────────────────────────────────────────────────────────
    renderSongsSection() {
        var self = this;
        var vibeState = getVibeState();
        var currentMood = vibeState.currentMood;
        var songs = vibeState.songs || [];
        var loading = vibeState.loadingSongs;
        var language = this.state.language;

        var langLabel = 'English';
        var langFlag = '🇬🇧';
        for (var i = 0; i < LANGUAGES.length; i++) {
            if (LANGUAGES[i].id === language) {
                langLabel = LANGUAGES[i].label;
                langFlag = LANGUAGES[i].flag;
                break;
            }
        }

        // Loading state
        if (loading) {
            return React.createElement(
                'div', { className: 'songs-loading' },
                React.createElement('div', { className: 'spinner' }),
                React.createElement(
                    'p', null,
                    'Finding ' + langLabel + ' songs for ' +
                    (currentMood ? currentMood.label : '') +
                    ' mood... 🎵'
                )
            );
        }

        // No mood selected
        if (!currentMood) {
            return React.createElement(
                'div', { className: 'songs-empty' },
                React.createElement('div', { className: 'empty-emoji' }, '🎧'),
                React.createElement('h3', null, 'Pick a mood above!'),
                React.createElement('p', null, "We'll find " + langLabel + " songs for you instantly")
            );
        }

        // No songs found
        if (!songs || songs.length === 0) {
            return React.createElement(
                'div', { className: 'songs-empty' },
                React.createElement('div', { className: 'empty-emoji' }, '😕'),
                React.createElement('h3', null, 'No songs found'),
                React.createElement('p', null, 'Try a different mood or language')
            );
        }

        var songCards = songs.map(function(song, i) {
            return self.renderSongCard(song, i, currentMood.color);
        });

        return React.createElement(
            'section', { className: 'songs-section' },

            // Songs header
            React.createElement(
                'div', { className: 'songs-header' },
                React.createElement(
                    'div', { className: 'songs-title-wrap' },
                    React.createElement(
                        'h3', { className: 'section-title' },
                        currentMood.emoji + ' ' + currentMood.label + ' Vibes ',
                        React.createElement('span', { className: 'lang-badge' }, langFlag + ' ' + langLabel)
                    ),
                    React.createElement(
                        'p', { className: 'songs-sub' },
                        songs.length + ' songs handpicked for your mood'
                    )
                ),
                React.createElement(
                    'div', { className: 'now-playing-badge', style: { background: currentMood.bg } },
                    '🎵 Now Curating'
                )
            ),

            // Embed player (shown when a song is selected)
            this.renderEmbedPlayer(),

            // Song cards list
            React.createElement('div', { className: 'songs-list' }, songCards)
        );
    }

    // ── Main Render ───────────────────────────────────────────────────────────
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
                        minHeight: '100vh',
                        flexDirection: 'column',
                        gap: '16px'
                    }
                },
                React.createElement('div', { className: 'spinner' }),
                React.createElement(
                    'p', { style: { color: 'rgba(255,255,255,0.4)', fontFamily: 'Fredoka, sans-serif' } },
                    'Loading...'
                )
            );
        }

        return React.createElement(
            'div', { className: 'dashboard-page page-enter' },
            React.createElement(
                'div', { className: 'container' },
                this.renderHeader(user),
                this.renderLanguageTabs(),
                this.renderMoodGrid(),
                this.renderSongsSection()
            )
        );
    }
}