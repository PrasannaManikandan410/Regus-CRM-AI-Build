
import React from 'react';
import { Button } from '../components/ui/Button';
import type { AuthPage } from '../types';

interface RegisterPageProps {
    onNavigate: (page: AuthPage) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would typically call an API to register the user
        alert("Registration feature is a demo. Redirecting to login.");
        onNavigate('login');
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Full Name
                </label>
                <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
            </div>
            
            <div className="space-y-1">
                <label htmlFor="email-register" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email address
                </label>
                <input
                    id="email-register"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
            </div>

            <div className="space-y-1">
                <label htmlFor="password-register"  className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Password
                </label>
                <input
                    id="password-register"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
            </div>

            <div>
                <Button type="submit" className="w-full">
                    Create Account
                </Button>
            </div>
            
            <div className="text-sm text-center">
                <p className="text-gray-600 dark:text-gray-400">
                    Already have an account?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('login'); }} className="font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200">
                        Sign in
                    </a>
                </p>
            </div>
        </form>
    );
};