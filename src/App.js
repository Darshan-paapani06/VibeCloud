import React from 'react';
import { Toaster } from 'react-hot-toast';
import { getAuthState, subscribeAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import './App.css';

export default class App extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            route: '/',
            loading: true
        };
        this.unsubAuth = null;
        this.handleAuth = this.handleAuth.bind(this);
        this.handleRoute = this.handleRoute.bind(this);
    }

    handleAuth(authState) {
        if (authState.loading) return;

        var path = window.location.pathname;

        if (authState.user) {
            if (path === '/' || path === '') {
                this.setState({ loading: false, route: '/dashboard' });
                window.history.pushState(null, '', '/dashboard');
            } else {
                this.setState({ loading: false, route: path });
            }
        } else {
            this.setState({ loading: false, route: '/' });
            window.history.pushState(null, '', '/');
        }
    }

    handleRoute() {
        this.setState({ route: window.location.pathname });
    }

    navigate(path) {
        window.history.pushState(null, '', path);
        this.setState({ route: path });
    }

    componentDidMount() {
        var self = this;
        this.unsubAuth = subscribeAuth(this.handleAuth);

        window.addEventListener('popstate', this.handleRoute);

        // Make navigate available globally
        window.__navigate = function(path) {
            self.navigate(path);
        };
    }

    componentWillUnmount() {
        if (this.unsubAuth) this.unsubAuth();
        window.removeEventListener('popstate', this.handleRoute);
    }

    renderPage() {
        var route = this.state.route;
        if (route === '/dashboard') return React.createElement(Dashboard, null);
        if (route === '/history') return React.createElement(History, null);
        return React.createElement(Home, null);
    }

    render() {
        if (this.state.loading) {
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
                React.createElement('div', { style: { fontSize: '3rem' } }, '🎵'),
                React.createElement(
                    'p', { style: { color: 'rgba(255,255,255,0.5)', fontFamily: 'Fredoka, sans-serif' } },
                    'Loading VibeCloud...'
                )
            );
        }

        return React.createElement(
            'div', { className: 'app' },
            React.createElement(Navbar, { navigate: this.navigate.bind(this) }),
            this.renderPage(),
            React.createElement(Toaster, {
                position: 'bottom-center',
                toastOptions: {
                    style: {
                        background: '#221845',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.1)',
                        fontFamily: 'Nunito, sans-serif',
                        fontWeight: 600,
                        borderRadius: '99px'
                    }
                }
            })
        );
    }
}