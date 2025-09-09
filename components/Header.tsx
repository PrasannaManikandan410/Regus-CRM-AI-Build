
import React from 'react';
import * as icons from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { User } from '../types';

interface HeaderProps {
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
    user: User;
}

export const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen, user }) => {
    const { theme, toggleTheme } = useTheme();

    return (
        <header className="flex-shrink-0 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between p-4 h-16">
                <div className="flex items-center">
                    <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 focus:outline-none lg:hidden">
                        <icons.Menu className="h-6 w-6" />
                    </button>
                    <div className="relative hidden md:block ml-4">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <icons.Search className="h-5 w-5 text-gray-400" />
                        </span>
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        />
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <button onClick={toggleTheme} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none">
                        {theme === 'light' ? <icons.Moon className="h-6 w-6" /> : <icons.Sun className="h-6 w-6" />}
                    </button>
                    <button className="relative p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none">
                        <icons.Bell className="h-6 w-6" />
                        <span className="absolute top-0 right-0 h-2 w-2 mt-1 mr-1 bg-red-500 rounded-full"></span>
                    </button>
                    
                    <div className="hidden sm:block">
                        <img className="h-10 w-10 rounded-full object-cover" src={user.avatarUrl} alt={user.name} />
                    </div>
                </div>
            </div>
        </header>
    );
};