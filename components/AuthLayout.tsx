
import React from 'react';
import * as icons from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  const { theme } = useTheme();

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-black rounded-xl shadow-lg border border-gray-200 dark:border-gray-800">
        <div className="flex flex-col items-center">
          <div className="flex items-center text-gray-800 dark:text-gray-200 mb-4">
            <icons.Building className="h-10 w-10"/>
            <h1 className="ml-3 text-3xl font-bold">Regus CRM</h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400">Welcome back to your command center.</p>
        </div>
        {children}
      </div>
    </div>
  );
};