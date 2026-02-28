import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutGrid, FileText, BarChart2, Box, Users, Rocket, LogOut, Menu, X } from 'lucide-react';
import { getUser, removeToken } from '../services/api';
import './MainLayout.css';

const Sidebar = ({ isOpen, onClose }) => {
  const user = getUser();
  const role = user?.role?.toLowerCase() || 'cashier';

  const allItems = [
    { name: 'Dashboard', icon: <LayoutGrid size={20} />, path: '/dashboard', roles: ['admin', 'cashier'] },
    { name: 'Transaction', icon: <FileText size={20} />, path: '/transaction', roles: ['admin', 'cashier'] },
    { name: 'Report', icon: <BarChart2 size={20} />, path: '/report', roles: ['admin'] },
    { name: 'Inventory', icon: <Box size={20} />, path: '/inventory', roles: ['admin'] },
    { name: 'User Management', icon: <Users size={20} />, path: '/user-management', roles: ['admin'] },
  ];

  const navItems = allItems.filter(item => item.roles.includes(role));

  return (
    <>
      {/* Backdrop overlay for mobile/tablet */}
      <div
        className={`sidebar-overlay ${isOpen ? 'overlay-visible' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        {/* Close button — only visible on mobile/tablet */}
        <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">
          <X size={16} />
        </button>

        <div className="sidebar-brand">
          <div className="brand-logo">
            <Rocket size={18} />
          </div>
          <div className="brand-text">
            <h3>POS Antigravity</h3>
            <p>v1.0 Enterprise</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose} // close sidebar on nav on mobile
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

const Header = ({ onHamburgerClick }) => {
  const [open, setOpen] = useState(false);
  const popupRef = useRef(null);
  const navigate = useNavigate();
  const user = getUser();

  const userName = user?.user_name || 'User';
  const roleName = user?.role === 'admin' ? 'Administrator' : 'Cashier';
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=fce8d5&color=d68c45&bold=true`;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    removeToken();
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="header">
      {/* Hamburger — shown on tablet/mobile */}
      <button className="hamburger-btn" onClick={onHamburgerClick} aria-label="Open menu">
        <Menu size={22} />
      </button>

      <div className="header-spacer" />

      {/* User profile — always visible */}
      <div className="user-profile" ref={popupRef}>
        <div
          className="user-trigger"
          onClick={() => setOpen(prev => !prev)}
        >
          <div className="user-info">
            <span className="user-name">{userName}</span>
            <span className="user-role">{roleName}</span>
          </div>
          <div className={`user-avatar ${open ? 'avatar-active' : ''}`}>
            <img src={avatarUrl} alt="Avatar" />
          </div>
        </div>

        {open && (
          <div className="user-popup">
            <div className="popup-user-row">
              <div className="popup-avatar">
                <img src={avatarUrl} alt="Avatar" />
              </div>
              <div>
                <span className="popup-name">{userName}</span>
                <span className="popup-role">{roleName}</span>
              </div>
            </div>

            <div className="popup-divider" />

            <button className="popup-item popup-item-danger" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  return (
    <div className="main-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="content-wrapper">
        <Header onHamburgerClick={() => setSidebarOpen(prev => !prev)} />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;