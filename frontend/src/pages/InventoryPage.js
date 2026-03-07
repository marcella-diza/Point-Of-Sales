import React, { useState, useRef, useEffect, useCallback } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  Search, Plus, ChevronDown, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, Upload, Loader2, AlertCircle,
  Package, Tag, Hash, BadgeDollarSign, Fingerprint, ToggleLeft
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getProducts, createProduct, updateProduct, deleteProduct, IMAGE_BASE_URL } from '../services/api';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import AlertModal from '../components/AlertModal';
import './InventoryPage.css';

const ROWS_PER_PAGE = 5;

const categories = ['Foods', 'Drinks', 'Snacks', 'Desserts'];

const categoryMap = {
  'Foods':    'food',
  'Drinks':   'drink',
  'Snacks':   'snack',
  'Desserts': 'dessert',
};

const reverseCategoryMap = {
  'food':    'Foods',
  'drink':   'Drinks',
  'snack':   'Snacks',
  'dessert': 'Desserts',
};

// Prefix SKU per category — sinkron dengan backend
const SKU_PREFIX = {
  food:    'FOOD',
  drink:   'DRNK',
  snack:   'SNCK',
  dessert: 'DSRT',
};

const formatRupiah = (value) => 'Rp ' + Number(value).toLocaleString('id-ID');

const getImageUrl = (path, updatedAt) => {
  if (!path) return null;
  const cleanPath = path.startsWith('http')
    ? path
    : `${IMAGE_BASE_URL}/${path.replace(/^\/?uploads\/products\//, '')}`;
  const ts = updatedAt ? new Date(updatedAt).getTime() : null;
  return ts ? `${cleanPath}?t=${ts}` : cleanPath;
};

// ─────────────────────────────────────────────────────────────
// Hitung SKU berikutnya dari daftar produk yang ada di frontend
// Sinkron dengan logika backend generateSKU
// ─────────────────────────────────────────────────────────────
const computeNextSKU = (category, allProducts) => {
  const prefix = SKU_PREFIX[category] || 'PROD';
  let maxNum = 0;
  allProducts.forEach(p => {
    const sku = p.sku || '';
    if (sku.startsWith(prefix + '-')) {
      const n = parseInt(sku.split('-')[1], 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return `${prefix}-${maxNum + 1}`;
};

/* ── Modal ── */
const ProductModal = ({ isOpen, onClose, onSave, product, t, isDarkMode, onShowAlert, allProducts }) => {
  const isEdit = Boolean(product);

  const [formData, setFormData] = useState(() => {
    if (product) {
      return {
        name:     product.name || product.product_name || '',
        sku:      product.sku  || '',
        category: reverseCategoryMap[product.category] || 'Foods',
        status:   product.status || 'unlimited',
        stock:    product.stock  ?? 0,
        price:    product.price  ?? 0,
        image:    product.image  || null,
        file:     null,
      };
    }
    const defaultCatKey = 'food';
    return {
      name: '', sku: computeNextSKU(defaultCatKey, allProducts),
      category: 'Foods', status: 'unlimited',
      stock: 0, price: 0, image: null, file: null,
    };
  });

  const [preview, setPreview]           = useState(getImageUrl(product?.image));
  const [displayPrice, setDisplayPrice] = useState(
    product?.price ? product.price.toLocaleString('id-ID') : ''
  );
  const [fieldErrors, setFieldErrors]   = useState({ name: '', price: '', stock: '', image: '' });
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: '' }));
  };

  // Saat category berubah (mode create): update SKU preview otomatis
  const handleCategoryChange = (catLabel) => {
    const catKey = categoryMap[catLabel] || 'food';
    const newSKU = isEdit ? formData.sku : computeNextSKU(catKey, allProducts);
    setFormData(prev => ({ ...prev, category: catLabel, sku: newSKU }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowedTypes = [
      'image/jpeg','image/jpg','image/png','image/gif','image/webp',
      'image/bmp','image/tiff','image/svg+xml','image/x-icon',
      'image/avif','image/heic','image/heif',
    ];
    if (!allowedTypes.includes(file.type) && !file.type.startsWith('image/')) {
      e.target.value = '';
      onShowAlert({
        type: 'error',
        title:   t.lang === 'EN' ? 'Invalid Format'  : 'Format Tidak Valid',
        message: t.lang === 'EN'
          ? 'Please upload an image file (JPG, PNG, WEBP, GIF, BMP, SVG, HEIC, AVIF, etc.)'
          : 'Silakan upload file gambar (JPG, PNG, WEBP, GIF, BMP, SVG, HEIC, AVIF, dll.)',
        confirmText: 'OK',
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      e.target.value = '';
      onShowAlert({
        type: 'error',
        title:   t.lang === 'EN' ? 'File Too Large' : 'File Terlalu Besar',
        message: t.lang === 'EN'
          ? 'Maximum file size is 10MB.'
          : 'Ukuran file maksimal adalah 10MB.',
        confirmText: 'OK',
      });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setFormData(prev => ({ ...prev, file: file }));
      if (fieldErrors.image) setFieldErrors(prev => ({ ...prev, image: '' }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    onShowAlert({
      type: 'warning',
      title:       t.lang === 'EN' ? 'Remove Image?' : 'Hapus Gambar?',
      message:     t.lang === 'EN'
        ? 'Are you sure you want to remove the product image?'
        : 'Apakah Anda yakin ingin menghapus gambar produk?',
      showCancel:  true,
      confirmText: t.lang === 'EN' ? 'Remove' : 'Hapus',
      cancelText:  t.lang === 'EN' ? 'Cancel' : 'Batal',
      onConfirm: () => {
        setPreview(null);
        setFormData(prev => ({ ...prev, image: null, file: null }));
        if (fileInputRef.current) fileInputRef.current.value = '';
      },
    });
  };

  const handleInternalSave = () => {
    const errs = { name: '', price: '', stock: '', image: '' };
    let hasError = false;
    if (!formData.name.trim()) {
      errs.name = t.alerts?.validation?.product_name_required || 'Product name is required';
      hasError = true;
    }
    if (formData.price <= 0) {
      errs.price = t.alerts?.validation?.price_required || 'Price must be greater than 0';
      hasError = true;
    }
    if (formData.status === 'limited' && formData.stock < 0) {
      errs.stock = t.alerts?.validation?.stock_required || 'Stock cannot be negative';
      hasError = true;
    }
    if (!formData.file && !preview) {
      errs.image = t.alerts?.validation?.image_required || 'Image is required';
      hasError = true;
    }
    if (hasError) { setFieldErrors(errs); return; }
    onSave(formData);
  };

  const isEN        = t.lang === 'EN';
  const isUnlimited = formData.status === 'unlimited';

  return (
    <div className="modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="inventory-modal"
      >
        <div className="inventory-modal-header">
          <h3>{isEdit ? t.inventory.edit_product : t.inventory.add_new_product}</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="inventory-modal-body">
          <form className="inventory-modal-form" noValidate>

            {/* ── Image ── */}
            <div className="input-group">
              <label>{t.inventory.product_image}</label>
              <div
                className={`image-upload-area ${preview ? 'has-preview' : ''} ${fieldErrors.image ? 'input-error' : ''}`}
                onClick={() => !preview && fileInputRef.current?.click()}
              >
                {preview ? (
                  <>
                    <img src={preview} alt="Preview" className="image-preview" />
                    <button type="button" className="image-remove-btn" onClick={handleRemoveImage}>
                      <X size={14} /> {isEN ? 'Remove' : 'Hapus'}
                    </button>
                  </>
                ) : (
                  <div className="image-upload-placeholder">
                    <div className="upload-icon-wrap">
                      <Upload size={22} color={isDarkMode ? 'var(--primary)' : '#007bff'} />
                    </div>
                    <span className="upload-main-text">{t.inventory.click_to_upload}</span>
                    <span className="upload-sub-text">JPG, PNG, WEBP, GIF, BMP, SVG, HEIC, AVIF · max 10MB</span>
                  </div>
                )}
              </div>
              {fieldErrors.image && <span className="field-error">{fieldErrors.image}</span>}
              <input ref={fileInputRef} type="file" accept="image/*"
                style={{ display: 'none' }} onChange={handleImageChange} />
            </div>

            {/* ── Product Name ── */}
            <div className="input-group">
              <label>{t.inventory.product_name_label}</label>
              <div className="input-with-icon">
                <Package size={18} className="input-icon" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => handleChange('name', e.target.value)}
                  placeholder={isEN ? 'Product name' : 'Nama produk'}
                  className={fieldErrors.name ? 'input-error' : ''}
                />
              </div>
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            {/* ── SKU (read-only, auto-generated) ── */}
            <div className="input-group">
              <label>
                SKU
                <span className="sku-auto-label">
                  {isEdit
                    ? (isEN ? '— cannot be changed' : '— tidak bisa diubah')
                    : (isEN ? '— auto-generated'    : '— otomatis')}
                </span>
              </label>
              <div className="input-with-icon">
                <Fingerprint size={18} className="input-icon" />
                <input
                  type="text"
                  value={formData.sku}
                  readOnly
                  tabIndex={-1}
                  className="sku-readonly"
                />
              </div>
            </div>

            {/* ── Category + Status ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="input-group">
                <label>{t.inventory.category_label}</label>
                <div className="input-with-icon">
                  <Tag size={18} className="input-icon" />
                  <select value={formData.category} onChange={e => handleCategoryChange(e.target.value)}>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {t.inventory.categories[cat.toLowerCase()] || cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Status</label>
                <div className="input-with-icon">
                  <ToggleLeft size={18} className="input-icon" />
                  <select value={formData.status} onChange={e => handleChange('status', e.target.value)}>
                    <option value="unlimited">Unlimited</option>
                    <option value="limited">Limited</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ── Stock + Price ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="input-group">
                <label>{t.inventory.stock_label}</label>
                <div className="input-with-icon">
                  <Hash size={18} className="input-icon" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={isUnlimited ? '' : formData.stock}
                    onChange={e => {
                      if (isUnlimited) return;
                      const val = e.target.value.replace(/\D/g, '');
                      handleChange('stock', val ? parseInt(val) : 0);
                    }}
                    placeholder={isUnlimited ? `∞  ${t.inventory.unlimited}` : '0'}
                    disabled={isUnlimited}
                    className={`no-spinner ${isUnlimited ? 'input-disabled' : ''} ${fieldErrors.stock ? 'input-error' : ''}`}
                  />
                </div>
                {fieldErrors.stock && <span className="field-error">{fieldErrors.stock}</span>}
              </div>

              <div className="input-group">
                <label>{t.inventory.price_label}</label>
                <div className="input-with-icon">
                  <BadgeDollarSign size={18} className="input-icon" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={displayPrice}
                    onChange={e => {
                      const raw = e.target.value.replace(/\./g, '');
                      if (/^\d*$/.test(raw)) {
                        const num = parseInt(raw) || 0;
                        handleChange('price', num);
                        setDisplayPrice(num === 0 ? '' : num.toLocaleString('id-ID'));
                      }
                    }}
                    placeholder="0"
                    className={`no-spinner ${fieldErrors.price ? 'input-error' : ''}`}
                  />
                </div>
                {fieldErrors.price && <span className="field-error">{fieldErrors.price}</span>}
              </div>
            </div>

          </form>
        </div>

        <div className="inventory-modal-footer">
          <button className="btn-add btn-full" onClick={handleInternalSave}>
            {isEdit ? t.inventory.edit_product : t.inventory.add_new_product}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ══════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════ */
const InventoryPage = () => {
  const { isDarkMode } = useTheme();
  const [inventory, setInventory]           = useState([]);
  const [loading, setLoading]               = useState(true);
  const [actionLoading, setActionLoading]   = useState(false);
  const [error, setError]                   = useState(null);
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm]         = useState('');
  const [currentPage, setCurrentPage]       = useState(1);
  const [lang, setLangState]                = useState(getLanguage());

  const defaultAlertConfig = {
    isOpen: false, type: 'info', title: '', message: '',
    confirmText: '', cancelText: '', showCancel: false, onConfirm: null,
  };
  const [alertConfig, setAlertConfig] = useState(defaultAlertConfig);
  const showAlert = (cfg) => setAlertConfig({ ...defaultAlertConfig, isOpen: true, ...cfg });
  const closeAlert = () => setAlertConfig(defaultAlertConfig);

  useEffect(() => {
    const fn = () => setLangState(getLanguage());
    window.addEventListener('languageChange', fn);
    return () => window.removeEventListener('languageChange', fn);
  }, []);

  const t = { ...translations[lang], lang };

  useEffect(() => { fetchInventory(); }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      const mapped = data.map(item => ({
        ...item,
        name:     item.product_name,
        category: reverseCategoryMap[item.category] || item.category,
        status:   item.status || 'unlimited',
        sku:      item.sku    || '',
      }));
      setInventory(mapped);
      setError(null);
    } catch {
      setError(t.lang === 'EN'
        ? 'Failed to load inventory. Please try again.'
        : 'Gagal memuat inventaris. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = inventory.filter(item =>
    (selectedCategory === 'All' || item.category === selectedCategory) &&
    (item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
     (item.sku || '').toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const startIdx   = (currentPage - 1) * ROWS_PER_PAGE;
  const pageRows   = filtered.slice(startIdx, startIdx + ROWS_PER_PAGE);

  const goTo                 = (p) => { if (p >= 1 && p <= totalPages) setCurrentPage(p); };
  const handleSearch         = (v) => { setSearchTerm(v);       setCurrentPage(1); };
  const handleCategoryChange = (v) => { setSelectedCategory(v); setCurrentPage(1); };
  const handleAdd            = ()  => { setEditingProduct(null); setIsModalOpen(true); };
  const handleEdit           = (p) => { setEditingProduct(p);   setIsModalOpen(true); };

  const toTitleCase = (str) =>
    str.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const handleSave = async (productData) => {
    try {
      setActionLoading(true);
      const fd = new FormData();
      fd.append('product_name', toTitleCase(productData.name));
      fd.append('category',     categoryMap[productData.category] || productData.category);
      fd.append('status',       productData.status || 'unlimited');
      fd.append('price',        productData.price);
      // Jika unlimited kirim stock 0 — backend simpan, tapi frontend tidak tampilkan
      fd.append('stock', productData.status === 'unlimited' ? 0 : productData.stock);
      if (productData.file) fd.append('image', productData.file);
      // SKU tidak dikirim: backend auto-generate (create) atau tidak berubah (update)

      if (editingProduct) {
        await updateProduct(editingProduct.id, fd);
      } else {
        await createProduct(fd);
      }

      await fetchInventory();
      setIsModalOpen(false);
      showAlert({
        type:        'success',
        title:       t.lang === 'EN' ? 'Success!' : 'Berhasil!',
        message:     t.lang === 'EN'
          ? `Product has been ${editingProduct ? 'updated' : 'created'} successfully.`
          : `Produk telah ${editingProduct ? 'diperbarui' : 'dibuat'} dengan sukses.`,
        confirmText: t.alerts.ok,
      });
    } catch (err) {
      let msg = err.message || 'Failed to save product';
      if (msg.includes('products_product_name_key')) msg = t.alerts.duplicate?.product_name || msg;
      showAlert({ type: 'error', title: t.alerts.error, message: msg, confirmText: t.alerts.ok });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = (id) => {
    showAlert({
      type:        'warning',
      title:       t.lang === 'EN' ? 'Are you sure?' : 'Apakah Anda yakin?',
      message:     t.lang === 'EN' ? "You won't be able to revert this!" : "Anda tidak akan dapat mengembalikan ini!",
      showCancel:  true,
      confirmText: t.lang === 'EN' ? 'Delete' : 'Hapus',
      cancelText:  t.lang === 'EN' ? 'Cancel' : 'Batal',
      onConfirm: async () => {
        closeAlert();
        try {
          setActionLoading(true);
          await deleteProduct(id);
          await fetchInventory();
          showAlert({
            type:        'success',
            title:       t.lang === 'EN' ? 'Deleted!'  : 'Dihapus!',
            message:     t.lang === 'EN' ? 'Product has been deleted.' : 'Produk telah dihapus.',
            confirmText: t.alerts.ok,
          });
        } catch (err) {
          showAlert({ type: 'error', title: t.alerts.error, message: err.message || 'Failed to delete product', confirmText: t.alerts.ok });
        } finally {
          setActionLoading(false);
        }
      },
    });
  };

  const getStockStatus = (stock) => {
    if (stock === 0)  return { color: '#dc2626', label: t.inventory.out_of_stock, tag: 'tag-out' };
    if (stock <= 10)  return { color: '#f97316', label: t.inventory.low_stock,    tag: 'tag-low' };
    return                   { color: '#22c55e', label: '',                        tag: '' };
  };

  return (
    <MainLayout>
      <div className="inventory-container">

        <div className="inventory-header">
          <div className="inventory-title">
            <h2>{t.inventory.inventory_stock_list}</h2>
            <span className="badge-stock">{t.inventory.stock_control}</span>
          </div>
        </div>

        <div className="inventory-controls">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder={t.inventory.search_placeholder + '...'}
              value={searchTerm}
              onChange={e => handleSearch(e.target.value)}
            />
          </div>
          <div className="select-box-native">
            <select value={selectedCategory} onChange={e => handleCategoryChange(e.target.value)}>
              <option value="All">{t.inventory.categories.all}</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{t.inventory.categories[cat.toLowerCase()] || cat}</option>
              ))}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>
          <button className="btn-add" onClick={handleAdd}>
            <Plus size={18} /> {t.inventory.add_new_product}
          </button>
        </div>

        {/* ── Table ── */}
        <div className="card inventory-table-card">
          {loading ? (
            <div className="table-loading-state">
              <Loader2 className="spinner" size={40} />
              <p>{t.lang === 'EN' ? 'Loading inventory...' : 'Memuat inventaris...'}</p>
            </div>
          ) : error ? (
            <div className="table-error-state">
              <AlertCircle size={40} color="#dc2626" />
              <p>{error}</p>
              <button className="btn-retry" onClick={fetchInventory}>
                {t.lang === 'EN' ? 'Retry' : 'Coba Lagi'}
              </button>
            </div>
          ) : (
            <div className="inventory-table-scroll">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th className="col-no">No</th>
                    <th className="col-sku">SKU</th>
                    <th className="col-name">{t.inventory.table.product_name}</th>
                    <th className="col-category">{t.inventory.table.category}</th>
                    <th className="col-stock">{t.inventory.table.current_stock}</th>
                    <th className="col-price">{t.inventory.table.price}</th>
                    <th className="col-date">{t.inventory.table.last_updated}</th>
                    <th className="col-actions">{t.inventory.table.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="td-empty">
                        {t.lang === 'EN' ? 'No products found.' : 'Produk tidak ditemukan.'}
                      </td>
                    </tr>
                  ) : (
                    pageRows.map((item, index) => {
                      const stockStatus = getStockStatus(item.stock);
                      const imgSrc      = getImageUrl(item.image, item.updated_at || item.created_at);
                      const isUnlimited = (item.status || 'unlimited') === 'unlimited';

                      return (
                        <tr key={item.id}>
                          <td className="col-no td-muted">{startIdx + index + 1}</td>

                          <td className="col-sku">
                            <span className="sku-txt">{item.sku || '-'}</span>
                          </td>

                          <td className="col-name">
                            <div className="product-cell">
                              {imgSrc
                                ? <img src={imgSrc} alt="" className="table-product-img" />
                                : <div className="table-product-img-placeholder" />}
                              <span className="product-name-txt">{item.name}</span>
                            </div>
                          </td>

                          <td className="col-category">
                            <span className={`category-badge cat-${item.category.toLowerCase()}`}>
                              {t.inventory.categories[item.category.toLowerCase()] || item.category}
                            </span>
                          </td>

                          {/* Stock: unlimited → badge hijau ∞, limited → angka + indikator */}
                          <td className="col-stock">
                            {isUnlimited ? (
                              <span className="stock-badge-unlimited">∞ {t.inventory.unlimited}</span>
                            ) : (
                              <div className="stock-status">
                                <div className="status-dot" style={{ backgroundColor: stockStatus.color }} />
                                <span className="stock-units">{item.stock} {t.inventory.portion}</span>
                                {stockStatus.label && (
                                  <span className={`stock-tag ${stockStatus.tag}`}>{stockStatus.label}</span>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="col-price">
                            <span className="price-txt">{formatRupiah(item.price)}</span>
                          </td>

                          <td className="col-date">
                            <div className="date-cell">
                              <span className="login-date">
                                {(() => {
                                  const raw = item.updated_at || item.created_at;
                                  if (!raw) return '-';
                                  const m = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/);
                                  return m ? `${m[3]}-${m[2]}-${m[1]}` : '-';
                                })()}
                              </span>
                              <span className="login-time">
                                {(() => {
                                  const raw = item.updated_at || item.created_at;
                                  if (!raw) return '-';
                                  const m = String(raw).match(/[T ](\d{2}):(\d{2})/);
                                  return m ? `${m[1]}:${m[2]}` : '-';
                                })()}
                              </span>
                            </div>
                          </td>

                          <td className="col-actions">
                            <div className="action-btns">
                              <button className="action-icon-btn" onClick={() => handleEdit(item)} disabled={actionLoading}>
                                <Edit2 size={18} />
                              </button>
                              <button className="action-icon-btn delete" onClick={() => handleDelete(item.id)} disabled={actionLoading}>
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
          )}

          <div className="pagination">
            <div className="pagination-info">
              {t.lang === 'EN' ? 'Showing' : 'Menampilkan'}{' '}
              {filtered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + ROWS_PER_PAGE, filtered.length)}{' '}
              {t.general.of} {filtered.length}{' '}
              {t.lang === 'EN' ? 'products' : 'produk'}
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
                  <button key={p} className={`page-btn ${currentPage === p ? 'page-btn-active' : ''}`} onClick={() => goTo(p)}>
                    {p}
                  </button>
                ));
              })()}
              <button className="page-btn" onClick={() => goTo(currentPage + 1)} disabled={currentPage === totalPages}>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>

      </div>

      <ProductModal
        key={isModalOpen ? (editingProduct?.id || 'new') : 'closed'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        product={editingProduct}
        t={t}
        isDarkMode={isDarkMode}
        onShowAlert={showAlert}
        allProducts={inventory}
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

export default InventoryPage;