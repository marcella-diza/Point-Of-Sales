import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, FileText, BarChart2, Box, Users, Coins } from 'lucide-react';
import './MainLayout.css';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', icon: <LayoutGrid size={20} />, path: '/dashboard' },
    { name: 'Transaction', icon: <FileText size={20} />, path: '/transaction' },
    { name: 'Report', icon: <BarChart2 size={20} />, path: '/report' },
    { name: 'Inventory', icon: <Box size={20} />, path: '/inventory' },
    { name: 'Management User', icon: <Users size={20} />, path: '/management' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <Coins size={18} />
        </div>
        <div className="brand-text">
          <h3>Cashier Excel</h3>
          <p>v3.0 Enterprise</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, index) => (
          <NavLink 
            key={index}
            to={item.path} 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

const Header = () => {
  return (
    <header className="header">
      <div className="user-profile">
        <div className="user-info">
          <span className="user-name">Alexander Wright</span>
          <span className="user-role">Administrator</span>
        </div>
        <div className="user-avatar">
          <img src="https://ui-avatars.com/api/?name=Alexander+Wright&background=fce8d5&color=d68c45" alt="Avatar" />
        </div>
      </div>
    </header>
  );
};

const MainLayout = ({ children }) => {
  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-wrapper">
        <Header />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
