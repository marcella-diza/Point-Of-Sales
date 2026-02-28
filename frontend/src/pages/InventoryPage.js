import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { Search, Plus, ChevronDown, ChevronLeft, ChevronRight, Edit2, Trash2, X, Upload, Loader2, AlertCircle, Package, Tag, Hash, BadgeDollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { getProducts, createProduct, updateProduct, deleteProduct, IMAGE_BASE_URL } from '../services/api';
import Swal from 'sweetalert2';
import './InventoryPage.css';

const ROWS_PER_PAGE = 5;

const categories = ['Foods', 'Drinks', 'Snacks', 'Desserts'];

const categoryMap = {
  'Foods': 'food',
  'Drinks': 'drink',
  'Snacks': 'snack',
  'Desserts': 'dessert'
};

const reverseCategoryMap = {
  'food': 'Foods',
  'drink': 'Drinks',
  'snack': 'Snacks',
  'dessert': 'Desserts'
};

const formatRupiah = (value) => 'Rp ' + Number(value).toLocaleString('id-ID');

/* Helper to normalize product image URLs */
const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const cleanPath = path.replace(/^\/?uploads\/products\//, '');
  return `${IMAGE_BASE_URL}/${cleanPath}`;
};

/* ── Modal ── */
const ProductModal = ({ isOpen, onClose, onSave, product }) => {
  const [formData, setFormData] = useState(
    product || { name: '', category: 'Foods', stock: 0, price: 0, image: null, file: null }
  );
  const [preview, setPreview] = useState(
    getImageUrl(product?.image)
  );
  const [displayPrice, setDisplayPrice] = useState(
    product?.price ? product.price.toLocaleString('id-ID') : ''
  );
  const fileInputRef = useRef(null);

  const isFormValid = 
    formData.name.trim() !== '' && 
    formData.price > 0 && 
    formData.category !== '' &&
    preview !== null;

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('Maximum file size is 10MB');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setFormData(prev => ({ ...prev, file: file }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreview(null);
    setFormData(prev => ({ ...prev, image: null, file: null }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="modal-content"
      >
        <div className="modal-header">
          <h3>{product ? 'Edit Product' : 'Add New Product'}</h3>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body">
          <form className="modal-form">
            <div className="input-group">
              <label>Product Image</label>
              <div
                className={`image-upload-area ${preview ? 'has-preview' : ''}`}
                onClick={() => !preview && fileInputRef.current?.click()}
              >
                {preview ? (
                  <>
                    <img src={preview} alt="Preview" className="image-preview" />
                    <button
                      type="button"
                      className="image-remove-btn"
                      onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}
                    >
                      <X size={14} /> Remove
                    </button>
                  </>
                ) : (
                  <div className="image-upload-placeholder">
                    <div className="upload-icon-wrap">
                      <Upload size={22} color="#007bff" />
                    </div>
                    <span className="upload-main-text">Click to upload image</span>
                    <span className="upload-sub-text">PNG, JPG, WEBP max 10MB</span>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageChange}
              />
            </div>

            <div className="input-group">
              <label>Product Name</label>
              <div className="input-with-icon">
                <Package size={18} className="input-icon" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="product name"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Category</label>
              <div className="input-with-icon">
                <Tag size={18} className="input-icon" />
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="input-group">
                <label>Stock</label>
                <div className="input-with-icon">
                  <Hash size={18} className="input-icon" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formData.stock}
                    onChange={e => {
                      const val = e.target.value.replace(/\D/g, '');
                      setFormData({ ...formData, stock: val ? parseInt(val) : 0 });
                    }}
                    className="no-spinner"
                  />
                </div>
              </div>
              <div className="input-group">
                <label>Price (Rp)</label>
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
                        setFormData({ ...formData, price: num });
                        setDisplayPrice(num === 0 ? '' : num.toLocaleString('id-ID'));
                      }
                    }}
                    placeholder="0"
                    className="no-spinner"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="modal-footer">
          <button 
            className={`btn-add btn-full ${!isFormValid ? 'btn-disabled' : ''}`} 
            onClick={() => isFormValid && onSave(formData)}
            disabled={!isFormValid}
          >
            {product ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Page ── */
const InventoryPage = () => {
  const [inventory, setInventory]               = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [actionLoading, setActionLoading]       = useState(false);
  const [error, setError]                       = useState(null);
  const [isModalOpen, setIsModalOpen]           = useState(false);
  const [editingProduct, setEditingProduct]     = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm]             = useState('');
  const [currentPage, setCurrentPage]           = useState(1);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      const mapped = data.map(item => ({
        ...item,
        name: item.product_name,
        category: reverseCategoryMap[item.category] || item.category
      }));
      setInventory(mapped);
      setError(null);
    } catch (err) {
      setError('Failed to load inventory. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = inventory.filter(item =>
    (selectedCategory === 'All' || item.category === selectedCategory) &&
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const startIdx   = (currentPage - 1) * ROWS_PER_PAGE;
  const pageRows   = filtered.slice(startIdx, startIdx + ROWS_PER_PAGE);

  const goTo = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handleSearch = (val) => { setSearchTerm(val); setCurrentPage(1); };
  const handleCategoryChange = (val) => { setSelectedCategory(val); setCurrentPage(1); };

  const handleAdd  = () => { setEditingProduct(null); setIsModalOpen(true); };
  const handleEdit = (product) => { setEditingProduct(product); setIsModalOpen(true); };

  const toTitleCase = (str) => {
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const handleSave = async (productData) => {
    try {
      setActionLoading(true);
      const formData = new FormData();
      formData.append('product_name', toTitleCase(productData.name));
      formData.append('category', categoryMap[productData.category] || productData.category);
      formData.append('price', productData.price);
      formData.append('stock', productData.stock);
      if (productData.file) {
        formData.append('image', productData.file);
      }

      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await createProduct(formData);
      }
      
      await fetchInventory();
      setIsModalOpen(false);

      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: `Product has been ${editingProduct ? 'updated' : 'created'} successfully.`,
        showConfirmButton: false,
        timer: 1500,
        background: '#fff',
        iconColor: '#22c55e',
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: err.message || 'Failed to save product',
        confirmButtonColor: '#007bff'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        setActionLoading(true);
        await deleteProduct(id);
        await fetchInventory();
        
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Product has been deleted.',
          showConfirmButton: false,
          timer: 1500
        });
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: err.message || 'Failed to delete product',
          confirmButtonColor: '#007bff'
        });
      } finally {
        setActionLoading(false);
      }
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { color: '#dc2626', label: 'OUT OF STOCK', tag: 'tag-out' };
    if (stock <= 10)  return { color: '#f97316', label: 'LOW STOCK',    tag: 'tag-low' };
    return { color: '#22c55e', label: '', tag: '' };
  };

  return (
    <MainLayout>
      <div className="inventory-container">

        <div className="inventory-header">
          <div className="inventory-title">
            <h2>Inventory &amp; Stock List</h2>
            <span className="badge-stock">STOCK CONTROL</span>
          </div>
        </div>

        <div className="inventory-controls">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by product name..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <div className="select-box-native">
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>

          <button className="btn-add" onClick={handleAdd}>
            <Plus size={18} /> Add New Product
          </button>
        </div>

        {/* ── Table card ── */}
        <div className="card inventory-table-card">
          {loading ? (
            <div className="table-loading-state">
              <Loader2 className="spinner" size={40} />
              <p>Loading inventory...</p>
            </div>
          ) : error ? (
            <div className="table-error-state">
              <AlertCircle size={40} color="#dc2626" />
              <p>{error}</p>
              <button className="btn-retry" onClick={fetchInventory}>Retry</button>
            </div>
          ) : (
            /* ── Scroll wrapper (same pattern as ReportPage) ── */
            <div className="inventory-table-scroll">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th className="col-no">No</th>
                    <th className="col-name">Product Name</th>
                    <th className="col-category">Category</th>
                    <th className="col-stock">Current Stock</th>
                    <th className="col-price">Price</th>
                    <th className="col-date">Last Updated</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="td-empty">No products found.</td>
                    </tr>
                  ) : (
                    pageRows.map((item, index) => {
                      const status = getStockStatus(item.stock);
                      const imgSrc = getImageUrl(item.image);

                      return (
                        <tr key={item.id}>
                          <td className="col-no td-muted">{startIdx + index + 1}</td>

                          <td className="col-name">
                            <div className="product-cell">
                              {imgSrc ? (
                                <img src={imgSrc} alt="" className="table-product-img" />
                              ) : (
                                <div className="table-product-img-placeholder" />
                              )}
                              <span className="product-name-txt">{item.name}</span>
                            </div>
                          </td>

                          <td className="col-category">
                            <span className={`category-badge cat-${item.category.toLowerCase()}`}>
                              {item.category}
                            </span>
                          </td>

                          <td className="col-stock">
                            <div className="stock-status">
                              <div className="status-dot" style={{ backgroundColor: status.color }} />
                              <span className="stock-units">{item.stock} portion</span>
                              {status.label && (
                                <span className={`stock-tag ${status.tag}`}>{status.label}</span>
                              )}
                            </div>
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
                                  const match = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/);
                                  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
                                  return '-';
                                })()}
                              </span>
                              <span className="login-time">
                                {(() => {
                                  const raw = item.updated_at || item.created_at;
                                  if (!raw) return '-';
                                  const match = String(raw).match(/[T ](\d{2}):(\d{2})/);
                                  if (match) return `${match[1]}:${match[2]}`;
                                  return '-';
                                })()}
                              </span>
                            </div>
                          </td>

                          <td className="col-actions">
                            <div className="action-btns">
                              <button 
                                className="action-icon-btn" 
                                onClick={() => handleEdit(item)}
                                disabled={actionLoading}
                              >
                                <Edit2 size={16} />
                              </button>
                              <button 
                                className="action-icon-btn delete" 
                                onClick={() => handleDelete(item.id)}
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
            </div>
          )}

          <div className="pagination">
            <div className="pagination-info">
              Showing {filtered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + ROWS_PER_PAGE, filtered.length)} of {filtered.length} products
            </div>
            <div className="pagination-btns">
              <button
                className="page-btn"
                onClick={() => goTo(currentPage - 1)}
                disabled={currentPage === 1}
              >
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

              <button
                className="page-btn"
                onClick={() => goTo(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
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
      />
    </MainLayout>
  );
};

export default InventoryPage;