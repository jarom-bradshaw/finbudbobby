const PageFooter = () => (
  <footer className="w-full bg-gray-100 border-t border-gray-200 py-4 px-4 text-center text-sm text-gray-600 mt-auto">
    <div className="flex flex-col sm:flex-row justify-between items-center max-w-7xl mx-auto">
      <div className="mb-2 sm:mb-0">&copy; {new Date().getFullYear()} FinBud Bobby. All rights reserved.</div>
      <div className="flex gap-4">
        <a href="#" className="hover:underline">Privacy</a>
        <a href="#" className="hover:underline">Terms</a>
        <a href="#" className="hover:underline">Contact</a>
      </div>
    </div>
  </footer>
);

export default PageFooter; 