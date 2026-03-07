import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutGrid, FileText, BarChart2, Box, Users, Rocket, LogOut, Menu, X, Sun, Moon, Shield, User, AlertTriangle, UserCircle } from 'lucide-react';
import { getUser, removeToken } from '../services/api';
import translations, { getLanguage, setLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './MainLayout.css';

const getInitials = (name) =>
  (name || '').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

/* ── Logout Confirm Modal ── */
const LogoutModal = ({ isOpen, onConfirm, onCancel, lang }) => {
  if (!isOpen) return null;
  const isID = lang === 'ID';
  return (
    <div className="logout-modal-overlay" onClick={onCancel}>
      <div className="logout-modal" onClick={e => e.stopPropagation()}>
        <div className="logout-modal-icon">
          <AlertTriangle size={28} color="#ef4444" />
        </div>
        <h3 className="logout-modal-title">
          {isID ? 'Konfirmasi Keluar' : 'Confirm Logout'}
        </h3>
        <p className="logout-modal-desc">
          {isID
            ? 'Apakah Anda yakin ingin keluar dari akun ini?'
            : 'Are you sure you want to log out of your account?'}
        </p>
        <div className="logout-modal-actions">
          <button className="logout-btn-cancel" onClick={onCancel}>
            {isID ? 'Batal' : 'Cancel'}
          </button>
          <button className="logout-btn-confirm" onClick={onConfirm}>
            {isID ? 'Keluar' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Language Switcher ── */
const LangSwitcher = () => {
  const [lang, setLang] = useState(getLanguage());

  const handleToggle = () => {
    const newLang = lang === 'EN' ? 'ID' : 'EN';
    setLang(newLang);
    setLanguage(newLang);
  };

  return (
    <div className="switcher-row">
      <span className="switcher-label">
        <span className="switcher-icon-flag">{lang === 'EN' ? '🇬🇧' : '🇮🇩'}</span>
        {lang === 'EN' ? 'Language' : 'Bahasa'}
      </span>
      <button
        className={`toggle-pill ${lang === 'ID' ? 'pill-right' : 'pill-left'}`}
        onClick={handleToggle}
        aria-label="Toggle language"
      >
        <span className="pill-knob" />
        <span className="pill-text-left">EN</span>
        <span className="pill-text-right">ID</span>
      </button>
    </div>
  );
};

/* ── Dark Mode Switcher ── */
const ThemeSwitcher = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t = translations[lang];

  return (
    <div className="switcher-row">
      <span className="switcher-label">
        {isDarkMode ? <Moon size={14} /> : <Sun size={14} />}
        {t.theme}
      </span>
      <button
        className={`toggle-pill ${isDarkMode ? 'pill-right' : 'pill-left'}`}
        onClick={toggleTheme}
        aria-label="Toggle dark mode"
      >
        <span className="pill-knob" />
        <Sun size={11} className="pill-icon-left" />
        <Moon size={11} className="pill-icon-right" />
      </button>
    </div>
  );
};

/* ── Sidebar ── */
const Sidebar = ({ isOpen, onClose }) => {
  const user = getUser();
  const role = user?.role?.toLowerCase() || 'cashier';
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t = translations[lang];

  const allItems = [
    { name: t.dashboard.dashboard,         icon: <LayoutGrid size={20} />, path: '/dashboard',       roles: ['admin', 'cashier'] },
    { name: t.transaction.transaction,     icon: <FileText size={20} />,   path: '/transaction',     roles: ['admin', 'cashier'] },
    { name: t.report.report,               icon: <BarChart2 size={20} />,  path: '/report',          roles: ['admin', 'cashier'] },
    { name: t.inventory.inventory,         icon: <Box size={20} />,        path: '/inventory',       roles: ['admin'] },
    { name: t.user_mgmt.user_management,   icon: <Users size={20} />,      path: '/user-management', roles: ['admin'] },
  ];

  const navItems = allItems.filter(item => item.roles.includes(role));

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'overlay-visible' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">
          <X size={16} />
        </button>

        <div className="sidebar-brand">
          <div className="brand-logo">
            <Rocket size={18} />
          </div>
          <div className="brand-text">
            <h3>POS Antigravity</h3>
            <p>{t.dashboard.v1_enterprise}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="switcher-divider" />
          <LangSwitcher />
          <ThemeSwitcher />
        </div>
      </aside>
    </>
  );
};

/* ── Header ── */
const Header = ({ onHamburgerClick }) => {
  const { isDarkMode } = useTheme();
  const [open, setOpen]                       = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [lang, setLangState]                  = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t        = translations[lang];
  const popupRef = useRef(null);
  const navigate = useNavigate();
  
  // FIX: Gunakan state untuk user agar header re-render saat profile diupdate
  const [user, setUserState] = useState(getUser());
  const userName = user?.user_name || 'User';

  useEffect(() => {
    const handleStorage = () => setUserState(getUser());
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const ROLE_STYLE = isDarkMode ? {
    admin:   { bg: 'rgba(239, 68, 68, 0.2)',  color: '#f87171', icon: <Shield size={11} /> },
    cashier: { bg: 'rgba(34, 197, 94, 0.2)',  color: '#4ade80', icon: <User size={11} /> },
  } : {
    admin:   { bg: '#fef2f2', color: '#b91c1c', icon: <Shield size={11} /> },
    cashier: { bg: '#f0fdf4', color: '#15803d', icon: <User size={11} /> },
  };

  const currentRole = user?.role?.toLowerCase() || 'cashier';
  const roleStyle   = ROLE_STYLE[currentRole] || ROLE_STYLE.cashier;
  const roleLabel   = currentRole === 'admin'
    ? (t.user_mgmt?.roles?.admin   || 'Administrator')
    : (t.user_mgmt?.roles?.cashier || 'Cashier');

  const AVATAR_COLORS = isDarkMode ? [
    { bg: 'rgba(59, 130, 246, 0.2)',  color: '#60a5fa' },
    { bg: 'rgba(16, 185, 129, 0.2)',  color: '#34d399' },
    { bg: 'rgba(236, 72, 153, 0.2)',  color: '#f472b6' },
    { bg: 'rgba(245, 158, 11, 0.2)',  color: '#fbbf24' },
    { bg: 'rgba(139, 92, 246, 0.2)',  color: '#a78bfa' },
    { bg: 'rgba(249, 115, 22, 0.2)',  color: '#fb923c' },
  ] : [
    { bg: '#dbeafe', color: '#1d4ed8' },
    { bg: '#dcfce7', color: '#15803d' },
    { bg: '#fce7f3', color: '#be185d' },
    { bg: '#fef3c7', color: '#b45309' },
    { bg: '#ede9fe', color: '#6d28d9' },
    { bg: '#ffedd5', color: '#c2410c' },
  ];

  const getAvatarColor = (name) => {
    let hash = 0;
    const s = name || '';
    for (let i = 0; i < s.length; i++) hash += s.charCodeAt(i);
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  };

  const avatarColor = getAvatarColor(userName);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleLogoutClick = () => {
    setOpen(false);
    setLogoutModalOpen(true);
  };

  const handleProfileClick = () => {
    setOpen(false);
    navigate('/profile');
  };

  const handleLogoutConfirm = () => {
    setLogoutModalOpen(false);
    removeToken();
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isID = lang === 'ID';

  return (
    <>
      <header className="header">
        <button className="hamburger-btn" onClick={onHamburgerClick} aria-label="Open menu">
          <Menu size={22} />
        </button>

        <div className="header-spacer" />

        <div className="user-profile" ref={popupRef}>
          <div className="user-trigger" onClick={() => setOpen(prev => !prev)}>
            <div className="user-info">
              <span className="user-name">{userName}</span>
              <span
                className="role-badge-header"
                style={{ background: roleStyle.bg, color: roleStyle.color }}
              >
                {roleStyle.icon}
                {roleLabel}
              </span>
            </div>
            <div className={`user-avatar ${open ? 'avatar-active' : ''}`}>
              <div
                className="user-avatar-initials avatar-mini"
                style={{ background: avatarColor.bg, color: avatarColor.color }}
              >
                {getInitials(userName)}
              </div>
            </div>
          </div>

          {open && (
            <div className="user-popup">
              <div className="popup-user-row">
                <div className="popup-avatar">
                  <div
                    className="user-avatar-initials"
                    style={{ background: avatarColor.bg, color: avatarColor.color }}
                  >
                    {getInitials(userName)}
                  </div>
                </div>
                <div>
                  <span className="popup-name">{userName}</span>
                  <span
                    className="role-badge-header popup-badge-adjust"
                    style={{ background: roleStyle.bg, color: roleStyle.color }}
                  >
                    {roleStyle.icon}
                    {roleLabel}
                  </span>
                </div>
              </div>

              <div className="popup-divider" />

              {/* ── Profile (BARU) ── */}
              <button className="popup-item" onClick={handleProfileClick}>
                <UserCircle size={15} />
                {isID ? 'Profil Saya' : 'My Profile'}
              </button>

              <div className="popup-divider" />

              {/* ── Logout ── */}
              <button className="popup-item popup-item-danger" onClick={handleLogoutClick}>
                <LogOut size={15} />
                {t.logout}
              </button>
            </div>
          )}
        </div>
      </header>

      <LogoutModal
        isOpen={logoutModalOpen}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutModalOpen(false)}
        lang={lang}
      />
    </>
  );
};

/* ── Main Layout ── */
const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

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