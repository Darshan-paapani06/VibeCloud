import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import toast from 'react-hot-toast';

var AuthState = {
    user: null,
    loading: true,
    listeners: []
};

function notifyListeners() {
    for (var i = 0; i < AuthState.listeners.length; i++) {
        try {
            AuthState.listeners[i](AuthState);
        } catch (err) {
            console.error('Auth listener error:', err);
        }
    }
}

export function subscribeAuth(listener) {
    if (typeof listener === 'function') {
        AuthState.listeners.push(listener);
        listener(AuthState);
    }
    return function() {
        AuthState.listeners = AuthState.listeners.filter(function(l) {
            return l !== listener;
        });
    };
}

export function getAuthState() {
    return AuthState;
}

export async function loginWithGoogle() {
    try {
        await signInWithPopup(auth, googleProvider);
        toast.success('Welcome to VibeCloud! 🎵');
    } catch (err) {
        console.error('Login error:', err);
        toast.error('Login failed. Try again!');
    }
}

export async function logout() {
    try {
        await signOut(auth);
        toast.success('See you next time! 👋');
    } catch (err) {
        toast.error('Logout failed.');
    }
}

onAuthStateChanged(auth, function(user) {
    AuthState.user = user ? user : null;
    AuthState.loading = false;
    notifyListeners();
});