import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="eco-app-shell flex flex-col min-h-screen">
      {/* Top Navigation */}
      <Navbar onToggleSidebar={toggleSidebar} />

      <div className="flex flex-1 relative">
        {/* Left Drawer / Navigation */}
        <Sidebar isOpen={sidebarOpen} />

        {/* Backdrop for mobile sidebar */}
        {sidebarOpen && (
          <div
            onClick={toggleSidebar}
            className="fixed inset-0 bg-slate-950/25 backdrop-blur-sm z-20 md:hidden"
          ></div>
        )}

        {/* Content Pane */}
        <main className="eco-main flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
