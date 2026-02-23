import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { Search, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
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

const formatRupiah = (value) => 'Rp ' + value.toLocaleString('id-ID');

const CAT_CLASS = {
  Makanan: 'cat-makanan',
  Minuman: 'cat-minuman',
  Snack:   'cat-snack',
  Desert:  'cat-desert',
};

const TransactionPage = () => {
  const [searchTerm, setSearchTerm]             = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart]                         = useState([]);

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

  return (
    <MainLayout>
      <div className="transaction-container">

        {/* ── Left: Product Panel ── */}
        <div className="product-section">

          {/* Title */}
          <div className="tx-header">
            <h2>Transaction</h2>
            <span className="badge-tx">NEW ORDER</span>
          </div>

          {/* Search */}
          <div className="tx-search">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category filter */}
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

          {/* Product grid */}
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
            <button className="btn-pay" disabled={cart.length === 0}>
              <ShoppingCart size={18} />
              Proceed to Payment
            </button>
          </div>
        </div>

      </div>
    </MainLayout>
  );
};

export default TransactionPage;