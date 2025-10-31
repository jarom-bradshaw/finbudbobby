import { Link, useLocation } from 'react-router-dom';

const MobileSidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  if (!isOpen) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black opacity-50 z-40" onClick={onClose} />
      <div className="fixed inset-y-0 left-0 w-64 flex flex-col bg-white shadow-md z-50 lg:hidden">
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
          <h1 className="text-xl font-semibold text-gray-900">FinBud Bobby</h1>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-900 focus:outline-none">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="mt-5 px-2 space-y-1 flex-1">
          {/* Main features */}
          <Link to="/dashboard" className={`${location.pathname === '/dashboard' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Dashboard</Link>
          <Link to="/chat" className={`${location.pathname === '/chat' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>AI Chat</Link>
          <Link to="/budget" className={`${location.pathname === '/budget' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Budget Management</Link>
          <Link to="/goals" className={`${location.pathname === '/goals' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Goal Tracking</Link>
          <Link to="/analytics" className={`${location.pathname === '/analytics' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Analytics</Link>
          <Link to="/investments" className={`${location.pathname === '/investments' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Investments</Link>
          <Link to="/debts" className={`${location.pathname === '/debts' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Debt Management</Link>
          <hr className="my-3 border-gray-200" />
          {/* Utility/secondary features */}
          <Link to="/accessibility" className={`${location.pathname === '/accessibility' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Accessibility</Link>
          <Link to="/pwa" className={`${location.pathname === '/pwa' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>PWA Features</Link>
          <hr className="my-3 border-gray-200" />
          {/* Development tools (optional for mobile) */}
          <Link to="/schema-validation" className={`${location.pathname === '/schema-validation' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Schema Validation Test</Link>
          <Link to="/api-test" className={`${location.pathname === '/api-test' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>API Test</Link>
          <Link to="/full-api-test-suite" className={`${location.pathname === '/full-api-test-suite' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} block px-2 py-2 text-base font-medium rounded-md`} onClick={onClose}>Full API Test Suite</Link>
        </nav>
      </div>
    </>
  );
};

export default MobileSidebar; 