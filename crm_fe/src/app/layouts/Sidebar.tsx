import React, { useState, useEffect, useRef } from 'react';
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
  X,
  Truck,
  Warehouse,
} from 'lucide-react';
import { useAppStore } from '../../stores/appStore';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', path: '/customers', icon: Users },
  {
    id: 'catalog',
    label: 'Catalog',
    icon: Package,
    children: [
      { id: 'category-management', label: 'Category Management', path: '/categories' },
      { id: 'unit-management', label: 'Unit Management', path: '/units' },
      { id: 'brand-management', label: 'Brand Management', path: '/brands' },
      { id: 'attribute-management', label: 'Attribute Management', path: '/attributes' },
      { id: 'product-management', label: 'Product Management', path: '/products' },
    ],
  },
  { id: 'orders', label: 'Orders', path: '/orders', icon: ShoppingCart },
  { id: 'promotions', label: 'Promotions', path: '/promotions', icon: Gift },
  {
    id: 'stores',
    label: 'Stores',
    icon: Store,
    children: [
      { id: 'store-management', label: 'Store Management', path: '/stores' },
    ],
  },
  {
    id: 'procurement',
    label: 'Procurement',
    icon: Truck,
    children: [
      { id: 'supplier-management', label: 'Supplier Management', path: '/procurement/suppliers' },
      { id: 'purchase-order-management', label: 'Purchase Orders', path: '/procurement/purchase-orders' },
    ],
  },
  {
    id: 'warehouse',
    label: 'Warehouse (WMS)',
    icon: Warehouse,
    children: [
      { id: 'goods-receipt-management', label: 'Goods Receipts', path: '/warehouse/goods-receipts' },
      { id: 'inventory-management', label: 'Inventory Stocks', path: '/warehouse/inventories' },
    ],
  },
  { id: 'staff', label: 'Staff Management', path: '/staffs', icon: Users2 },
  { id: 'user-management', label: 'User Management', path: '/users', icon: Users2 },
  { id: 'analytics', label: 'Analytics', path: '/analytics', icon: BarChart3 },
  {
    id: 'roles',
    label: 'System Permissions',
    icon: ShieldPlusIcon,
    children: [
      { id: 'role-management', label: 'Role Management', path: '/iam/roles' },
      { id: 'module-management', label: 'Module Management', path: '/iam/modules' },
      { id: 'resource-management', label: 'Resource Management', path: '/iam/resources' },
      { id: 'action-management', label: 'Action Management', path: '/iam/actions' },
      { id: 'permission-management', label: 'Permission Management', path: '/iam/permissions' },
    ],
  },
  { id: 'settings', label: 'Settings', path: '/settings', icon: Settings },
];

const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useAppStore();
  const location = useLocation();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const sidebarRef = useRef<HTMLElement>(null);

  const isActive = (path: string) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const isSubmenuActive = (children: any[]) => children.some(child => isActive(child.path));

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarCollapsed(false);
      }
    };

    // Run once on mount
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setSidebarCollapsed]);

  // Keep submenu open if its child route is active
  useEffect(() => {
    if (sidebarCollapsed) {
      setOpenSubmenu(null);
      return;
    }
    const activeParent = menuItems.find(
      (item) => item.children && isSubmenuActive(item.children)
    );
    if (activeParent) {
      setOpenSubmenu(activeParent.id);
    } else {
      setOpenSubmenu(null);
    }
  }, [location.pathname, sidebarCollapsed]);

  // Close floating submenu when clicking outside (only when collapsed)
  useEffect(() => {
    if (!sidebarCollapsed || !openSubmenu) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setOpenSubmenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openSubmenu, sidebarCollapsed]);

  return (
    <aside
      ref={sidebarRef}
      className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-40 scrollbar-hide ${sidebarCollapsed ? 'w-20 overflow-y-visible' : 'w-64 overflow-y-auto'
        }`}
    >
      {/* Brand Header */}
      <div className={`h-16 flex items-center border-b border-gray-100 ${sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-5'}`}>
        {!sidebarCollapsed && (
          <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent truncate">
            CRM Retail
          </span>
        )}
        {sidebarCollapsed ? (
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">C</span>
          </div>
        ) : (
          <button
            onClick={toggleSidebar}
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            title="Thu nhỏ"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = item.children ? isSubmenuActive(item.children) : isActive(item.path);
          const isOpen = openSubmenu === item.id;

          if (item.children) {
            return (
              <div key={item.id} className="relative group">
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

                {/* Floating submenu for collapsed sidebar */}
                {isOpen && sidebarCollapsed && (
                  <div className="absolute left-full bottom-0 ml-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl py-2 z-50 max-h-[calc(100vh-100px)] overflow-y-auto">
                    <div className="px-4 py-2 mb-1 border-b border-gray-50">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.label}</span>
                    </div>
                    {item.children.map((child) => {
                      const childActive = isActive(child.path);
                      return (
                        <Link
                          key={child.id}
                          to={child.path}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenSubmenu(null);
                          }}
                          className={`block px-4 py-3 text-sm transition-colors ${childActive
                            ? 'bg-blue-50 text-blue-600 font-medium'
                            : 'text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                )}

                {/* Inline submenu for expanded sidebar */}
                {isOpen && !sidebarCollapsed && (
                  <div className="ml-8 mt-2 space-y-1">
                    {item.children.map((child) => {
                      const childActive = isActive(child.path);
                      return (
                        <Link
                          key={child.id}
                          to={child.path}
                          className={`block px-4 py-3 text-sm rounded-lg transition-colors ${childActive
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
                onClick={() => {
                  if (sidebarCollapsed) {
                    setOpenSubmenu(null);
                  }
                }}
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


