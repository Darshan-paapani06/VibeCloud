// src/hooks/useSongCardLogic.js
import React from 'react';

/**
 * Logic-only replacement for the SongCard component.
 * - Removes all JSX and optional chaining.
 * - Preserves original logic and derived values.
 * - Returns a plain JS object describing UI state, handlers and metadata.
 *
 * Usage:
 * const card = useSongCardLogic({ song, index, moodColor, isPlaying, onPlay });
 * if (card === null) return null; // no song
 * then render using card.* values in any renderer (React DOM, vanilla DOM, etc.)
 */
export default function useSongCardLogic(params) {
    var song = params && params.song ? params.song : null;
    var index = params && typeof params.index !== 'undefined' ? params.index : 0;
    var moodColor = params && params.moodColor ? params.moodColor : '#FF69B4';
    var isPlaying = params && typeof params.isPlaying !== 'undefined' ? params.isPlaying : false;
    var onPlay = params && typeof params.onPlay === 'function' ? params.onPlay : function() {};

    if (!song) {
        return null;
    }

    /* Derived class name (keeps same playing class logic) */
    var className = 'song-card' + (isPlaying ? ' playing' : '');

    /* Derived CSS custom property value */
    var style = { '--mood-color': moodColor };

    /* Safe first-letter for placeholder image */
    var firstLetter = '';
    if (song && song.name && typeof song.name === 'string' && song.name.length > 0) {
        firstLetter = song.name[0];
    }

    /* Image source fallback (no optional chaining) */
    var imgSrc = '';
    if (song && song.image && song.image.length > 0) {
        imgSrc = song.image;
    } else {
        var encoded = encodeURIComponent(firstLetter);
        imgSrc = 'https://via.placeholder.com/60/1a1035/ffffff?text=' + encoded;
    }

    /* Overlay text for image click */
    var imgOverlay = isPlaying ? '⏸' : '▶';

    /* Song metadata (safe access) */
    var songName = song && song.name ? song.name : '';
    var songArtist = song && song.artist ? song.artist : '';
    var songAlbum = song && song.album ? song.album : '';
    var songDuration = song && song.duration ? song.duration : '';

    /* Play button label and title */
    var playButtonLabel = isPlaying ? '⏸ Playing' : '▶ Play';
    var playButtonTitle = isPlaying ? 'Close Player' : 'Play Preview';
    var playButtonClass = 'play-in-app' + (isPlaying ? ' active' : '');

    /* Spotify link (validate) */
    var spotifyUrl = null;
    if (song && song.url && song.url !== '#') {
        spotifyUrl = song.url;
    }

    /* Equalizer bars when playing (preserve animation delays) */
    var equalizer = null;
    if (isPlaying) {
        equalizer = [1, 2, 3, 4].map(function(i) {
            return {
                key: i,
                className: 'eq-bar',
                animationDelay: (i * 0.12) + 's'
            };
        });
    }

    /* Transition timing derived from index (keeps same delay) */
    var transition = {
        duration: 0.4,
        delay: index * 0.06
    };

    /* Click handlers exposed as plain functions (do not change logic) */
    function handleImgClick() {
        onPlay();
    }

    function handlePlayClick() {
        onPlay();
    }

    /* Return a plain JS object representing everything the original JSX used */
    return {
        /* rendering metadata */
        className: className,
        style: style,
        transition: transition,

        /* image */
        img: {
            src: imgSrc,
            alt: songName,
            className: 'song-img',
            onClick: handleImgClick,
            overlayText: imgOverlay
        },

        /* song info */
        info: {
            name: songName,
            artist: songArtist,
            album: songAlbum
        },

        /* controls */
        meta: {
            duration: songDuration,
            playButton: {
                label: playButtonLabel,
                title: playButtonTitle,
                className: playButtonClass,
                onClick: handlePlayClick
            },
            spotifyLink: spotifyUrl ? {
                href: spotifyUrl,
                target: '_blank',
                rel: 'noreferrer',
                label: '🎧 Spotify',
                className: 'spotify-link'
            } : null
        },

        /* equalizer (null when not playing) */
        equalizer: equalizer,

        /* original values for reference */
        original: {
            song: song,
            index: index,
            moodColor: moodColor,
            isPlaying: isPlaying
        },

        /* helper toggles for consumers */
        handlers: {
            togglePlay: handlePlayClick,
            openSpotify: function() {
                if (spotifyUrl) {
                    try {
                        window.open(spotifyUrl, '_blank', 'noreferrer');
                    } catch (e) {
                        /* noop */
                    }
                }
            }
        }
    };
}