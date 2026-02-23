import React, { useState, useRef } from 'react';
import MainLayout from '../layouts/MainLayout';
import { Search, Plus, ChevronDown, ChevronLeft, ChevronRight, Edit2, Trash2, X, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import './InventoryPage.css';

const ROWS_PER_PAGE = 5;

const categories = ['Makanan', 'Minuman', 'Snack', 'Desert'];

const initialInventory = [
  { id: 1,  name: 'Nasi Goreng Spesial', category: 'Makanan', stock: 142, price: 25000, image: null },
  { id: 2,  name: 'Es Teh Manis',        category: 'Minuman', stock: 8,   price: 5000,  image: null },
  { id: 3,  name: 'Keripik Tempe',       category: 'Snack',   stock: 28,  price: 10000, image: null },
  { id: 4,  name: 'Pudding Cokelat',     category: 'Desert',  stock: 0,   price: 15000, image: null },
  { id: 5,  name: 'Sate Ayam',           category: 'Makanan', stock: 54,  price: 30000, image: null },
  { id: 6,  name: 'Mie Ayam Bakso',      category: 'Makanan', stock: 37,  price: 20000, image: null },
  { id: 7,  name: 'Jus Alpukat',         category: 'Minuman', stock: 22,  price: 15000, image: null },
  { id: 8,  name: 'Kacang Goreng',       category: 'Snack',   stock: 5,   price: 5000,  image: null },
  { id: 9,  name: 'Es Krim Vanila',      category: 'Desert',  stock: 50,  price: 12000, image: null },
  { id: 10, name: 'Es Jeruk',            category: 'Minuman', stock: 0,   price: 8000,  image: null },
];

const formatRupiah = (value) => 'Rp ' + value.toLocaleString('id-ID');

/* ── Modal ── */
const ProductModal = ({ isOpen, onClose, onSave, product }) => {
  const [formData, setFormData] = useState(
    product || { name: '', category: 'Makanan', stock: 0, price: 0, image: null }
  );
  const [preview, setPreview] = useState(product?.image || null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setFormData(prev => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreview(null);
    setFormData(prev => ({ ...prev, image: null }));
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
                    <span className="upload-sub-text">PNG, JPG, WEBP up to 5MB</span>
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
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Nasi Goreng"
              />
            </div>

            <div className="input-group">
              <label>Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="input-group">
                <label>Stock</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="input-group">
                <label>Price (Rp)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          </form>
        </div>

        <div className="modal-footer">
          <button className="btn-add btn-full" onClick={() => onSave(formData)}>
            {product ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Page ── */
const InventoryPage = () => {
  const [inventory, setInventory]               = useState(initialInventory);
  const [isModalOpen, setIsModalOpen]           = useState(false);
  const [editingProduct, setEditingProduct]     = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm]             = useState('');
  const [currentPage, setCurrentPage]           = useState(1);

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

  const handleSave = (product) => {
    if (editingProduct) {
      setInventory(inventory.map(p => p.id === product.id ? product : p));
    } else {
      setInventory([...inventory, { ...product, id: Date.now() }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setInventory(inventory.filter(p => p.id !== id));
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { color: '#dc2626', label: 'OUT OF STOCK', tag: 'tag-out' };
    if (stock < 10)  return { color: '#f97316', label: 'LOW STOCK',    tag: 'tag-low' };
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

        <div className="card inventory-table-card">
          <table className="inventory-table">
            <thead>
              <tr>
                <th className="col-no">No</th>
                <th className="col-name">Product Name</th>
                <th className="col-category">Category</th>
                <th className="col-stock">Current Stock</th>
                <th className="col-price">Unit Price</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((item, index) => {
                const status = getStockStatus(item.stock);
                return (
                  <tr key={item.id}>
                    <td className="col-no td-muted">{startIdx + index + 1}</td>

                    <td className="col-name">
                      <span className="product-name-txt">{item.name}</span>
                    </td>

                    <td className="col-category">
                      <span className={`category-badge cat-${item.category.toLowerCase()}`}>
                        {item.category}
                      </span>
                    </td>

                    <td className="col-stock">
                      <div className="stock-status">
                        <div className="status-dot" style={{ backgroundColor: status.color }} />
                        <span className="stock-units">{item.stock} units</span>
                        {status.label && (
                          <span className={`stock-tag ${status.tag}`}>{status.label}</span>
                        )}
                      </div>
                    </td>

                    <td className="col-price">
                      <span className="price-txt">{formatRupiah(item.price)}</span>
                    </td>

                    <td className="col-actions">
                      <div className="action-btns">
                        <button className="action-icon-btn" onClick={() => handleEdit(item)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="action-icon-btn delete" onClick={() => handleDelete(item.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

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

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-btn ${currentPage === p ? 'page-btn-active' : ''}`}
                  onClick={() => goTo(p)}
                >
                  {p}
                </button>
              ))}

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
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        product={editingProduct}
      />
    </MainLayout>
  );
};

export default InventoryPage;