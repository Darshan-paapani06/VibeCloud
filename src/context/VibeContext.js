import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    where,
    deleteDoc,
    doc,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { getSongsByMood } from '../services/spotify';
import toast from 'react-hot-toast';
import { getAuthState, subscribeAuth } from './AuthContext';

export var MOODS = [
    { id: 'happy', emoji: '😊', label: 'Happy', color: '#FFD700', bg: 'linear-gradient(135deg,#FFD700,#FF8C00)' },
    { id: 'sad', emoji: '😢', label: 'Sad', color: '#6B8CFF', bg: 'linear-gradient(135deg,#6B8CFF,#3B4FCC)' },
    { id: 'energetic', emoji: '⚡', label: 'Energetic', color: '#FF4444', bg: 'linear-gradient(135deg,#FF4444,#FF0080)' },
    { id: 'chill', emoji: '😌', label: 'Chill', color: '#44BBFF', bg: 'linear-gradient(135deg,#44BBFF,#0066CC)' },
    { id: 'romantic', emoji: '💖', label: 'Romantic', color: '#FF69B4', bg: 'linear-gradient(135deg,#FF69B4,#CC0066)' },
    { id: 'angry', emoji: '😤', label: 'Angry', color: '#FF4500', bg: 'linear-gradient(135deg,#FF4500,#8B0000)' },
    { id: 'focused', emoji: '🎯', label: 'Focused', color: '#9B59B6', bg: 'linear-gradient(135deg,#9B59B6,#6C3483)' },
    { id: 'party', emoji: '🎉', label: 'Party', color: '#FF6B35', bg: 'linear-gradient(135deg,#FF6B35,#F7C59F)' },
];

var VibeState = {
    moods: MOODS,
    currentMood: null,
    songs: [],
    history: [],
    loadingSongs: false,
    loadingHistory: false,
    listeners: []
};

// ── Notify all subscribers ────────────────────────────────────────────────────
function notifyListeners() {
    for (var i = 0; i < VibeState.listeners.length; i++) {
        try {
            VibeState.listeners[i](VibeState);
        } catch (err) {
            console.error('Listener error:', err);
        }
    }
}

// ── Subscribe ─────────────────────────────────────────────────────────────────
export function subscribeVibe(listener) {
    if (typeof listener === 'function') {
        VibeState.listeners.push(listener);
        listener(VibeState);
    }
    return function() {
        VibeState.listeners = VibeState.listeners.filter(function(l) {
            return l !== listener;
        });
    };
}

export function getVibeState() {
    return VibeState;
}

// ── Select Mood — main trigger ────────────────────────────────────────────────
export async function selectMood(mood, language) {
    if (!language) language = 'english';
    if (!mood) return;

    // mood is always a MOODS object {id, emoji, label, color, bg}
    var moodId = mood.id || 'happy';
    var moodLabel = mood.label || moodId;
    var moodEmoji = mood.emoji || '';
    var moodColor = mood.color || '#FF69B4';

    console.log('🎭 selectMood called | id:', moodId, '| lang:', language);

    VibeState.currentMood = mood;
    VibeState.songs = [];
    VibeState.loadingSongs = true;
    notifyListeners();

    try {
        // ── Attempt 1: Fetch from Spotify ──────────────────────────────────
        console.log('🎵 Calling getSongsByMood...');
        var songs = await getSongsByMood(moodId, language);
        console.log('🎵 getSongsByMood returned:', songs ? songs.length : 0, 'songs');

        if (!songs || !Array.isArray(songs) || songs.length === 0) {
            // ── Attempt 2: Retry once with english fallback ────────────────
            console.warn('⚠️ No songs returned, retrying...');
            songs = await getSongsByMood(moodId, 'english');
            console.log('🔄 Retry returned:', songs ? songs.length : 0, 'songs');
        }

        VibeState.songs = Array.isArray(songs) ? songs : [];

        if (VibeState.songs.length === 0) {
            toast.error('Could not find songs. Check your internet!');
        } else {
            toast.success(
                moodEmoji + ' ' + moodLabel + ' vibes loaded! 🎵', { duration: 2000 }
            );
        }

        // ── Save to Firestore ──────────────────────────────────────────────
        var authState = getAuthState();
        var user = authState.user;

        if (user) {
            try {
                await addDoc(collection(db, 'vibes'), {
                    userId: user.uid,
                    userName: user.displayName ? user.displayName : '',
                    moodId: moodId,
                    moodEmoji: moodEmoji,
                    moodLabel: moodLabel,
                    moodColor: moodColor,
                    language: language,
                    createdAt: serverTimestamp()
                });
                await fetchHistory(user);
            } catch (firestoreErr) {
                // Firestore error should not block song display
                console.error('Firestore save error:', firestoreErr);
            }
        }

    } catch (err) {
        console.error('❌ selectMood error:', err);
        toast.error('Could not load songs. Try again!');
        VibeState.songs = [];
    } finally {
        VibeState.loadingSongs = false;
        notifyListeners();
    }
}

// ── Fetch history from Firestore ──────────────────────────────────────────────
export async function fetchHistory(user) {
    if (!user) return;

    VibeState.loadingHistory = true;
    notifyListeners();

    try {
        var q = query(
            collection(db, 'vibes'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );
        var snap = await getDocs(q);

        VibeState.history = snap.docs.map(function(d) {
            var data = d.data();
            data.id = d.id;
            return data;
        });

    } catch (err) {
        console.error('fetchHistory error:', err);
        // If index not ready, try without orderBy
        try {
            var q2 = query(
                collection(db, 'vibes'),
                where('userId', '==', user.uid)
            );
            var snap2 = await getDocs(q2);
            VibeState.history = snap2.docs.map(function(d) {
                var data = d.data();
                data.id = d.id;
                return data;
            });
            // Sort client-side
            VibeState.history.sort(function(a, b) {
                var ta = a.createdAt ? a.createdAt.seconds || 0 : 0;
                var tb = b.createdAt ? b.createdAt.seconds || 0 : 0;
                return tb - ta;
            });
        } catch (err2) {
            console.error('fetchHistory fallback error:', err2);
            VibeState.history = [];
        }
    } finally {
        VibeState.loadingHistory = false;
        notifyListeners();
    }
}

// ── Delete a vibe ─────────────────────────────────────────────────────────────
export async function deleteVibe(id) {
    try {
        await deleteDoc(doc(db, 'vibes', id));
        VibeState.history = VibeState.history.filter(function(v) {
            return v.id !== id;
        });
        toast.success('Vibe deleted! 🗑️');
        notifyListeners();
    } catch (err) {
        console.error('deleteVibe error:', err);
        toast.error('Could not delete vibe.');
    }
}

// ── Mood stats for History page ───────────────────────────────────────────────
export function getMoodStats() {
    if (!VibeState.history || VibeState.history.length === 0) return [];

    var stats = {};
    VibeState.history.forEach(function(v) {
        if (v.moodLabel) {
            stats[v.moodLabel] = (stats[v.moodLabel] || 0) + 1;
        }
    });

    var entries = Object.keys(stats).map(function(key) {
        return [key, stats[key]];
    });
    entries.sort(function(a, b) { return b[1] - a[1]; });
    return entries.slice(0, 5);
}

// ── Listen to auth state changes ──────────────────────────────────────────────
subscribeAuth(function(authState) {
    if (authState.user) {
        fetchHistory(authState.user);
    } else {
        VibeState.history = [];
        VibeState.currentMood = null;
        VibeState.songs = [];
        notifyListeners();
    }
});