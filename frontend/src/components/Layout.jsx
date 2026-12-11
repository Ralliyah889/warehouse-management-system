import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Boxes,
  BarChart3,
  Settings,
  LogOut,
  Warehouse,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, testId: 'nav-dashboard', end: true },
  { to: '/products', label: 'Products / Inventory', icon: Package, testId: 'nav-products', end: true },
  { to: '/products/add', label: 'Add Product', icon: PlusCircle, testId: 'nav-add-product', end: true },
  { to: '/stock', label: 'Stock Management', icon: Boxes, testId: 'nav-stock', end: true },
  { to: '/reports', label: 'Reports', icon: BarChart3, testId: 'nav-reports', end: true },
  { to: '/settings', label: 'Settings', icon: Settings, testId: 'nav-settings', end: true },
];

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/products': 'Products / Inventory',
  '/products/add': 'Add Product',
  '/stock': 'Stock Management',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const currentPageLabel =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/products/edit') ? 'Edit Product' : 'Warehouse');

  const handleLogout = () => {
    logout();
    showToast('Signed out of ApexWMS', 'success');
    navigate('/login');
  };

  const handleQuickJump = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) return;
    navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    setQuickQuery('');
  };

  const initials = (user?.name || 'Admin')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Warehouse size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="brand-title">ApexWMS</div>
            <div className="brand-subtitle">Inventory Operations · INR</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ background: 'transparent', border: 'none', color: '#94a3b8' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Sidebar Navigation">
          <div className="sidebar-section-label">Warehouse Menu</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, testId, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              data-testid={testId}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name" data-testid="sidebar-user-name">
                {user?.name || 'Warehouse Admin'}
              </div>
              <div className="user-role">{user?.role || 'admin'}</div>
            </div>
          </div>

          <button
            type="button"
            id="logout-btn"
            data-testid="nav-logout"
            className="nav-item logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <div className="topbar-breadcrumb">
              <span>ApexWMS</span>
              <span>/</span>
              <strong>{currentPageLabel}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <form className="topbar-search" onSubmit={handleQuickJump}>
              <Search
                size={14}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                placeholder="Quick jump SKU or product..."
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                aria-label="Quick search product"
              />
            </form>
            <span className="env-badge">
              <span className="env-dot" />
              WH-NORTH-01 · ₹ INR
            </span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
