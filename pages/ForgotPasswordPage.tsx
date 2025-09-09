
import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import type { AuthPage } from '../types';

interface ForgotPasswordPageProps {
    onNavigate: (page: AuthPage) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would typically call an API to send a reset link
        setSubmitted(true);
    };

    return (
        <div className="space-y-6">
            {submitted ? (
                <div className="text-center">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-white">Check your email</h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        If an account exists for {email}, you will receive an email with instructions on how to reset your password.
                    </p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-1">
                        <label htmlFor="email-forgot" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Email address
                        </label>
                        <input
                            id="email-forgot"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                        />
                    </div>
                    <div>
                        <Button type="submit" className="w-full">
                            Send Reset Link
                        </Button>
                    </div>
                </form>
            )}
            
            <div className="text-sm text-center">
                <p className="text-gray-600 dark:text-gray-400">
                    Remember your password?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('login'); }} className="font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200">
                        Sign in
                    </a>
                </p>
            </div>
        </div>
    );
};