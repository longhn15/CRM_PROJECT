import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Gift,
  Store,
  Users2,
  BarChart3,
  Settings,
  ChevronDown,
  ShieldPlusIcon,
} from 'lucide-react';
import { useAppStore } from '../../stores/appStore';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', path: '/customers', icon: Users },
  { id: 'products', label: 'Products', path: '/products', icon: Package },
  { id: 'orders', label: 'Orders', path: '/orders', icon: ShoppingCart },
  { id: 'promotions', label: 'Promotions', path: '/promotions', icon: Gift },
  { id: 'stores', label: 'Stores', path: '/stores', icon: Store },
  { id: 'staff', label: 'Staff', path: '/staff', icon: Users2 },
  { id: 'analytics', label: 'Analytics', path: '/analytics', icon: BarChart3 },
  {
    id: 'roles',
    label: 'System Permissions',
    icon: ShieldPlusIcon,
    children: [
      // { id: 'create-role', label: 'Create Role', path: '/iam/roles/create' },
      { id: 'role-management', label: 'Role Management', path: '/iam/roles' },
      { id: 'module-management', label: 'Module Management', path: '/iam/modules' },
      { id: 'resource-management', label: 'Resource Management', path: '/iam/resources' },
      { id: 'action-management', label: 'Action Management', path: '/iam/actions' },
      { id: 'permission-management', label: 'Permission Management', path: '/iam/permissions' },
      { id: 'user-overrides', label: 'User Overrides', path: '/iam/users/:userId/overrides' },
    ],
  },
  { id: 'settings', label: 'Settings', path: '/settings', icon: Settings },
];

const Sidebar: React.FC = () => {
  const { sidebarCollapsed } = useAppStore();
  const location = useLocation();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const isActive = (path: string) => location.pathname === path;

  const isSubmenuActive = (children: any[]) => children.some(child => location.pathname === child.path);

  return (
    <aside
      className={`fixed left-0 top-16 h-[calc(100vh-64px)] bg-white border-r border-gray-200 overflow-y-auto transition-all duration-300 z-30 ${sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
    >
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = item.children ? isSubmenuActive(item.children) : isActive(item.path);
          const isOpen = openSubmenu === item.id;

          if (item.children) {
            return (
              <div key={item.id}>
                <button
                  onClick={() => setOpenSubmenu(isOpen ? null : item.id)}
                  className={`flex items-center justify-between w-full px-4 py-3 rounded-lg transition-colors ${active
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  title={sidebarCollapsed ? item.label : ''}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!sidebarCollapsed && <span className="text-sm font-medium">{item.label}</span>}
                  </div>
                  {!sidebarCollapsed && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  )}
                </button>
                {isOpen && !sidebarCollapsed && (
                  <div className="ml-8 mt-2 space-y-1">
                    {item.children.map((child) => {
                      const childActive = isActive(child.path);
                      return (
                        <Link
                          key={child.id}
                          to={child.path}
                          className={`block px-4 py-2 text-sm rounded-lg transition-colors ${childActive
                              ? 'bg-blue-50 text-blue-600'
                              : 'text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <div key={item.id}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${active
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50'
                  }`}
                title={sidebarCollapsed ? item.label : ''}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!sidebarCollapsed && <span className="text-sm font-medium">{item.label}</span>}
              </Link>
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
