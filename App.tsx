import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Contacts } from './pages/Contacts';
import { Deals } from './pages/Deals';
import { Tasks } from './pages/Tasks';
import { Reports } from './pages/Reports';
import { Admin } from './pages/Admin';
import { ThemeProvider } from './contexts/ThemeContext';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { AuthLayout } from './components/AuthLayout';
import { AI_Assistant } from './components/AI_Assistant';
import type { Page, User, AuthPage } from './types';
import * as api from './services/apiService';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authPage, setAuthPage] = useState<AuthPage>('login');

  const handleLogin = async (credentials: api.LoginCredentials): Promise<User> => {
    const loggedInUser = await api.login(credentials);
    setUser(loggedInUser);
    setCurrentPage('dashboard');
    return loggedInUser;
  };

  const handleLogout = () => {
    setUser(null);
    setAuthPage('login');
  };

  const renderPage = useCallback(() => {
    if (!user) return null; // Should not happen if this component is rendered
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'contacts':
        return <Contacts />;
      case 'deals':
        return <Deals />;
      case 'tasks':
        return <Tasks />;
      case 'reports':
        return <Reports />;
      case 'admin':
        return user.role === 'admin' ? <Admin /> : <Dashboard />; // Basic role check
      default:
        return <Dashboard />;
    }
  }, [currentPage, user]);

  const renderAuthPage = () => {
    switch(authPage) {
      case 'login':
        return <LoginPage onLogin={handleLogin} onNavigate={setAuthPage} />;
      case 'register':
        return <RegisterPage onNavigate={setAuthPage} />;
      case 'forgot-password':
        return <ForgotPasswordPage onNavigate={setAuthPage} />;
    }
  };

  return (
    <ThemeProvider>
      {user ? (
        <>
          <div className="flex h-screen bg-white dark:bg-black text-gray-800 dark:text-gray-200 font-sans">
            <Sidebar 
              currentPage={currentPage} 
              setCurrentPage={setCurrentPage}
              isOpen={isSidebarOpen}
              setIsOpen={setIsSidebarOpen}
              user={user}
              onLogout={handleLogout}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header sidebarOpen={isSidebarOpen} setSidebarOpen={setIsSidebarOpen} user={user} />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
                {renderPage()}
              </main>
            </div>
          </div>
          <AI_Assistant />
        </>
      ) : (
        <AuthLayout>
          {renderAuthPage()}
        </AuthLayout>
      )}
    </ThemeProvider>
  );
};

export default App;