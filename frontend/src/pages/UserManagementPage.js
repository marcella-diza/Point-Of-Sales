import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { Search, Plus, ChevronDown, ChevronLeft, ChevronRight, Edit2, Trash2, X, Upload, Shield, User, Loader2, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { getUsers, createUser, updateUser, deleteUser } from '../services/api';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import AlertModal from '../components/AlertModal';
import './UserManagementPage.css';

const rowsPerPage = 5;
const roles = ['Admin', 'Cashier'];

const getInitials = (name) =>
  name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

/* ── Validate @gmail.com ── */
const isValidGmail = (email) => {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email.trim());
};

/* ── User Modal ── */
const UserModal = ({ isOpen, onClose, onSave, user, t, isDarkMode }) => {
  const lang = t.lang;

  const [formData, setFormData] = useState(
    user
      ? { ...user }
      : { username: '', email: '', role: 'Cashier', createdAt: '-' }
  );
  const [fieldErrors, setFieldErrors] = useState({ username: '', email: '' });

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleInternalSave = () => {
    const errs = { username: '', email: '' };
    let hasError = false;

    if (!user && !formData.username.trim()) {
      errs.username = t.alerts.validation.username_required;
      hasError = true;
    }

    if (!formData.email.trim()) {
      errs.email = t.alerts.validation.email_required;
      hasError = true;
    } else if (!isValidGmail(formData.email)) {
      errs.email = lang === 'ID'
        ? 'Email harus menggunakan @gmail.com'
        : 'Email must use @gmail.com';
      hasError = true;
    }

    if (hasError) {
      setFieldErrors(errs);
      return;
    }

    onSave(formData);
  };

  return (
    <div className="modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="usermgmt-modal"
      >
        <div className="usermgmt-modal-header">
          <h3>{user ? t.user_mgmt.edit_user : t.user_mgmt.add_new_user}</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="usermgmt-modal-body">
          <form className="usermgmt-modal-form" noValidate>

            {/* Username — disabled when editing */}
            <div className="input-group">
              <label>{t.user_mgmt.username_label}</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={e => handleChange('username', e.target.value)}
                  placeholder="username"
                  disabled={!!user}
                  className={`${user ? 'disabled-input' : ''} ${fieldErrors.username ? 'input-error' : ''}`}
                />
              </div>
              {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
            </div>

            {/* Email */}
            <div className="input-group">
              <label>{t.user_mgmt.email_label}</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => handleChange('email', e.target.value)}
                  placeholder="email@gmail.com"
                  className={fieldErrors.email ? 'input-error' : ''}
                />
              </div>
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              <span className="input-hint">
                {lang === 'ID' ? 'Hanya @gmail.com yang diterima' : 'Only @gmail.com is accepted'}
              </span>
            </div>

            {/* Role */}
            <div className="input-group">
              <label>{t.user_mgmt.role_label}</label>
              <div className="input-with-icon">
                <Shield size={18} className="input-icon" />
                <select
                  value={formData.role}
                  onChange={e => handleChange('role', e.target.value)}
                >
                  {roles.map(r => <option key={r} value={r}>{t.user_mgmt.roles[r.toLowerCase()] || r}</option>)}
                </select>
              </div>
            </div>

          </form>
        </div>

        <div className="usermgmt-modal-footer">
          <button className="btn-add btn-full" onClick={handleInternalSave}>
            {user ? t.user_mgmt.edit_user : t.user_mgmt.add_new_user}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Page ── */
const UserManagementPage = () => {
  const { isDarkMode } = useTheme();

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
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  };

  const [users,         setUsers]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error,         setError]         = useState(null);
  const [isModalOpen,   setIsModalOpen]   = useState(false);
  const [editingUser,   setEditingUser]   = useState(null);
  const [selectedRole,  setSelectedRole]  = useState('All');
  const [searchTerm,    setSearchTerm]    = useState('');
  const [currentPage,   setCurrentPage]   = useState(1);
  const [lang,          setLangState]     = useState(getLanguage());

  const ALERT_DEFAULT = {
    isOpen: false, type: 'info', title: '', message: '',
    confirmText: '', cancelText: '', showCancel: false, onConfirm: null
  };

  const [alertConfig, setAlertConfig] = useState(ALERT_DEFAULT);

  const showAlert = (config) => {
    setAlertConfig({ ...ALERT_DEFAULT, isOpen: true, ...config });
  };

  const closeAlert = () => {
    setAlertConfig(ALERT_DEFAULT);
  };

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t = { ...translations[lang], lang };

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers();

      const mappedData = data
        .map(u => ({
          ...u,
          username: u.user_name,
          role: u.role.charAt(0).toUpperCase() + u.role.slice(1),
        }))
        // ── Sort: paling baru (created_at DESC) di atas ──
        // Backend sudah ORDER BY created_at DESC, tapi sort di
        // frontend juga sebagai safety net jika urutan berubah
        .sort((a, b) => {
          const dateA = new Date(a.created_at || 0);
          const dateB = new Date(b.created_at || 0);
          // Primary: created_at DESC (terbaru di atas)
          // Tiebreaker: id DESC — penting saat seeder buat semua user di waktu yang sama
          if (dateB - dateA !== 0) return dateB - dateA;
          return (b.id || 0) - (a.id || 0);
        });

      setUsers(mappedData);
      setError(null);
    } catch (err) {
      setError(lang === 'ID' ? 'Gagal memuat pengguna. Silakan coba lagi.' : 'Failed to load users. Please try again.');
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

  const goTo             = (page) => { if (page < 1 || page > totalPages) return; setCurrentPage(page); };
  const handleSearch     = (val)  => { setSearchTerm(val); setCurrentPage(1); };
  const handleRoleChange = (val)  => { setSelectedRole(val); setCurrentPage(1); };
  const handleAdd        = ()     => { setEditingUser(null); setIsModalOpen(true); };
  const handleEdit       = (user) => { setEditingUser(user); setIsModalOpen(true); };

  const handleSave = async (data) => {
    try {
      setActionLoading(true);
      const payload = {
        user_name: data.username,
        email: data.email,
        role: data.role.toLowerCase(),
        password: data.password || 'User123!'
      };

      if (editingUser) {
        await updateUser(editingUser.id, payload);
      } else {
        await createUser(payload);
      }

      await fetchUsers();
      setIsModalOpen(false);

      showAlert({
        type: 'success',
        title: lang === 'ID' ? 'Berhasil!' : 'Success!',
        message: lang === 'ID'
          ? `Pengguna telah ${editingUser ? 'diperbarui' : 'dibuat'} dengan sukses.`
          : `User has been ${editingUser ? 'updated' : 'created'} successfully.`,
        confirmText: t.alerts.ok
      });
    } catch (err) {
      let errorMessage = err.message || 'Failed to save user';

      if (errorMessage.includes('users_user_name_key')) {
        errorMessage = t.alerts.duplicate.username;
      } else if (errorMessage.includes('users_email_key')) {
        errorMessage = t.alerts.duplicate.email;
      }

      showAlert({
        type: 'error',
        title: t.alerts.error,
        message: errorMessage,
        confirmText: t.alerts.ok
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    showAlert({
      type: 'warning',
      title: lang === 'ID' ? 'Apakah Anda yakin?' : 'Are you sure?',
      message: lang === 'ID' ? 'Pengguna ini akan dihapus!' : 'This user will be removed!',
      showCancel: true,
      confirmText: lang === 'ID' ? 'Hapus' : 'Delete',
      cancelText:  lang === 'ID' ? 'Batal' : 'Cancel',
      onConfirm: async () => {
        closeAlert();
        try {
          setActionLoading(true);
          await deleteUser(id);
          await fetchUsers();
          showAlert({
            type: 'success',
            title: lang === 'ID' ? 'Dihapus!' : 'Deleted!',
            message: lang === 'ID' ? 'Pengguna telah berhasil dihapus.' : 'User has been removed successfully.',
            confirmText: t.alerts.ok
          });
        } catch (err) {
          showAlert({
            type: 'error',
            title: t.alerts.error,
            message: err.message || 'Failed to delete user',
            confirmText: t.alerts.ok
          });
        } finally {
          setActionLoading(false);
        }
      }
    });
  };

  const ROLE_STYLE = isDarkMode ? {
    Admin:   { bg: 'rgba(239, 68, 68, 0.2)',  color: '#f87171', icon: <Shield size={11} /> },
    Cashier: { bg: 'rgba(34, 197, 94, 0.2)',  color: '#4ade80', icon: <User   size={11} /> },
  } : {
    Admin:   { bg: '#fef2f2', color: '#b91c1c', icon: <Shield size={11} /> },
    Cashier: { bg: '#f0fdf4', color: '#15803d', icon: <User   size={11} /> },
  };

  /* ── Format tanggal & waktu ── */
  const formatDate = (raw) => {
    if (!raw || raw === '-') return '-';
    const match = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[3]}-${match[2]}-${match[1]}`;
    const dt = new Date(raw);
    if (isNaN(dt.getTime())) return '-';
    return `${String(dt.getDate()).padStart(2,'0')}-${String(dt.getMonth()+1).padStart(2,'0')}-${dt.getFullYear()}`;
  };

  const formatTime = (raw) => {
    if (!raw || raw === '-') return '-';
    const match = String(raw).match(/[T ](\d{2}):(\d{2})/);
    if (match) return `${match[1]}:${match[2]}`;
    const dt = new Date(raw);
    if (isNaN(dt.getTime())) return '-';
    return `${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`;
  };

  return (
    <MainLayout>
      <div className="usermgmt-container">

        <div className="usermgmt-header">
          <div className="usermgmt-title">
            <h2>{t.user_mgmt.user_management}</h2>
            <span className="badge-usermgmt">{t.user_mgmt.user_control}</span>
          </div>
        </div>

        <div className="usermgmt-controls">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder={t.user_mgmt.search_placeholder + '...'}
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <div className="select-box-native">
            <select value={selectedRole} onChange={(e) => handleRoleChange(e.target.value)}>
              <option value="All">{t.user_mgmt.roles.all}</option>
              {roles.map(r => <option key={r} value={r}>{t.user_mgmt.roles[r.toLowerCase()] || r}</option>)}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>

          <button className="btn-add" onClick={handleAdd}>
            <Plus size={18} /> {t.user_mgmt.add_new_user}
          </button>
        </div>

        <div className="card usermgmt-table-card">
          {loading ? (
            <div className="table-loading-state">
              <Loader2 className="spinner" size={40} />
              <p>{lang === 'ID' ? 'Memuat pengguna...' : 'Loading users...'}</p>
            </div>
          ) : error ? (
            <div className="table-error-state">
              <p>{error}</p>
              <button className="btn-retry" onClick={fetchUsers}>{lang === 'ID' ? 'Coba Lagi' : 'Retry'}</button>
            </div>
          ) : (
            <>
              <div className="usermgmt-table-scroll">
                <table className="usermgmt-table">
                  <thead>
                    <tr>
                      <th className="col-no">No</th>
                      <th className="col-user">{t.user_mgmt.table.username}</th>
                      <th className="col-email">{t.user_mgmt.table.email}</th>
                      <th className="col-role">{t.user_mgmt.table.role}</th>
                      <th className="col-login">{t.user_mgmt.table.created_at}</th>
                      <th className="col-actions">{t.user_mgmt.table.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="td-empty">
                          {lang === 'ID' ? 'Pengguna tidak ditemukan.' : 'No users found.'}
                        </td>
                      </tr>
                    ) : (
                      pageRows.map((user, index) => {
                        const avatarColor = getAvatarColor(user.username || 'U');
                        const roleStyle   = ROLE_STYLE[user.role] || ROLE_STYLE.Cashier;
                        return (
                          <tr key={user.id}>
                            {/* Nomor urut: 1 = user paling baru */}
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
                              <span
                                className="role-badge"
                                style={{ background: roleStyle.bg, color: roleStyle.color }}
                              >
                                {roleStyle.icon}
                                {t.user_mgmt.roles[user.role.toLowerCase()] || user.role}
                              </span>
                            </td>

                            <td className="col-login">
                              <span className="login-date">
                                {formatDate(user.created_at || user.createdAt)}
                              </span>
                              <span className="login-time">
                                {formatTime(user.created_at || user.createdAt)}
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
                                  <Edit2 size={18} />
                                </button>
                                <button
                                  className="action-icon-btn delete"
                                  onClick={() => handleDelete(user.id)}
                                  title="Delete"
                                  disabled={actionLoading}
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="pagination">
                <div className="pagination-info">
                  {lang === 'ID' ? 'Menampilkan' : 'Showing'}{' '}
                  {filtered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + rowsPerPage, filtered.length)}{' '}
                  {t.general.of} {filtered.length}{' '}
                  {lang === 'ID' ? 'pengguna' : 'users'}
                </div>
                <div className="pagination-btns">
                  <button className="page-btn" onClick={() => goTo(currentPage - 1)} disabled={currentPage === 1}>
                    <ChevronLeft size={15} />
                  </button>
                  {(() => {
                    const start = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
                    const end   = Math.min(totalPages, start + 2);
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
        t={t}
        isDarkMode={isDarkMode}
      />

      <AlertModal
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        onConfirm={alertConfig.onConfirm}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        showCancel={alertConfig.showCancel}
      />
    </MainLayout>
  );
};

export default UserManagementPage;