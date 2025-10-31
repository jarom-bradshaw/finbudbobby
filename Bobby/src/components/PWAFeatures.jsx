import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';

const PWAFeatures = (props) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pwaStatus, setPwaStatus] = useState({
    isInstalled: false,
    isOnline: navigator.onLine,
    canInstall: false,
    hasServiceWorker: false
  });
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    // Check if app is installed
    const checkInstallation = () => {
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setPwaStatus(prev => ({ ...prev, isInstalled: true }));
      }
    };

    // Check online status
    const handleOnline = () => setPwaStatus(prev => ({ ...prev, isOnline: true }));
    const handleOffline = () => setPwaStatus(prev => ({ ...prev, isOnline: false }));

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setPwaStatus(prev => ({ ...prev, canInstall: true }));
    };

    // Check service worker
    const checkServiceWorker = async () => {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        setPwaStatus(prev => ({ ...prev, hasServiceWorker: !!registration }));
      }
    };

    checkInstallation();
    checkServiceWorker();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setPwaStatus(prev => ({ ...prev, isInstalled: true, canInstall: false }));
      }
      setDeferredPrompt(null);
    }
  };

  const registerServiceWorker = async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);
        setPwaStatus(prev => ({ ...prev, hasServiceWorker: true }));
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  };

  return (
    <>
      <DesktopSidebar />
      <MobileSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="lg:pl-64 flex flex-col flex-1 min-h-screen">
        <PageHeader />
        {/* Hamburger button for mobile */}
        <div className="sticky top-0 z-10 lg:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-100">
          <button
            type="button"
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            onClick={() => setIsSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
        {/* Main content */}
        <main className="flex-1">
          {/* Main PWAFeatures content here */}
          <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
            {/* Status Overview */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">PWA Status</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${pwaStatus.isInstalled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm text-gray-700">
                    {pwaStatus.isInstalled ? 'Installed as App' : 'Not Installed'}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${pwaStatus.isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-sm text-gray-700">
                    {pwaStatus.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${pwaStatus.canInstall ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm text-gray-700">
                    {pwaStatus.canInstall ? 'Can Install' : 'Cannot Install'}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${pwaStatus.hasServiceWorker ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm text-gray-700">
                    {pwaStatus.hasServiceWorker ? 'Service Worker Active' : 'No Service Worker'}
                  </span>
                </div>
              </div>
            </div>

            {/* Install App */}
            {pwaStatus.canInstall && !pwaStatus.isInstalled && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-blue-900">Install App</h3>
                    <p className="text-sm text-blue-800 mt-1">
                      Install this app on your device for a better experience with offline functionality.
                    </p>
                  </div>
                  <button
                    onClick={handleInstall}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Install App
                  </button>
                </div>
              </div>
            )}

            {/* Offline Mode */}
            {!pwaStatus.isOnline && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <span className="text-yellow-600 text-lg">⚠️</span>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-yellow-900">Offline Mode</h3>
                    <p className="text-sm text-yellow-800 mt-1">
                      You're currently offline. Some features may be limited, but you can still view cached data.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* PWA Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Offline Functionality */}
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-green-600 text-lg">📱</span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Offline Functionality</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Access your financial data even when you're offline. View cached transactions, 
                  accounts, and budgets without an internet connection.
                </p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• View cached dashboard data</li>
                  <li>• Access recent transactions</li>
                  <li>• Check account balances</li>
                  <li>• Review budget information</li>
                </ul>
              </div>

              {/* App-like Experience */}
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 text-lg">🚀</span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">App-like Experience</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Enjoy a native app experience with fast loading times, smooth animations, 
                  and full-screen mode when installed.
                </p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Fast loading and navigation</li>
                  <li>• Smooth animations</li>
                  <li>• Full-screen mode</li>
                  <li>• Home screen icon</li>
                </ul>
              </div>

              {/* Push Notifications */}
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-purple-600 text-lg">🔔</span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Push Notifications</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Stay updated with important financial alerts and notifications 
                  even when the app is not open.
                </p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Budget alerts</li>
                  <li>• Bill reminders</li>
                  <li>• Goal milestones</li>
                  <li>• Security notifications</li>
                </ul>
              </div>

              {/* Background Sync */}
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-orange-600 text-lg">🔄</span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Background Sync</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Automatically sync your data in the background to ensure 
                  your information is always up to date.
                </p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Automatic data sync</li>
                  <li>• Transaction updates</li>
                  <li>• Account balance refresh</li>
                  <li>• Offline queue processing</li>
                </ul>
              </div>
            </div>

            {/* Service Worker Management */}
            <div className="mt-6 bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Service Worker Management</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    Service workers enable offline functionality and background sync. 
                    {pwaStatus.hasServiceWorker 
                      ? ' Your service worker is active and working.' 
                      : ' No service worker is currently registered.'
                    }
                  </p>
                </div>
                {!pwaStatus.hasServiceWorker && (
                  <button
                    onClick={registerServiceWorker}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  >
                    Register Service Worker
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
        <PageFooter />
      </div>
    </>
  );
};

export default PWAFeatures; 