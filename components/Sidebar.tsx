
import React from 'react';
import * as icons from 'lucide-react';
import type { Page, NavItemType, User } from '../types';

const navItems: NavItemType[] = [
    { id: 'dashboard', label: 'Dashboard', icon: icons.LayoutDashboard },
    { id: 'contacts', label: 'Contacts', icon: icons.Users },
    { id: 'deals', label: 'Deals', icon: icons.Briefcase },
    { id: 'tasks', label: 'Tasks', icon: icons.CheckSquare },
    { id: 'reports', label: 'Reports', icon: icons.BarChart2 },
    { id: 'admin', label: 'Admin', icon: icons.Shield, adminOnly: true },
];

interface SidebarProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    user: User;
    onLogout: () => void;
}

const NavItem: React.FC<{ item: NavItemType, isActive: boolean, isCollapsed: boolean, onClick: () => void }> = ({ item, isActive, isCollapsed, onClick }) => {
    return (
        <li className="mb-2">
            <a
                href="#"
                onClick={(e) => { e.preventDefault(); onClick(); }}
                className={`flex items-center p-2 rounded-lg transition-colors duration-200 ${isActive ? 'bg-gray-800 dark:bg-gray-200 text-white dark:text-black' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'}`}
                title={isCollapsed ? item.label : undefined}
            >
                <item.icon className="w-6 h-6 shrink-0" />
                {!isCollapsed && <span className="ml-3 font-medium">{item.label}</span>}
            </a>
        </li>
    );
};

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isOpen, setIsOpen, user, onLogout }) => {
    return (
        <aside className={`relative bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'}`}>
            <div className="flex items-center justify-between p-4 h-16 border-b border-gray-200 dark:border-gray-800">
                 <div className={`flex items-center transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
                    <icons.Building className="h-8 w-8 text-gray-800 dark:text-gray-200"/>
                    <h1 className={`ml-2 text-xl font-bold text-gray-800 dark:text-white`}>Regus</h1>
                 </div>
            </div>

            <nav className="flex-1 px-4 py-4">
                <ul>
                    {navItems.map(item => {
                        if (item.adminOnly && user.role !== 'admin') {
                            return null;
                        }
                        return (
                            <NavItem 
                                key={item.id} 
                                item={item} 
                                isActive={currentPage === item.id} 
                                isCollapsed={!isOpen}
                                onClick={() => setCurrentPage(item.id)}
                            />
                        )
                    })}
                </ul>
            </nav>
            
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="absolute -right-3 top-16 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-full p-1.5 text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
                {isOpen ? <icons.ChevronLeft size={16} /> : <icons.ChevronRight size={16} />}
            </button>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center mb-4">
                     <a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }} className={`flex items-center p-2 rounded-lg transition-colors duration-200 w-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800`} title={!isOpen ? "Logout" : undefined}>
                        <icons.LogOut className="w-6 h-6 shrink-0" />
                        {isOpen && <span className="ml-3 font-medium">Logout</span>}
                    </a>
                </div>
                <div className={`group relative flex items-center ${!isOpen && 'justify-center'}`}>
                    <img className="h-10 w-10 rounded-full object-cover" src={user.avatarUrl} alt={user.name} />
                    {!isOpen && 
                      <div className="absolute left-full ml-2 px-2 py-1 text-sm bg-gray-800 text-white rounded-md invisible opacity-20 -translate-x-3 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0">{user.name}</div>
                    }
                    {isOpen && (
                        <div className="ml-3">
                            <p className="text-sm font-semibold text-gray-800 dark:text-white">{user.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
};