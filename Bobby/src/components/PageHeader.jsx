import { useAuth } from '../context/AuthContext';
import { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const getPageTitle = (pathname) => {
  // Map routes to titles
  const map = {
    '/dashboard': 'Dashboard',
    '/chat': 'AI Chat',
    '/budget': 'Budget Management',
    '/goals': 'Goal Tracking',
    '/analytics': 'Analytics',
    '/accessibility': 'Accessibility',
    '/pwa': 'PWA Features',
    '/investments': 'Investments',
    '/debts': 'Debt Management',
    '/schema-validation': 'Schema Validation Test',
    '/api-test': 'API Test',
    '/full-api-test-suite': 'Full API Test Suite',
    '/profile': 'Profile Management',
    '/notifications': 'Notifications',
  };
  return map[pathname] || (pathname[0] === '/' ? pathname.slice(1).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : pathname);
};

const PageHeader = ({ title }) => {
  const { user, logout } = useAuth();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileButtonRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const pageTitle = title || getPageTitle(location.pathname);

  return (
    <header className="sticky top-0 z-20 flex justify-between items-center bg-white px-4 py-2 border-b border-gray-100">
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={() => window.history.back()}
          className="h-8 w-8 flex items-center justify-center rounded-full text-gray-500 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Go back"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-base sm:text-lg font-semibold text-black truncate">{pageTitle}</span>
      </div>
      <div className="flex items-center space-x-3">
        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => navigate('/notifications')}
            className="h-8 w-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="View notifications"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.19 4H19.8a2 2 0 012 2v10a2 2 0 01-2 2H4.19a2 2 0 01-2-2V6a2 2 0 012-2z" />
            </svg>
            {/* Notification badge - you can make this dynamic based on unread count */}
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </button>
        </div>
        
        {/* Profile Button */}
        <div className="relative">
          <button
            ref={profileButtonRef}
            onClick={() => setProfileMenuOpen((open) => !open)}
            className="h-8 w-8 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold focus:outline-none"
            aria-haspopup="true"
            aria-expanded={profileMenuOpen}
            aria-label="Open profile menu"
          >
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </button>
        {profileMenuOpen && (
          <div
            className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded shadow z-30"
            role="menu"
            aria-label="Profile menu"
          >
            <button
              onClick={() => {
                setProfileMenuOpen(false);
                navigate('/profile');
              }}
              className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 focus:outline-none"
              role="menuitem"
            >
              Profile
            </button>
            <button
              onClick={logout}
              className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-50 focus:outline-none"
              role="menuitem"
            >
              Sign Out
            </button>
          </div>
        )}
        </div>
      </div>
    </header>
  );
};

export default PageHeader; 