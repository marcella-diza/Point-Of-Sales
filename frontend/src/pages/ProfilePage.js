import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  User, Mail, Shield, Calendar, Hash,
  Lock, Eye, EyeOff, Save, X, Check,
  Loader2, UserCircle, Edit2, AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import AlertModal from '../components/AlertModal';
import { getUser, getProfile, updateProfile } from '../services/api';
import './ProfilePage.css';

/* ── Helpers ── */
const getInitials = (name) =>
  (name || '').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

const AVATAR_COLORS_LIGHT = [
  { bg: '#dbeafe', color: '#1d4ed8' },
  { bg: '#dcfce7', color: '#15803d' },
  { bg: '#fce7f3', color: '#be185d' },
  { bg: '#fef3c7', color: '#b45309' },
  { bg: '#ede9fe', color: '#6d28d9' },
  { bg: '#ffedd5', color: '#c2410c' },
];
const AVATAR_COLORS_DARK = [
  { bg: 'rgba(59,130,246,0.2)',  color: '#60a5fa' },
  { bg: 'rgba(16,185,129,0.2)',  color: '#34d399' },
  { bg: 'rgba(236,72,153,0.2)',  color: '#f472b6' },
  { bg: 'rgba(245,158,11,0.2)',  color: '#fbbf24' },
  { bg: 'rgba(139,92,246,0.2)',  color: '#a78bfa' },
  { bg: 'rgba(249,115,22,0.2)',  color: '#fb923c' },
];
const getAvatarColor = (name, isDark) => {
  let hash = 0;
  (name || '').split('').forEach(c => { hash += c.charCodeAt(0); });
  const palette = isDark ? AVATAR_COLORS_DARK : AVATAR_COLORS_LIGHT;
  return palette[hash % palette.length];
};

const RULES = [
  { key: 'len',   label_en: 'Minimum 8 characters',         label_id: 'Minimal 8 karakter',         test: p => p.length >= 8 },
  { key: 'upper', label_en: 'At least 1 uppercase letter',  label_id: 'Minimal 1 huruf kapital',     test: p => /[A-Z]/.test(p) },
  { key: 'lower', label_en: 'At least 1 lowercase letter',  label_id: 'Minimal 1 huruf kecil',       test: p => /[a-z]/.test(p) },
  { key: 'num',   label_en: 'At least 1 number',            label_id: 'Minimal 1 angka',             test: p => /\d/.test(p) },
  { key: 'sym',   label_en: 'At least 1 special character', label_id: 'Minimal 1 karakter spesial',  test: p => /[^A-Za-z0-9]/.test(p) },
];

const getStrength = (passed) => {
  if (passed === 5) return { level: 4, label: 'Strong',    label_id: 'Kuat',         color: '#22c55e' };
  if (passed >= 3)  return { level: 3, label: 'Good',      label_id: 'Cukup',        color: '#f97316' };
  if (passed >= 2)  return { level: 2, label: 'Weak',      label_id: 'Lemah',        color: '#ef4444' };
  if (passed >= 1)  return { level: 1, label: 'Very Weak', label_id: 'Sangat Lemah', color: '#dc2626' };
  return              { level: 0, label: '',           label_id: '',             color: '#e2e8f0' };
};

const isValidGmail = (email) =>
  /^[a-zA-Z0-9._%+\-]+@gmail\.com$/i.test(email.trim());

// FIX: Format tanggal dari created_at — support ISO string & Date object
const formatDate = (raw) => {
  if (!raw) return '-';
  // Coba parse ISO string langsung (ambil bagian tanggal saja, tanpa timezone shift)
  const m = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`; // DD-MM-YYYY
  // Fallback: gunakan UTC parts agar tidak terjadi off-by-one karena timezone
  const d = new Date(raw);
  if (isNaN(d)) return '-';
  const dd   = String(d.getUTCDate()).padStart(2, '0');
  const mm   = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

/* ══════════════════════════════════════════════ */
const ProfilePage = () => {
  const { isDarkMode } = useTheme();
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const fn = () => setLangState(getLanguage());
    window.addEventListener('languageChange', fn);
    return () => window.removeEventListener('languageChange', fn);
  }, []);

  const isID = lang === 'ID';

  /* ── Alert ── */
  const defaultAlert = { isOpen: false, type: 'info', title: '', message: '', confirmText: '', showCancel: false, onConfirm: null };
  const [alertConfig, setAlertConfig] = useState(defaultAlert);
  const showAlert = (cfg) => setAlertConfig({ ...defaultAlert, isOpen: true, ...cfg });
  const closeAlert = () => setAlertConfig(defaultAlert);

  /* ── User data dari backend ── */
  const [userData, setUserData]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        // FIX: GET /api/profile mengambil data user lengkap dari DB termasuk created_at
        const data = await getProfile();
        setUserData(data);
        setLoadError(null);
      } catch (err) {
        // Fallback ke localStorage jika API gagal
        const local = getUser();
        if (local) {
          setUserData(local);
          setLoadError(null);
        } else {
          setLoadError(isID ? 'Gagal memuat profil.' : 'Failed to load profile.');
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const avatarColor = getAvatarColor(userData?.user_name, isDarkMode);

  /* ── Edit Info state ── */
  const [editingInfo, setEditingInfo] = useState(false);
  const [savingInfo, setSavingInfo]   = useState(false);
  const [infoForm, setInfoForm]       = useState({ user_name: '', email: '' });
  const [infoErrors, setInfoErrors]   = useState({ user_name: '', email: '' });

  const startEditInfo = () => {
    setInfoForm({ user_name: userData.user_name, email: userData.email });
    setInfoErrors({ user_name: '', email: '' });
    setEditingInfo(true);
  };

  const cancelEditInfo = () => {
    setEditingInfo(false);
    setInfoErrors({ user_name: '', email: '' });
  };

  const handleSaveInfo = async () => {
    const errs = { user_name: '', email: '' };
    let hasErr = false;

    if (!infoForm.user_name.trim()) {
      errs.user_name = isID ? 'Username wajib diisi' : 'Username is required';
      hasErr = true;
    }
    if (!infoForm.email.trim()) {
      errs.email = isID ? 'Email wajib diisi' : 'Email is required';
      hasErr = true;
    } else if (!isValidGmail(infoForm.email)) {
      errs.email = isID ? 'Email harus menggunakan @gmail.com' : 'Email must use @gmail.com';
      hasErr = true;
    }
    if (hasErr) { setInfoErrors(errs); return; }

    // Tidak ada yang berubah
    if (infoForm.user_name === userData.user_name && infoForm.email === userData.email) {
      setEditingInfo(false);
      return;
    }

    try {
      setSavingInfo(true);
      // FIX: kirim hanya user_name & email — backend akan update kolom yang berubah saja
      const updated = await updateProfile({
        user_name: infoForm.user_name,
        email:     infoForm.email,
      });

      setUserData(updated);

      // FIX: Sync localStorage agar komponen lain (header, dll) ikut update
      // Pastikan data yang disimpan di localStorage juga memiliki created_at
      localStorage.setItem('user', JSON.stringify(updated));
      
      // Trigger re-render komponen yang mendengarkan event 'storage'
      window.dispatchEvent(new Event('storage'));

      setEditingInfo(false);
      showAlert({
        type:        'success',
        title:       isID ? 'Berhasil!' : 'Success!',
        message:     isID ? 'Profil berhasil diperbarui.' : 'Profile updated successfully.',
        confirmText: 'OK',
      });
    } catch (err) {
      console.error('Update Profile Error:', err);
      const msg = err.message || '';
      let errMsg = isID ? 'Gagal memperbarui profil.' : 'Failed to update profile.';
      if (msg.includes('users_user_name_key')) errMsg = isID ? 'Username sudah digunakan.' : 'Username already taken.';
      else if (msg.includes('users_email_key')) errMsg = isID ? 'Email sudah digunakan.' : 'Email already in use.';
      else if (msg) errMsg = msg; // Show actual backend error if available

      showAlert({ type: 'error', title: isID ? 'Gagal' : 'Error', message: errMsg, confirmText: 'OK' });
    } finally {
      setSavingInfo(false);
    }
  };

  /* ── Change Password state ── */
  const [savingPw, setSavingPw]       = useState(false);
  const [currentPw, setCurrentPw]     = useState('');
  const [newPw, setNewPw]             = useState('');
  const [confirmPw, setConfirmPw]     = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwErrors, setPwErrors]       = useState({ current: '', new: '', confirm: '' });

  const passed   = RULES.filter(r => r.test(newPw)).length;
  const strength = getStrength(passed);

  const resetPwForm = () => {
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
    setShowCurrent(false); setShowNew(false); setShowConfirm(false);
    setPwErrors({ current: '', new: '', confirm: '' });
  };

  const handleSavePassword = async () => {
    const errs = { current: '', new: '', confirm: '' };
    let hasErr = false;

    if (!currentPw.trim()) {
      errs.current = isID ? 'Password saat ini wajib diisi' : 'Current password is required';
      hasErr = true;
    }
    if (!newPw) {
      errs.new = isID ? 'Password baru wajib diisi' : 'New password is required';
      hasErr = true;
    } else if (passed < 5) {
      errs.new = isID ? 'Password belum memenuhi semua syarat' : 'Password does not meet all requirements';
      hasErr = true;
    }
    if (!confirmPw) {
      errs.confirm = isID ? 'Konfirmasi password wajib diisi' : 'Please confirm your new password';
      hasErr = true;
    } else if (newPw !== confirmPw) {
      errs.confirm = isID ? 'Password tidak cocok' : 'Passwords do not match';
      hasErr = true;
    }
    if (hasErr) { setPwErrors(errs); return; }

    try {
      setSavingPw(true);
      // FIX: Kirim current_password (plaintext) & new_password ke backend.
      // Backend akan: (1) verify current_password vs bcrypt hash di DB,
      // (2) hash new_password dengan bcrypt, (3) simpan hash baru ke DB.
      await updateProfile({
        current_password: currentPw,
        new_password:     newPw,
      });

      resetPwForm();
      showAlert({
        type:        'success',
        title:       isID ? 'Berhasil!' : 'Success!',
        message:     isID ? 'Password berhasil diperbarui.' : 'Password updated successfully.',
        confirmText: 'OK',
      });
    } catch (err) {
      console.error('Update Password Error:', err);
      const msg = (err.message || '').toLowerCase();
      // FIX: Deteksi error "current password salah" dari pesan backend
      const isWrongCurrent =
        msg.includes('current') ||
        msg.includes('incorrect') ||
        msg.includes('wrong') ||
        msg.includes('salah');
      
      let errMsg = isWrongCurrent
        ? (isID ? 'Password saat ini salah.' : 'Current password is incorrect.')
        : (isID ? 'Gagal memperbarui password.' : 'Failed to update password.');
      
      if (!isWrongCurrent && err.message) errMsg = err.message; // Show actual backend error if available

      showAlert({ type: 'error', title: isID ? 'Gagal' : 'Error', message: errMsg, confirmText: 'OK' });
    } finally {
      setSavingPw(false);
    }
  };

  /* ── Role style ── */
  const ROLE_STYLE = isDarkMode ? {
    admin:   { bg: 'rgba(239,68,68,0.2)',  color: '#f87171', icon: <Shield size={12} /> },
    cashier: { bg: 'rgba(34,197,94,0.2)',  color: '#4ade80', icon: <User size={12} /> },
  } : {
    admin:   { bg: '#fef2f2', color: '#b91c1c', icon: <Shield size={12} /> },
    cashier: { bg: '#f0fdf4', color: '#15803d', icon: <User size={12} /> },
  };
  const currentRole = userData?.role?.toLowerCase() || 'cashier';
  const roleStyle   = ROLE_STYLE[currentRole] || ROLE_STYLE.cashier;
  const roleLabel   = currentRole === 'admin' ? 'Admin' : (isID ? 'Kasir' : 'Cashier');

  /* ════════════════════════════════════════════ */
  return (
    <MainLayout>
      <div className="profile-container">

        {/* ── Page Header ── */}
        <div className="profile-header">
          <h2>{isID ? 'Profil Saya' : 'My Profile'}</h2>
          <span className="badge-profile">{isID ? 'Akun' : 'Account'}</span>
        </div>

        {/* ── Loading state ── */}
        {loading && (
          <div className="profile-loading">
            <Loader2 size={36} className="spinner" />
            <span>{isID ? 'Memuat profil...' : 'Loading profile...'}</span>
          </div>
        )}

        {/* ── Error state ── */}
        {!loading && loadError && (
          <div className="profile-load-error">
            <AlertCircle size={36} color="#ef4444" />
            <p>{loadError}</p>
            <button className="btn-profile-save" onClick={() => window.location.reload()}>
              {isID ? 'Coba Lagi' : 'Retry'}
            </button>
          </div>
        )}

        {/* ── Content ── */}
        {!loading && !loadError && userData && (
          <>
            {/* ── Avatar Card ── */}
            <motion.div
              className="profile-avatar-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="profile-avatar-wrap">
                <div
                  className="profile-avatar-circle"
                  style={{ background: avatarColor.bg, color: avatarColor.color }}
                >
                  {getInitials(userData.user_name)}
                </div>
              </div>
              <div className="profile-avatar-info">
                <span className="profile-avatar-name">{userData.user_name}</span>
                <span className="profile-role-badge" style={{ background: roleStyle.bg, color: roleStyle.color }}>
                  {roleStyle.icon}{roleLabel}
                </span>
                {/* FIX: created_at dari DB — tampil sebagai tanggal bergabung */}
                <span className="profile-avatar-meta">
                  {isID ? 'Bergabung' : 'Joined'} {formatDate(userData.created_at)}
                </span>
              </div>
            </motion.div>

            {/* ── Two-column grid ── */}
            <div className="profile-columns">

              {/* ── Account Info Card ── */}
              <motion.div
                className="profile-section-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
              >
                <div className="profile-section-header">
                  <div className="profile-section-icon"><UserCircle size={16} /></div>
                  <h3>{isID ? 'Informasi Akun' : 'Account Information'}</h3>
                  {!editingInfo ? (
                    <button className="profile-edit-btn" onClick={startEditInfo}>
                      <Edit2 size={14} />{isID ? 'Edit' : 'Edit'}
                    </button>
                  ) : (
                    <button className="profile-edit-btn profile-edit-btn--cancel" onClick={cancelEditInfo}>
                      <X size={14} />{isID ? 'Batal' : 'Cancel'}
                    </button>
                  )}
                </div>

                <div className="profile-info-list">

                  {/* ID — read only */}
                  <div className="profile-info-row">
                    <div className="profile-info-icon"><Hash size={16} /></div>
                    <div className="profile-info-content">
                      <span className="profile-info-label">ID</span>
                      <span className="profile-info-value">{userData.id}</span>
                    </div>
                  </div>

                  {/* Username — editable */}
                  <div className="profile-info-row">
                    <div className="profile-info-icon"><User size={16} /></div>
                    <div className="profile-info-content">
                      <span className="profile-info-label">{isID ? 'Nama Pengguna' : 'Username'}</span>
                      {editingInfo ? (
                        <>
                          <input
                            type="text"
                            value={infoForm.user_name}
                            onChange={e => {
                              setInfoForm(p => ({ ...p, user_name: e.target.value }));
                              if (infoErrors.user_name) setInfoErrors(p => ({ ...p, user_name: '' }));
                            }}
                            className={`profile-inline-input ${infoErrors.user_name ? 'input-error' : ''}`}
                            placeholder={isID ? 'Masukkan username' : 'Enter username'}
                            autoFocus
                          />
                          {infoErrors.user_name && (
                            <span className="field-error">{infoErrors.user_name}</span>
                          )}
                        </>
                      ) : (
                        <span className="profile-info-value">{userData.user_name}</span>
                      )}
                    </div>
                  </div>

                  {/* Email — editable */}
                  <div className="profile-info-row">
                    <div className="profile-info-icon"><Mail size={16} /></div>
                    <div className="profile-info-content">
                      <span className="profile-info-label">Email</span>
                      {editingInfo ? (
                        <>
                          <input
                            type="email"
                            value={infoForm.email}
                            onChange={e => {
                              setInfoForm(p => ({ ...p, email: e.target.value }));
                              if (infoErrors.email) setInfoErrors(p => ({ ...p, email: '' }));
                            }}
                            className={`profile-inline-input ${infoErrors.email ? 'input-error' : ''}`}
                            placeholder={isID ? 'Masukkan email' : 'Enter email'}
                          />
                          {infoErrors.email && (
                            <span className="field-error">{infoErrors.email}</span>
                          )}
                        </>
                      ) : (
                        <span className="profile-info-value">{userData.email}</span>
                      )}
                    </div>
                  </div>

                  {/* Role — read only */}
                  <div className="profile-info-row">
                    <div className="profile-info-icon"><Shield size={16} /></div>
                    <div className="profile-info-content">
                      <span className="profile-info-label">{isID ? 'Peran' : 'Role'}</span>
                      <span className="profile-role-badge" style={{ background: roleStyle.bg, color: roleStyle.color }}>
                        {roleStyle.icon}{roleLabel}
                      </span>
                    </div>
                  </div>

                  {/* Member Since — dari created_at DB */}
                  <div className="profile-info-row">
                    <div className="profile-info-icon"><Calendar size={16} /></div>
                    <div className="profile-info-content">
                      <span className="profile-info-label">{isID ? 'Tanggal Bergabung' : 'Member Since'}</span>
                      {/* FIX: formatDate(userData.created_at) mengambil langsung dari response GET /api/profile */}
                      <span className="profile-info-value">{formatDate(userData.created_at)}</span>
                    </div>
                  </div>

                </div>

                {editingInfo && (
                  <div className="profile-form-footer">
                    <button className="btn-profile-cancel" onClick={cancelEditInfo} disabled={savingInfo}>
                      <X size={15} />{isID ? 'Batal' : 'Cancel'}
                    </button>
                    <button className="btn-profile-save" onClick={handleSaveInfo} disabled={savingInfo}>
                      {savingInfo
                        ? <><Loader2 size={15} className="spinner" />{isID ? 'Menyimpan...' : 'Saving...'}</>
                        : <><Save size={15} />{isID ? 'Simpan' : 'Save'}</>
                      }
                    </button>
                  </div>
                )}
              </motion.div>

              {/* ── Change Password Card ── */}
              <motion.div
                className="profile-section-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <div className="profile-section-header">
                  <div className="profile-section-icon"><Lock size={16} /></div>
                  <h3>{isID ? 'Ubah Password' : 'Change Password'}</h3>
                </div>

                <div className="profile-form">

                  {/* Current Password */}
                  <div className="profile-form-row">
                    <label>{isID ? 'Password Saat Ini' : 'Current Password'}</label>
                    <div className="profile-input-wrap">
                      <Lock size={16} className="input-icon" />
                      <input
                        type={showCurrent ? 'text' : 'password'}
                        value={currentPw}
                        onChange={e => {
                          setCurrentPw(e.target.value);
                          if (pwErrors.current) setPwErrors(p => ({ ...p, current: '' }));
                        }}
                        placeholder={isID ? 'Masukkan password saat ini' : 'Enter current password'}
                        className={pwErrors.current ? 'input-error' : ''}
                      />
                      <button type="button" className="eye-btn" onClick={() => setShowCurrent(p => !p)}>
                        {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {pwErrors.current && <span className="field-error">{pwErrors.current}</span>}
                  </div>

                  {/* New Password */}
                  <div className="profile-form-row">
                    <label>{isID ? 'Password Baru' : 'New Password'}</label>
                    <div className="profile-input-wrap">
                      <Lock size={16} className="input-icon" />
                      <input
                        type={showNew ? 'text' : 'password'}
                        value={newPw}
                        onChange={e => {
                          setNewPw(e.target.value);
                          if (pwErrors.new) setPwErrors(p => ({ ...p, new: '' }));
                        }}
                        placeholder={isID ? 'Masukkan password baru' : 'Enter new password'}
                        className={pwErrors.new ? 'input-error' : ''}
                      />
                      <button type="button" className="eye-btn" onClick={() => setShowNew(p => !p)}>
                        {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {pwErrors.new && <span className="field-error">{pwErrors.new}</span>}
                    {newPw.length > 0 && (
                      <div className="password-strength-wrap">
                        <div className="strength-bars">
                          {[1,2,3,4].map(i => (
                            <div
                              key={i}
                              className="strength-bar"
                              style={{ background: i <= strength.level ? strength.color : undefined }}
                            />
                          ))}
                        </div>
                        <span className="strength-label" style={{ color: strength.color }}>
                          {isID ? strength.label_id : strength.label}
                        </span>
                        <div className="strength-rules">
                          {RULES.map(rule => {
                            const ok = rule.test(newPw);
                            return (
                              <div key={rule.key} className={`strength-rule ${ok ? 'rule-pass' : ''}`}>
                                <div className="strength-rule-dot">
                                  {ok && <Check size={8} strokeWidth={3} />}
                                </div>
                                {isID ? rule.label_id : rule.label_en}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="profile-form-row">
                    <label>{isID ? 'Konfirmasi Password Baru' : 'Confirm New Password'}</label>
                    <div className="profile-input-wrap">
                      <Lock size={16} className="input-icon" />
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPw}
                        onChange={e => {
                          setConfirmPw(e.target.value);
                          if (pwErrors.confirm) setPwErrors(p => ({ ...p, confirm: '' }));
                        }}
                        placeholder={isID ? 'Ulangi password baru' : 'Repeat new password'}
                        className={pwErrors.confirm ? 'input-error' : ''}
                      />
                      <button type="button" className="eye-btn" onClick={() => setShowConfirm(p => !p)}>
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {pwErrors.confirm && <span className="field-error">{pwErrors.confirm}</span>}
                  </div>

                </div>

                <div className="profile-form-footer">
                  <button className="btn-profile-cancel" onClick={resetPwForm} disabled={savingPw}>
                    <X size={15} />{isID ? 'Reset' : 'Reset'}
                  </button>
                  <button className="btn-profile-save" onClick={handleSavePassword} disabled={savingPw}>
                    {savingPw
                      ? <><Loader2 size={15} className="spinner" />{isID ? 'Menyimpan...' : 'Saving...'}</>
                      : <><Save size={15} />{isID ? 'Simpan Password' : 'Save Password'}</>
                    }
                  </button>
                </div>
              </motion.div>

            </div>{/* end .profile-columns */}
          </>
        )}

      </div>

      <AlertModal
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        onConfirm={alertConfig.onConfirm}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        confirmText={alertConfig.confirmText}
        showCancel={alertConfig.showCancel}
      />
    </MainLayout>
  );
};

export default ProfilePage;