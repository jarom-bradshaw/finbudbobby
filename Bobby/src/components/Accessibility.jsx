import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';

const Accessibility = (props) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const [settings, setSettings] = useState({
    highContrast: false,
    largeText: false,
    reducedMotion: false,
    focusVisible: true
  });
  const { user } = useAuth();

  useEffect(() => {
    // Load saved accessibility settings
    const savedSettings = localStorage.getItem('accessibilitySettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  useEffect(() => {
    // Save settings to localStorage
    localStorage.setItem('accessibilitySettings', JSON.stringify(settings));
    
    // Apply accessibility settings
    applyAccessibilitySettings();
  }, [settings]);

  const applyAccessibilitySettings = () => {
    const root = document.documentElement;
    const body = document.body;
    
    console.log('Applying accessibility settings:', settings);
    
    if (settings.highContrast) {
      root.classList.add('high-contrast');
      body.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
      body.classList.remove('high-contrast');
    }
    
    if (settings.largeText) {
      root.classList.add('large-text');
      body.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
      body.classList.remove('large-text');
    }
    
    if (settings.reducedMotion) {
      root.classList.add('reduced-motion');
      body.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
      body.classList.remove('reduced-motion');
    }
    
    if (settings.focusVisible) {
      root.classList.add('focus-visible');
      body.classList.add('focus-visible');
    } else {
      root.classList.remove('focus-visible');
      body.classList.remove('focus-visible');
    }
  };

  const handleSettingChange = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const resetSettings = () => {
    setSettings({
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      focusVisible: true
    });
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
          {/* Main Accessibility content here */}
          <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-2">
                  Visual Accessibility
                </h2>
                <p className="text-sm text-gray-600 mb-4">
                  Customize the visual appearance to improve readability and reduce eye strain.
                </p>
              </div>

              {/* High Contrast Mode */}
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-medium text-gray-900">High Contrast Mode</h3>
                    <p className="text-sm text-gray-600">
                      Increases contrast between text and background for better readability.
                    </p>
                    {settings.highContrast && (
                      <p className="text-xs text-green-600 mt-1">✓ Active</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleSettingChange('highContrast', !settings.highContrast)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                      settings.highContrast ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                    role="switch"
                    aria-checked={settings.highContrast}
                    aria-label="Toggle high contrast mode"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.highContrast ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Large Text */}
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-medium text-gray-900">Large Text</h3>
                    <p className="text-sm text-gray-600">
                      Increases font size throughout the application for better readability.
                    </p>
                    {settings.largeText && (
                      <p className="text-xs text-green-600 mt-1">✓ Active</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleSettingChange('largeText', !settings.largeText)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                      settings.largeText ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                    role="switch"
                    aria-checked={settings.largeText}
                    aria-label="Toggle large text mode"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.largeText ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Reduced Motion */}
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-medium text-gray-900">Reduced Motion</h3>
                    <p className="text-sm text-gray-600">
                      Reduces or eliminates animations and transitions for users with motion sensitivity.
                    </p>
                    {settings.reducedMotion && (
                      <p className="text-xs text-green-600 mt-1">✓ Active</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleSettingChange('reducedMotion', !settings.reducedMotion)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                      settings.reducedMotion ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                    role="switch"
                    aria-checked={settings.reducedMotion}
                    aria-label="Toggle reduced motion mode"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.reducedMotion ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Focus Visible */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-medium text-gray-900">Enhanced Focus Indicators</h3>
                    <p className="text-sm text-gray-600">
                      Makes focus indicators more visible for keyboard navigation users.
                    </p>
                    {settings.focusVisible && (
                      <p className="text-xs text-green-600 mt-1">✓ Active</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleSettingChange('focusVisible', !settings.focusVisible)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                      settings.focusVisible ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                    role="switch"
                    aria-checked={settings.focusVisible}
                    aria-label="Toggle enhanced focus indicators"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.focusVisible ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Keyboard Navigation Guide */}
              <div className="mb-8">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Keyboard Navigation</h2>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-3">
                    You can navigate this application using only your keyboard:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li><strong>Tab:</strong> Move between interactive elements</li>
                    <li><strong>Shift + Tab:</strong> Move backwards between elements</li>
                    <li><strong>Enter/Space:</strong> Activate buttons and links</li>
                    <li><strong>Arrow keys:</strong> Navigate within select elements</li>
                    <li><strong>Escape:</strong> Close modals and menus</li>
                  </ul>
                </div>
              </div>

              {/* Test Section */}
              <div className="mb-8">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Test Accessibility Features</h2>
                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                  <p className="text-sm text-gray-600">
                    Try these interactive elements to test the accessibility features:
                  </p>
                  
                  <div className="flex flex-wrap gap-4">
                    <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                      Test Button 1
                    </button>
                    <button className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2">
                      Test Button 2
                    </button>
                    <button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                      Test Button 3
                    </button>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <input 
                      type="text" 
                      placeholder="Test input field" 
                      className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <select className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                      <option>Option 1</option>
                      <option>Option 2</option>
                      <option>Option 3</option>
                    </select>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    <p><strong>Instructions:</strong></p>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      <li>Use Tab to navigate between these elements</li>
                      <li>Toggle "Enhanced Focus Indicators" to see the difference</li>
                      <li>Toggle "High Contrast" to see color changes</li>
                      <li>Toggle "Large Text" to see size changes</li>
                      <li>Toggle "Reduced Motion" to see animation changes</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Reset Button */}
              <div className="flex justify-end">
                <button
                  onClick={resetSettings}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Reset to Defaults
                </button>
              </div>
            </div>

            {/* Accessibility Information */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-base font-medium text-blue-900 mb-2">
                Accessibility Commitment
              </h3>
              <p className="text-sm text-blue-800">
                We are committed to making this application accessible to all users. 
                Our goal is to meet WCAG 2.1 AA standards. If you encounter any 
                accessibility issues, please contact our support team.
              </p>
            </div>
          </div>
        </main>
        <PageFooter />
      </div>
    </>
  );
};

export default Accessibility; 