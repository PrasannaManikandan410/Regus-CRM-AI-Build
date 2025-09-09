
import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import type { AuthPage } from '../types';
import type { LoginCredentials } from '../services/apiService';
import * as icons from 'lucide-react';

interface LoginPageProps {
    onLogin: (credentials: LoginCredentials) => Promise<any>;
    onNavigate: (page: AuthPage) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onNavigate }) => {
    const [email, setEmail] = useState('admin@regus.com');
    const [password, setPassword] = useState('password');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await onLogin({ email, password });
            // On successful login, App.tsx will handle the state change
        } catch (err: any) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email address
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
            </div>

            <div className="space-y-1">
                <label htmlFor="password"  className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Password
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
            </div>
            
            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex items-center justify-between">
                <div className="text-sm">
                    <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('forgot-password'); }} className="font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200">
                        Forgot your password?
                    </a>
                </div>
            </div>

            <div>
                <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <icons.Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign in
                </Button>
            </div>
            
            <div className="text-sm text-center">
                <p className="text-gray-600 dark:text-gray-400">
                    Don't have an account?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('register'); }} className="font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200">
                        Sign up
                    </a>
                </p>
            </div>
        </form>
    );
};