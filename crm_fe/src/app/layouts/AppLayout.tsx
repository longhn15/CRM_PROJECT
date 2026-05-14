import React from 'react';
import { useAppStore } from '../../stores/appStore';
import Topbar from './Topbar';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { sidebarCollapsed } = useAppStore();

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Topbar - sticky with ml handled internally */}
      <Topbar />

      {/* Sidebar - fixed, renders on top */}
      <Sidebar />

      {/* Content - offset for sidebar and topbar */}
      <main
        className={`transition-all duration-300 min-h-[calc(100vh-64px)] ${sidebarCollapsed ? 'ml-20' : 'ml-64'
          }`}
      >
        <div className="bg-gray-50 min-h-full p-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
