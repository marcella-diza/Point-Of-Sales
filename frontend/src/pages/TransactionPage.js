import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { Search, Plus, Minus, Trash2, ShoppingCart, X, Banknote, QrCode, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './TransactionPage.css';

const productsData = [
  { id: 1,  name: 'Nasi Goreng Spesial', price: 25000, stock: 45,  category: 'Makanan' },
  { id: 2,  name: 'Mie Ayam Bakso',      price: 20000, stock: 32,  category: 'Makanan' },
  { id: 3,  name: 'Sate Ayam',           price: 30000, stock: 54,  category: 'Makanan' },
  { id: 4,  name: 'Es Teh Manis',        price: 5000,  stock: 120, category: 'Minuman' },
  { id: 5,  name: 'Jus Alpukat',         price: 15000, stock: 28,  category: 'Minuman' },
  { id: 6,  name: 'Es Jeruk',            price: 8000,  stock: 40,  category: 'Minuman' },
  { id: 7,  name: 'Keripik Tempe',       price: 10000, stock: 15,  category: 'Snack'   },
  { id: 8,  name: 'Kacang Goreng',       price: 5000,  stock: 22,  category: 'Snack'   },
  { id: 9,  name: 'Pudding Cokelat',     price: 15000, stock: 10,  category: 'Desert'  },
  { id: 10, name: 'Es Krim Vanila',      price: 12000, stock: 50,  category: 'Desert'  },
];

const categories = ['All', 'Makanan', 'Minuman', 'Snack', 'Desert'];
const PAYMENT_METHODS = ['Cash', 'QRIS'];

const formatRupiah = (value) => 'Rp ' + Math.floor(value).toLocaleString('id-ID');

const CAT_CLASS = {
  Makanan: 'cat-makanan',
  Minuman: 'cat-minuman',
  Snack:   'cat-snack',
  Desert:  'cat-desert',
};

/* ── Payment Modal ── */
const PaymentModal = ({ isOpen, onClose, onConfirm, cart, subtotal, tax, total }) => {
  const [method,       setMethod]       = useState('Cash');
  const [amountStr,    setAmountStr]    = useState('');
  const [customerName, setCustomerName] = useState('');

  if (!isOpen) return null;

  const paid   = parseInt(amountStr.replace(/\D/g, '')) || 0;
  const change = paid - total;
  const canPay = (method === 'QRIS' || paid >= total) && customerName.trim() !== '';

  const handleAmountChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    setAmountStr(raw ? parseInt(raw).toLocaleString('id-ID') : '');
  };

  const handleConfirm = () => {
    if (!canPay) return;
    onConfirm({ method, paid, change, customerName });
    setAmountStr('');
    setMethod('Cash');
    setCustomerName('');
  };

  const handleClose = () => {
    setAmountStr('');
    setMethod('Cash');
    setCustomerName('');
    onClose();
  };

  return (
    <div className="modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="pay-modal"
      >
        {/* Header */}
        <div className="pay-modal-header">
          <h3>Payment Order</h3>
          <button className="icon-btn" onClick={handleClose}><X size={20} /></button>
        </div>

        <div className="pay-modal-body">
          {/* Left: order summary */}
          <div className="pay-left">
            <p className="pay-section-label">Order Summary</p>

            <div className="pay-items-list">
              {cart.map(item => (
                <div key={item.id} className="pay-item-row">
                  <div className="pay-item-img" />
                  <div className="pay-item-info">
                    <span className="pay-item-name">{item.name}</span>
                    <span className="pay-item-sub">{formatRupiah(item.price)} × {item.qty}</span>
                  </div>
                  <span className="pay-item-total">{formatRupiah(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="pay-divider" />

            <div className="pay-summary-row">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="pay-summary-row">
              <span>Tax (10%)</span>
              <span>{formatRupiah(tax)}</span>
            </div>
            <div className="pay-summary-row pay-total-row">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>

          {/* Divider */}
          <div className="pay-col-divider" />

          {/* Right: payment inputs */}
          <div className="pay-right">
            <p className="pay-section-label">Payment Details</p>

            {/* Payment method */}
            <div className="pay-input-group">
              <label>Payment Method</label>
              <div className="pay-method-btns">
                {PAYMENT_METHODS.map(m => (
                  <button
                    key={m}
                    className={`pay-method-btn ${method === m ? 'active' : ''}`}
                    onClick={() => setMethod(m)}
                  >
                    {m === 'Cash' && <Banknote size={15} />}
                    {m === 'QRIS' && <QrCode size={15} />}
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount paid — only for Cash */}
            {method === 'Cash' && (
              <>
                <div className="pay-input-group">
                  <label>Amount Paid</label>
                  <div className="pay-amount-wrap">
                    <span className="pay-rp-prefix">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={amountStr}
                      onChange={handleAmountChange}
                      className={paid > 0 && !canPay ? 'input-error' : ''}
                    />
                  </div>
                  {paid > 0 && !canPay && (
                    <span className="pay-error-hint">
                      Amount is less than total by {formatRupiah(total - paid)}
                    </span>
                  )}
                </div>

                <div className="pay-input-group">
                  <label>Change</label>
                  <div className={`pay-change-box ${canPay && paid > 0 ? 'has-change' : ''}`}>
                    <span>{canPay && paid > 0 ? formatRupiah(change) : 'Rp 0'}</span>
                  </div>
                </div>
              </>
            )}

            {/* QRIS info */}
            {method === 'QRIS' && (
              <div className="pay-qris-info">
                <div className="qris-icon">
                  <QrCode size={28} color="#007bff" />
                </div>
                <p>Scan QRIS to complete payment</p>
                <span>{formatRupiah(total)}</span>
              </div>
            )}

            {/* ── Nama Pemesan — selalu tampil di bawah ── */}
            <div className="pay-input-group">
              <label>Customer Name</label>
              <div className="pay-name-wrap">
                <User size={15} className="pay-name-icon" />
                <input
                  type="text"
                  placeholder="Input Customer Name"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                />
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="pay-modal-footer">
          <button className="btn-close-pay" onClick={handleClose}>Close</button>
          <button
            className="btn-confirm-pay"
            disabled={!canPay}
            onClick={handleConfirm}
          >
            Confirm Payment
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Success Toast ── */
const SuccessToast = ({ show }) => (
  <AnimatePresence>
    {show && (
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="success-toast"
      >
        ✓ Payment successful!
      </motion.div>
    )}
  </AnimatePresence>
);

/* ── Main Page ── */
const TransactionPage = () => {
  const [searchTerm,       setSearchTerm]       = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart,             setCart]             = useState([]);
  const [payModalOpen,     setPayModalOpen]     = useState(false);
  const [showToast,        setShowToast]        = useState(false);

  const filteredProducts = productsData.filter(p =>
    (selectedCategory === 'All' || p.category === selectedCategory) &&
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) return { ...item, qty: Math.max(1, item.qty + delta) };
      return item;
    }));
  };

  const removeFromCart = (id) => setCart(cart.filter(item => item.id !== id));

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const tax      = subtotal * 0.1;
  const total    = subtotal + tax;

  const handleConfirmPayment = () => {
    setPayModalOpen(false);
    setCart([]);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <MainLayout>
      <div className="transaction-container">

        {/* ── Left: Product Panel ── */}
        <div className="product-section">
          <div className="tx-header">
            <h2>Transaction</h2>
            <span className="badge-tx">NEW ORDER</span>
          </div>

          <div className="tx-search">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="category-tags">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-tag ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="product-grid">
            {filteredProducts.map(product => (
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={product.id}
                className="product-card"
                onClick={() => addToCart(product)}
              >
                <div className="product-image">
                  <div className="product-img-placeholder" />
                </div>
                <div className="product-info">
                  <span className={`prod-cat-badge ${CAT_CLASS[product.category] || ''}`}>
                    {product.category}
                  </span>
                  <h4>{product.name}</h4>
                  <div className="product-meta">
                    <span className="price">{formatRupiah(product.price)}</span>
                    <span className="stock">Stock: {product.stock}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Right: Cart Panel ── */}
        <div className="cart-sidebar">
          <div className="cart-header">
            <h3>Current Order</h3>
            <ShoppingCart size={20} color="#007bff" />
          </div>

          <div className="cart-items">
            <AnimatePresence>
              {cart.map(item => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  key={item.id}
                  className="cart-item"
                >
                  <div className="item-img" />
                  <div className="item-details">
                    <h5>{item.name}</h5>
                    <span className="item-price">{formatRupiah(item.price * item.qty)}</span>
                    <span className="item-unit">{formatRupiah(item.price)} / item</span>
                  </div>
                  <div className="item-qty">
                    <button className="qty-btn" onClick={() => updateQty(item.id, -1)}>
                      <Minus size={12} />
                    </button>
                    <span className="qty-num">{item.qty}</span>
                    <button className="qty-btn" onClick={() => updateQty(item.id, 1)}>
                      <Plus size={12} />
                    </button>
                    <button className="qty-btn qty-btn-delete" onClick={() => removeFromCart(item.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {cart.length === 0 && (
              <div className="cart-empty">
                <ShoppingCart size={32} color="#dee2e6" />
                <p>No items in cart</p>
                <span>Click a product to add it</span>
              </div>
            )}
          </div>

          <div className="cart-footer">
            <div className="summary-line">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="summary-line">
              <span>Tax (10%)</span>
              <span>{formatRupiah(tax)}</span>
            </div>
            <div className="summary-line total">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
            <button
              className="btn-pay"
              disabled={cart.length === 0}
              onClick={() => setPayModalOpen(true)}
            >
              <ShoppingCart size={18} />
              Proceed to Payment
            </button>
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        onConfirm={handleConfirmPayment}
        cart={cart}
        subtotal={subtotal}
        tax={tax}
        total={total}
      />

      <SuccessToast show={showToast} />
    </MainLayout>
  );
};

export default TransactionPage;