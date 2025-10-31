import { Link, useLocation } from 'react-router-dom';

const DesktopSidebar = () => {
  const location = useLocation();
  return (
    <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-gray-200 z-50">
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-xl font-semibold text-gray-900">FinBud Bobby</h1>
          </div>
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {/* Main features */}
            <Link to="/dashboard" className={`${location.pathname === '/dashboard' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Dashboard</Link>
            <Link to="/chat" className={`${location.pathname === '/chat' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>AI Chat</Link>
            <Link to="/budget" className={`${location.pathname === '/budget' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Budget Management</Link>
            <Link to="/goals" className={`${location.pathname === '/goals' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Goal Tracking</Link>
            <Link to="/analytics" className={`${location.pathname === '/analytics' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Analytics</Link>
            <Link to="/investments" className={`${location.pathname === '/investments' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Investments</Link>
            <Link to="/debts" className={`${location.pathname === '/debts' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Debt Management</Link>
            <hr className="my-3 border-gray-200" />
            {/* Utility/secondary features */}
            <Link to="/accessibility" className={`${location.pathname === '/accessibility' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Accessibility</Link>
            <Link to="/pwa" className={`${location.pathname === '/pwa' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>PWA Features</Link>
            <hr className="my-3 border-gray-200" />
            {/* Development tools */}
            <Link to="/schema-validation" className={`${location.pathname === '/schema-validation' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Schema Validation Test</Link>
            <Link to="/api-test" className={`${location.pathname === '/api-test' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>API Test</Link>
            <Link to="/full-api-test-suite" className={`${location.pathname === '/full-api-test-suite' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>Full API Test Suite</Link>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default DesktopSidebar; 