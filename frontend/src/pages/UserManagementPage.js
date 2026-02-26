import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { Search, Plus, ChevronDown, ChevronLeft, ChevronRight, Edit2, Trash2, X, Upload, Shield, User, Loader2, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { getUsers, createUser, updateUser, deleteUser } from '../services/api';
import Swal from 'sweetalert2';
import './UserManagementPage.css';

const rowsPerPage = 5;
const roles = ['Admin', 'Cashier'];

const getInitials = (name) =>
  name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

const AVATAR_COLORS = [
  { bg: '#dbeafe', color: '#1d4ed8' },
  { bg: '#dcfce7', color: '#15803d' },
  { bg: '#fce7f3', color: '#be185d' },
  { bg: '#fef3c7', color: '#b45309' },
  { bg: '#ede9fe', color: '#6d28d9' },
  { bg: '#ffedd5', color: '#c2410c' },
];
const getAvatarColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

/* ── User Modal ── */
const UserModal = ({ isOpen, onClose, onSave, user }) => {
  const [formData, setFormData] = useState(
    user
      ? { ...user }
      : { username: '', email: '', role: 'Cashier', createdAt: '-' }
  );
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="modal-content"
      >
        <div className="modal-header">
          <h3>{user ? 'Edit User' : 'Add New User'}</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body">
          <form className="modal-form">

            {/* Username */}
            <div className="input-group">
              <label>Username</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={e => setFormData({ ...formData, username: e.target.value })}
                  placeholder="username"
                  disabled={!!user}
                  className={user ? 'disabled-input' : ''}
                />
              </div>
            </div>

            {/* Email */}
            <div className="input-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@gmail.com"
                  disabled={!!user}
                  className={user ? 'disabled-input' : ''}
                />
              </div>
            </div>

            {/* Role */}
            <div className="input-group">
              <label>Role</label>
              <div className="input-with-icon">
                <Shield size={18} className="input-icon" />
                <select
                  value={formData.role}
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                >
                  {roles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>

          </form>
        </div>

        <div className="modal-footer">
          <button 
            className="btn-add btn-full" 
            onClick={() => onSave(formData)}
            disabled={!formData.username || !formData.email}
          >
            {user ? 'Update User' : 'Add User'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Page ── */
const UserManagementPage = () => {
  const [users, setUsers]                       = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [actionLoading, setActionLoading]       = useState(false);
  const [error, setError]                       = useState(null);
  const [isModalOpen, setIsModalOpen]           = useState(false);
  const [editingUser, setEditingUser]           = useState(null);
  const [selectedRole, setSelectedRole]         = useState('All');
  const [searchTerm, setSearchTerm]             = useState('');
  const [currentPage, setCurrentPage]           = useState(1);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      // Map user_name to username for frontend consistency
      const mappedData = data.map(u => ({
        ...u,
        username: u.user_name,
        // Map lowercase role if needed, but we keep it title-case for UI
        role: u.role.charAt(0).toUpperCase() + u.role.slice(1)
      }));
      setUsers(mappedData);
      setError(null);
    } catch (err) {
      setError('Failed to load users. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = users.filter(u =>
    (selectedRole === 'All' || u.role === selectedRole) &&
    ((u.username?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
     (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const startIdx   = (currentPage - 1) * rowsPerPage;
  const pageRows   = filtered.slice(startIdx, startIdx + rowsPerPage);

  const goTo = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const toTitleCase = (str) => {
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const handleSearch         = (val) => { setSearchTerm(val); setCurrentPage(1); };
  const handleRoleChange     = (val) => { setSelectedRole(val); setCurrentPage(1); };
  const handleAdd            = () => { setEditingUser(null); setIsModalOpen(true); };
  const handleEdit           = (user) => { setEditingUser(user); setIsModalOpen(true); };

  const handleSave = async (data) => {
    try {
      setActionLoading(true);
      const payload = {
        user_name: data.username,
        email: data.email,
        role: data.role.toLowerCase(), // Backend expects lowercase
        // If password is removed from UI, we provide a default one for backend validation
        password: data.password || 'User123!' 
      };

      if (editingUser) {
        await updateUser(editingUser.id, payload);
      } else {
        await createUser(payload);
      }
      
      
      await fetchUsers();
      setIsModalOpen(false);

      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: `User has been ${editingUser ? 'updated' : 'created'} successfully.`,
        showConfirmButton: false,
        timer: 1500,
        background: '#fff',
        iconColor: '#22c55e',
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: err.message || 'Failed to save user',
        confirmButtonColor: '#007bff'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This user will be permanently removed!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete user!'
    });

    if (result.isConfirmed) {
      try {
        setActionLoading(true);
        await deleteUser(id);
        await fetchUsers();
        
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'User has been removed successfully.',
          showConfirmButton: false,
          timer: 1500
        });
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: err.message || 'Failed to delete user',
          confirmButtonColor: '#007bff'
        });
      } finally {
        setActionLoading(false);
      }
    }
  };

  const ROLE_STYLE = {
    Admin:   { bg: '#fef2f2', color: '#b91c1c', icon: <Shield size={11} /> },
    Cashier: { bg: '#f0fdf4', color: '#15803d', icon: <User size={11} /> },
  };

  return (
    <MainLayout>
      <div className="usermgmt-container">

        {/* Header */}
        <div className="usermgmt-header">
          <div className="usermgmt-title">
            <h2>User Management</h2>
            <span className="badge-usermgmt">USER CONTROL</span>
          </div>
        </div>

        {/* Controls */}
        <div className="usermgmt-controls">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <div className="select-box-native">
            <select value={selectedRole} onChange={(e) => handleRoleChange(e.target.value)}>
              <option value="All">All Roles</option>
              {roles.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>

          <button className="btn-add" onClick={handleAdd}>
            <Plus size={18} /> Add New User
          </button>
        </div>

        {/* Table/Content container */}
        <div className="card usermgmt-table-card">
          {loading ? (
            <div className="table-loading-state">
              <Loader2 className="spinner" size={40} />
              <p>Loading users...</p>
            </div>
          ) : error ? (
            <div className="table-error-state">
              <p>{error}</p>
              <button className="btn-retry" onClick={fetchUsers}>Retry</button>
            </div>
          ) : (
            <>
              <table className="usermgmt-table">
                <thead>
                  <tr>
                    <th className="col-no">No</th>
                    <th className="col-user">Username</th>
                    <th className="col-email">Email</th>
                    <th className="col-role">Role</th>
                    <th className="col-login">Created At</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="td-empty">No users found.</td>
                    </tr>
                  ) : (
                    pageRows.map((user, index) => {
                      const avatarColor = getAvatarColor(user.username || 'U');
                      const roleStyle = ROLE_STYLE[user.role] || ROLE_STYLE.Cashier;

                      return (
                        <tr key={user.id}>
                          <td className="col-no td-muted">{startIdx + index + 1}</td>

                          <td className="col-user">
                            <div className="user-cell">
                              <div
                                className="user-avatar-initials"
                                style={{ background: avatarColor.bg, color: avatarColor.color }}
                              >
                                {getInitials(user.username || 'U')}
                              </div>
                              <span className="user-name-txt">{user.username}</span>
                            </div>
                          </td>

                          <td className="col-email">
                            <span className="email-txt">{user.email}</span>
                          </td>

                          <td className="col-role">
                            <span className="role-badge" style={{ background: roleStyle.bg, color: roleStyle.color }}>
                              {roleStyle.icon}
                              {user.role}
                            </span>
                          </td>

                          <td className="col-login">
                            <span className="login-date">
                              {(() => {
                                const raw = user.created_at || user.createdAt;
                                if (!raw || raw === '-') return '-';
                                // Try to extract YYYY-MM-DD from ISO string directly
                                const match = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/);
                                if (match) {
                                  return `${match[3]}-${match[2]}-${match[1]}`;
                                }
                                const dt = new Date(raw);
                                if (isNaN(dt.getTime())) return '-';
                                return `${String(dt.getDate()).padStart(2, '0')}-${String(dt.getMonth() + 1).padStart(2, '0')}-${dt.getFullYear()}`;
                              })()}
                            </span>
                            <span className="login-time">
                              {(() => {
                                const raw = user.created_at || user.createdAt;
                                if (!raw || raw === '-') return '-';
                                // Try to extract HH:mm from ISO string directly (T15:28:00...)
                                const match = String(raw).match(/[T ](\d{2}):(\d{2})/);
                                if (match) {
                                  return `${match[1]}:${match[2]}`;
                                }
                                const dt = new Date(raw);
                                if (isNaN(dt.getTime())) return '-';
                                return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
                              })()}
                            </span>
                          </td>

                          <td className="col-actions">
                            <div className="action-btns">
                              <button 
                                className="action-icon-btn" 
                                onClick={() => handleEdit(user)} 
                                title="Edit"
                                disabled={actionLoading}
                              >
                                <Edit2 size={16} />
                              </button>
                              <button 
                                className="action-icon-btn delete" 
                                onClick={() => handleDelete(user.id)} 
                                title="Delete"
                                disabled={actionLoading}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>

              <div className="pagination">
                <div className="pagination-info">
                  Showing {filtered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + rowsPerPage, filtered.length)} of {filtered.length} users
                </div>
                <div className="pagination-btns">
                  <button className="page-btn" onClick={() => goTo(currentPage - 1)} disabled={currentPage === 1}>
                    <ChevronLeft size={15} />
                  </button>
                  {(() => {
                    let start = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
                    let end = Math.min(totalPages, start + 2);
                    
                    const pages = [];
                    for (let i = start; i <= end; i++) pages.push(i);
                    
                    return pages.map(p => (
                      <button
                        key={p}
                        className={`page-btn ${currentPage === p ? 'page-btn-active' : ''}`}
                        onClick={() => goTo(p)}
                      >
                        {p}
                      </button>
                    ));
                  })()}
                  <button className="page-btn" onClick={() => goTo(currentPage + 1)} disabled={currentPage === totalPages}>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

      </div>

      <UserModal
        key={isModalOpen ? (editingUser?.id || 'new') : 'closed'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        user={editingUser}
      />
    </MainLayout>
  );
};

export default UserManagementPage;