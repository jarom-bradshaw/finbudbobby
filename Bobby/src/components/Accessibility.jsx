import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import PageHeader from './PageHeader';

const Accessibility = () => {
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
    
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    if (settings.largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }
    
    if (settings.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
    
    if (settings.focusVisible) {
      root.classList.add('focus-visible');
    } else {
      root.classList.remove('focus-visible');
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
    <div className="min-h-screen bg-gray-50">
      <PageHeader title="Accessibility Settings" />

      {/* Main Content */}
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
    </div>
  );
};

export default Accessibility; 