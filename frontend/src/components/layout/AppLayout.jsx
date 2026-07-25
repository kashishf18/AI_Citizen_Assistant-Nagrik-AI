import { useState } from "react";
import Sidebar from "../navigation/Sidebar";
import Navbar from "../navigation/Navbar";

export default function AppLayout({ children }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const handleSidebarClose = () => setSidebarOpen(false);
  const handleSidebarToggle = () => setSidebarOpen(prev => !prev);

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-gray-950 overflow-hidden text-gray-900 dark:text-gray-100">
      <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      
      <div className="flex-1 flex flex-col min-w-0 h-full">
        <Navbar onMenuClick={handleSidebarToggle} isMenuOpen={isSidebarOpen} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 relative">
          <div className="w-full h-full relative">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
