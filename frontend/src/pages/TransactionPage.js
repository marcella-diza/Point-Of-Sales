import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { Search, Plus, Minus, Trash2, ShoppingCart, X, Banknote, QrCode, User, Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getProducts, createTransaction, IMAGE_BASE_URL } from '../services/api';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './TransactionPage.css';

const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const cleanPath = path.replace(/^\/?uploads\/products\//, '');
  return `${IMAGE_BASE_URL}/${cleanPath}`;
};

const categories = ['All', 'Foods', 'Drinks', 'Snacks', 'Desserts'];
const PAYMENT_METHODS = ['Cash', 'QRIS'];

const CAT_MAP = {
  food: 'Foods',
  drink: 'Drinks',
  snack: 'Snacks',
  dessert: 'Desserts'
};

const getCatLabel = (uiCategory, t) => {
  const map = {
    'Foods':    t.transaction.categories.foods,
    'Drinks':   t.transaction.categories.drinks,
    'Snacks':   t.transaction.categories.snacks,
    'Desserts': t.transaction.categories.desserts,
  };
  return map[uiCategory] || uiCategory;
};

const toTitleCase = (str) => {
  if (!str) return '';
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const formatRupiah = (value) => 'Rp ' + Math.floor(value || 0).toLocaleString('id-ID');

const CAT_CLASS = {
  Foods: 'cat-makanan',
  Drinks: 'cat-minuman',
  Snacks:   'cat-snack',
  Desserts:  'cat-desert',
};

/* ── Payment Modal ── */
const PaymentModal = ({ isOpen, onClose, onConfirm, cart, subtotal, tax, total, isProcessing, t, isDarkMode }) => {
  const [method,       setMethod]       = useState('Cash');
  const [amountStr,    setAmountStr]    = useState('');
  const [customerName, setCustomerName] = useState('');

  if (!isOpen) return null;

  const paid   = parseInt(amountStr.replace(/\D/g, '')) || 0;
  const change = paid - total;
  const isAmountSufficient = method === 'QRIS' || paid >= total;
  const canPay = isAmountSufficient && customerName.trim() !== '';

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
        <div className="pay-modal-header">
          <h3>{t.transaction.payment_order}</h3>
          <button className="icon-btn" onClick={handleClose}><X size={20} /></button>
        </div>

        <div className="pay-modal-body">
          {/* Left: order summary */}
          <div className="pay-left">
            <p className="pay-section-label">{t.transaction.order_summary}</p>
            <div className="pay-items-list">
              {cart.map(item => (
                <div key={item.id} className="pay-item-row">
                  <div className="pay-item-img">
                    {item.image ? (
                      <img src={getImageUrl(item.image)} alt={item.name} />
                    ) : (
                      <div className="product-img-placeholder" />
                    )}
                  </div>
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
              <span>{t.transaction.subtotal}</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="pay-summary-row">
              <span>{t.transaction.tax} (10%)</span>
              <span>{formatRupiah(tax)}</span>
            </div>
            <div className="pay-summary-row pay-total-row">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>

          <div className="pay-col-divider" />

          {/* Right: payment inputs */}
          <div className="pay-right">
            <p className="pay-section-label">{t.transaction.payment_details}</p>

            <div className="pay-input-group">
              <label>{t.transaction.payment_method}</label>
              <div className="pay-method-btns">
                {['Cash', 'QRIS'].map(m => (
                  <button
                    key={m}
                    className={`pay-method-btn ${method === m ? 'active' : ''}`}
                    onClick={() => setMethod(m)}
                  >
                    {m === 'Cash' && <Banknote size={15} />}
                    {m === 'QRIS' && <QrCode size={15} />}
                    {m === 'Cash' ? t.transaction.methods.cash : t.transaction.methods.qris}
                  </button>
                ))}
              </div>
            </div>

            {method === 'Cash' && (
              <>
                <div className="pay-input-group">
                  <label>{t.transaction.amount_paid}</label>
                  <div className="pay-amount-wrap">
                    <span className="pay-rp-prefix">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={amountStr}
                      onChange={handleAmountChange}
                      className={paid > 0 && !isAmountSufficient ? 'input-error' : ''}
                    />
                  </div>
                  {paid > 0 && !isAmountSufficient && (
                    <span className="pay-error-hint">
                      Amount is less than total by {formatRupiah(total - paid)}
                    </span>
                  )}
                </div>
                <div className="pay-input-group">
                  <label>{t.transaction.change}</label>
                  <div className={`pay-change-box ${isAmountSufficient && paid > 0 ? 'has-change' : ''}`}>
                    <span>{isAmountSufficient && paid > 0 ? formatRupiah(change) : 'Rp 0'}</span>
                  </div>
                </div>
              </>
            )}

            {method === 'QRIS' && (
              <div className="pay-qris-info">
                <div className="qris-icon">
                  <QrCode size={28} color={isDarkMode ? 'var(--primary)' : '#007bff'} />
                </div>
                <p>{t.transaction.scan_qris}</p>
                <span>{formatRupiah(total)}</span>
              </div>
            )}

            <div className="pay-input-group">
              <label>{t.transaction.customer_name}</label>
              <div className="pay-name-wrap">
                <User size={15} className="pay-name-icon" />
                <input
                  type="text"
                  placeholder={t.transaction.input_customer_name}
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pay-modal-footer">
          <button className="btn-close-pay" onClick={handleClose}>{t.transaction.close}</button>
          <button
            className="btn-confirm-pay"
            disabled={!canPay || isProcessing}
            onClick={handleConfirm}
          >
            {isProcessing ? <Loader2 className="animate-spin" size={18} /> : t.transaction.confirm_payment}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Receipt Modal ── */
const ReceiptModal = ({ isOpen, onClose, data, t }) => {
  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay receipt-overlay">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="receipt-modal-container"
      >
        <div className="receipt-paper" id="printable-receipt">
          <div className="receipt-header">
            <h3>POS ANTIGRAVITY</h3>
            <p>E-Mart Tower, Lantai 10</p>
            <p>Jakarta, Indonesia</p>
            <div className="receipt-divider-thick" />
          </div>

          <div className="receipt-info">
            <div className="info-row">
              <span>{t.lang === 'EN' ? 'Date' : 'Tanggal'}:</span>
              <span>{data.date}</span>
            </div>
            <div className="info-row">
              <span>{t.transaction.customer_name}:</span>
              <span>{data.customerName}</span>
            </div>
            <div className="info-row">
              <span>{t.transaction.payment_method}:</span>
              <span>{data.method}</span>
            </div>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-items">
            {data.items.map((item, idx) => (
              <div key={idx} className="receipt-item">
                <div className="item-name-qty">
                  <span className="receipt-item-name">{item.name}</span>
                  <span>x{item.qty}</span>
                </div>
                <div className="item-price-row">
                  <span>{formatRupiah(item.price)}</span>
                  <span>{formatRupiah(item.price * item.qty)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="receipt-divider" />

          <div className="receipt-totals">
            <div className="total-row">
              <span>{t.transaction.subtotal}</span>
              <span>{formatRupiah(data.subtotal)}</span>
            </div>
            <div className="total-row">
              <span>{t.transaction.tax} (10%)</span>
              <span>{formatRupiah(data.tax)}</span>
            </div>
            <div className="total-row grand-total">
              <span>TOTAL</span>
              <span>{formatRupiah(data.total)}</span>
            </div>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-payments">
            <div className="info-row">
              <span>{t.transaction.amount_paid}</span>
              <span>{formatRupiah(data.paid)}</span>
            </div>
            <div className="info-row">
              <span>{t.transaction.change}</span>
              <span>{formatRupiah(data.change)}</span>
            </div>
          </div>

          <div className="receipt-footer">
            <div className="receipt-divider-thick" />
            <p>{t.lang === 'EN' ? 'Thank You For Your Purchase!' : 'Terima Kasih Atas Pembelian Anda!'}</p>
            <p>{t.lang === 'EN' ? 'Please come again' : 'Datang kembali ya'}</p>
          </div>
        </div>

        <div className="receipt-actions">
          <button className="btn-print-receipt" onClick={handlePrint}>
            {t.transaction.print_receipt}
          </button>
          <button className="btn-close-receipt" onClick={onClose}>
            {t.transaction.done}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Success Toast ── */
const SuccessToast = ({ show, t }) => (
  <AnimatePresence>
    {show && (
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="success-toast"
      >
        ✓ {t.lang === 'EN' ? 'Payment successful!' : 'Pembayaran berhasil!'}
      </motion.div>
    )}
  </AnimatePresence>
);

/* ── Main Page ── */
const TransactionPage = () => {
  const { isDarkMode } = useTheme();
  const [products,         setProducts]         = useState([]);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState(null);
  const [searchTerm,       setSearchTerm]       = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart,             setCart]             = useState([]);
  const [payModalOpen,     setPayModalOpen]     = useState(false);
  const [showToast,        setShowToast]        = useState(false);
  const [isProcessing,     setIsProcessing]     = useState(false);
  const [currentPage,      setCurrentPage]      = useState(1);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [lastTransaction,  setLastTransaction]  = useState(null);
  const [cartOpen,         setCartOpen]         = useState(false);
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t = { ...translations[lang], lang };
  // Responsive products per page: 8 desktop, 9 tablet, 6 mobile
  const getProductsPerPage = () => {
    if (window.innerWidth <= 640) return 6;
    if (window.innerWidth <= 1024) return 12;
    return 8;
  };
  const [productsPerPage, setProductsPerPage] = useState(getProductsPerPage());

  useEffect(() => {
    const handleResize = () => {
      const newPPP = getProductsPerPage();
      setProductsPerPage(prev => {
        if (prev !== newPPP) setCurrentPage(1);
        return newPPP;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchProducts();
  }, []);

  // Lock body scroll when cart drawer is open on mobile/tablet
  useEffect(() => {
    if (cartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [cartOpen]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (val) => { setSearchTerm(val); setCurrentPage(1); };
  const handleCategoryChange = (cat) => { setSelectedCategory(cat); setCurrentPage(1); };

  const filteredProducts = products.filter(p => {
    const uiCategory = CAT_MAP[p.category] || p.category;
    return (selectedCategory === 'All' || uiCategory === selectedCategory) &&
      p.product_name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const totalPages          = Math.ceil(filteredProducts.length / productsPerPage);
  const indexOfLastProduct  = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts     = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) setCurrentPage(pageNumber);
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.qty >= product.stock) { alert(lang === 'EN' ? 'Stock limit reached' : 'Batas stok tercapai'); return; }
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      ));
    } else {
      if (product.stock <= 0) { alert(lang === 'EN' ? 'Product out of stock' : 'Produk habis'); return; }
      setCart([...cart, {
        id: product.id,
        name: product.product_name,
        price: product.price,
        qty: 1,
        image: product.image,
        stock: product.stock
      }]);
    }
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.qty + delta);
        if (newQty > item.stock) { alert('Stock limit reached'); return item; }
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => setCart(cart.filter(item => item.id !== id));

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const tax      = subtotal * 0.1;
  const total    = subtotal + tax;

  const handleConfirmPayment = async (payData) => {
    try {
      setIsProcessing(true);
      const payload = {
        payment_method: payData.method.toLowerCase(),
        customer_name: toTitleCase(payData.customerName),
        pay: parseFloat(payData.paid) || total,
        items: cart.map(item => ({
          product_id: parseInt(item.id),
          qty: item.qty
        }))
      };
      await createTransaction(payload);
      
      const now = new Date();
      const dateStr = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()} ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      setLastTransaction({
        ...payData,
        items: [...cart],
        subtotal,
        tax,
        total,
        date: dateStr
      });

      setPayModalOpen(false);
      setCartOpen(false);
      setCart([]);
      setShowToast(true);
      setReceiptModalOpen(true);
      setTimeout(() => setShowToast(false), 3000);
      fetchProducts();
    } catch (err) {
      alert(err.message || 'Failed to process transaction');
    } finally {
      setIsProcessing(false);
    }
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <MainLayout>
      <div className="transaction-container">

        {/* ── Left: Product Panel ── */}
        <div className="product-section">
          <div className="tx-header">
            <h2>{t.transaction.transaction}</h2>
            <span className="badge-tx">{t.transaction.new_order}</span>
          </div>

          <div className="tx-search">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder={t.transaction.search_products + "..."}
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          <div className="category-tags">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-tag ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {t.transaction.categories[cat.toLowerCase()]}
              </button>
            ))}
          </div>

          <div className="product-grid-wrapper">
            <div className="product-grid">
              {loading ? (
                <div className="tx-loading">
                  <Loader2 className="spinner" size={40} />
                  <p>{t.lang === 'EN' ? 'Loading products...' : 'Memuat produk...'}</p>
                </div>
              ) : error ? (
                <div className="tx-error">
                  <AlertCircle size={40} />
                  <p>{error}</p>
                  <button onClick={fetchProducts}>Retry</button>
                </div>
              ) : currentProducts.length === 0 ? (
                <div className="tx-empty">{t.lang === 'EN' ? 'No products found.' : 'Produk tidak ditemukan.'}</div>
              ) : (
                currentProducts.map(product => {
                  const uiCategory = CAT_MAP[product.category] || product.category;
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={product.id}
                      className={`product-card ${product.stock <= 0 ? 'out-of-stock' : ''}`}
                      onClick={() => product.stock > 0 && addToCart(product)}
                    >
                      <div className="product-image">
                        {product.image ? (
                          <img src={getImageUrl(product.image)} alt={product.product_name} />
                        ) : (
                          <div className="product-img-placeholder" />
                        )}
                      </div>
                      <div className="product-info">
                        <span className={`prod-cat-badge ${CAT_CLASS[uiCategory] || ''}`}>
                          {getCatLabel(uiCategory, t)}
                        </span>
                        <h4>{product.product_name}</h4>
                        <div className="product-meta">
                          <span className="price">{formatRupiah(product.price)}</span>
                          <span className="stock">{t.transaction.categories.stock}: {product.stock}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {totalPages > 1 && (
              <div className="product-pagination">
                <button
                  className="page-btn"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={15} />
                </button>

                {(() => {
                  let start = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
                  let end   = Math.min(totalPages, start + 2);
                  const pages = [];
                  for (let i = start; i <= end; i++) pages.push(i);
                  return pages.map(p => (
                    <button
                      key={p}
                      className={`page-btn ${currentPage === p ? 'page-btn-active' : ''}`}
                      onClick={() => goToPage(p)}
                    >
                      {p}
                    </button>
                  ));
                })()}

                <button
                  className="page-btn"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Cart overlay backdrop (mobile/tablet) ── */}
        <div
          className={`cart-overlay ${cartOpen ? 'cart-overlay-visible' : ''}`}
          onClick={() => setCartOpen(false)}
        />

        {/* ── Right: Cart Panel ── */}
        <div className={`cart-sidebar ${cartOpen ? 'cart-open' : ''}`}>
          <div className="cart-header">
            <h3>{t.lang === 'EN' ? 'Current Order' : 'Pesanan Saat Ini'}</h3>
            <div className="cart-header-actions">
              <ShoppingCart size={20} color={isDarkMode ? 'var(--primary)' : '#007bff'} />
              {/* Close button — only visible on mobile/tablet via CSS */}
              <button
                className="cart-close-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X size={18} />
              </button>
            </div>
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
                  <div className="item-img">
                    {item.image ? (
                      <img src={getImageUrl(item.image)} alt={item.name} />
                    ) : (
                      <div className="product-img-placeholder" />
                    )}
                  </div>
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
                <p>{t.transaction.no_items}</p>
                <span>{t.transaction.click_to_add}</span>
              </div>
            )}
          </div>

          <div className="cart-footer">
            <div className="summary-line">
              <span>{t.transaction.subtotal}</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="summary-line">
              <span>{t.transaction.tax} (10%)</span>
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
              {t.transaction.proceed_to_payment}
            </button>
          </div>
        </div>
      </div>

      {/* ── FAB: floating cart button (tablet/mobile only) ── */}
      <button
        className="cart-fab"
        onClick={() => setCartOpen(prev => !prev)}
        aria-label="Open cart"
      >
        <ShoppingCart size={24} />
        {totalCartItems > 0 && (
          <span className="cart-fab-badge">{totalCartItems}</span>
        )}
      </button>

      <PaymentModal
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        onConfirm={handleConfirmPayment}
        cart={cart}
        subtotal={subtotal}
        tax={tax}
        total={total}
        isProcessing={isProcessing}
        t={t}
        isDarkMode={isDarkMode}
      />

      <SuccessToast show={showToast} t={t} />

      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        data={lastTransaction}
        t={t}
      />
    </MainLayout>
  );
};

export default TransactionPage;