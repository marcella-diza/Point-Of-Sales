import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  CreditCard, ShoppingBag, Wallet,
  Search, FileSpreadsheet, FileText,
  ChevronDown, ChevronLeft, ChevronRight,
  Eye, X, Loader2, AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getReports } from '../services/api';
import './ReportPage.css';

const ROWS_PER_PAGE = 5;

const formatRupiah = (val) => 'Rp ' + Math.floor(val || 0).toLocaleString('id-ID');

const CAT_MAP = {
  food: 'Foods',
  drink: 'Drinks',
  snack: 'Snacks',
  dessert: 'Desserts'
};

const toTitleCase = (str) => {
  if (!str) return '';
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const METHOD_STYLE = {
  qris: { background: '#eef2ff', color: '#6366f1' },
  cash: { background: '#f1f5f9', color: '#64748b' },
};

const getInitials = (name) =>
  (name || 'A').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

const AVATAR_COLORS = [
  { bg: '#dbeafe', color: '#2563eb' },
  { bg: '#dcfce7', color: '#16a34a' },
  { bg: '#fce7f3', color: '#db2777' },
  { bg: '#fef3c7', color: '#d97706' },
  { bg: '#ede9fe', color: '#7c3aed' },
];

const getAvatarColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

/* ── Detail Modal ── */
const DetailModal = ({ order, onClose }) => {
  if (!order) return null;
  const subtotal = order.sub_total;
  const tax      = order.tax;
  const total    = order.total;

  const rawDt = order.created_at;
  let dateStr = '-';
  let timeStr = '-';
  if (rawDt) {
    const dMatch = String(rawDt).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (dMatch) dateStr = `${dMatch[3]}-${dMatch[2]}-${dMatch[1]}`;
    const tMatch = String(rawDt).match(/[T ](\d{2}):(\d{2}):(\d{2})/);
    if (tMatch) timeStr = `${tMatch[1]}:${tMatch[2]}:${tMatch[3]}`;
  }

  return (
    <div className="modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="detail-modal"
      >
        {/* Header */}
        <div className="detail-modal-header">
          <div>
            <h3>Order Detail</h3>
            <span className="detail-order-code">{order.invoice_number}</span>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Meta info */}
        <div className="detail-meta-row">
          <div className="detail-meta-item">
            <span className="meta-label">Customer</span>
            <span className="meta-value">{toTitleCase(order.customer_name) || 'Generic'}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Payment</span>
            <span className="badge-method" style={METHOD_STYLE[order.payment_method] || METHOD_STYLE.cash}>
              {order.payment_method.toUpperCase()}
            </span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Created By</span>
            <span className="meta-value">{order.user?.user_name || 'Admin'}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Date &amp; Time</span>
            <span className="meta-value">{dateStr} · {timeStr}</span>
          </div>
        </div>

        {/* Items */}
        <div className="detail-items">
          <table className="detail-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th className="th-center">Qty</th>
                <th className="th-right">Unit Price</th>
                <th className="th-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.transaction_details.map((item, i) => (
                <tr key={i}>
                  <td className="detail-product-name">{item.product.product_name}</td>
                  <td className="td-center">{item.qty}</td>
                  <td className="td-right">{formatRupiah(item.price)}</td>
                  <td className="td-right detail-item-total">{formatRupiah(item.sub_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="detail-summary">
          <div className="detail-sum-row">
            <span>Subtotal</span>
            <span>{formatRupiah(subtotal)}</span>
          </div>
          <div className="detail-sum-row">
            <span>Tax (10%)</span>
            <span>{formatRupiah(tax)}</span>
          </div>
          <div className="detail-sum-row detail-sum-total">
            <span>Total</span>
            <span>{formatRupiah(total)}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Page ── */
const ReportPage = () => {
  const [reports,      setReports]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [search,       setSearch]       = useState('');
  const [currentPage,  setCurrentPage]  = useState(1);
  const [viewOrder,    setViewOrder]    = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await getReports();
      setReports(data || []);
      setError(null);
    } catch (err) {
      setError('Failed to load reports');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = reports.filter(item =>
    (item.customer_name && item.customer_name.toLowerCase().includes(search.toLowerCase())) ||
    item.invoice_number.toLowerCase().includes(search.toLowerCase())
  );

  // Stats calculation
  const totalRevenue    = filtered.reduce((acc, r) => acc + r.total, 0);
  const totalItems      = filtered.reduce((acc, r) => acc + r.transaction_details.reduce((sum, d) => sum + d.qty, 0), 0);
  
  const paymentCounts = filtered.reduce((acc, r) => {
    acc[r.payment_method] = (acc[r.payment_method] || 0) + 1;
    return acc;
  }, {});

  const topMethod = Object.entries(paymentCounts).sort((a,b) => b[1] - a[1])[0] || ['None', 0];

  const reportStatsDisplay = [
    {
      label: 'Total Revenue',
      value: formatRupiah(totalRevenue),
      trend: null,
      avg: `${formatRupiah(totalRevenue / (filtered.length || 1))} Average`,
      icon: <CreditCard size={22} color="#007bff" />,
      bg: '#eef6ff',
    },
    {
      label: 'Products Sold',
      value: `${totalItems} Products`,
      trend: null,
      avg: `${(totalItems / (filtered.length || 1)).toFixed(1)} Average Per Order`,
      icon: <ShoppingBag size={22} color="#10b981" />,
      bg: '#ecfdf5',
    },
    {
      label: 'Top Payment Method',
      value: topMethod[0].toUpperCase(),
      trend: null,
      avg: `${topMethod[1]} Transactions`,
      icon: <Wallet size={22} color="#f59e0b" />,
      bg: '#fffbeb',
    },
  ];

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const startIdx   = (currentPage - 1) * ROWS_PER_PAGE;
  const pageRows   = filtered.slice(startIdx, startIdx + ROWS_PER_PAGE);

  const goTo = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handleSearch = (val) => { setSearch(val); setCurrentPage(1); };

  return (
    <MainLayout>
      <div className="report-container">

        {/* Header */}
        <div className="report-header">
          <div className="report-title">
            <h2>Sales Report</h2>
            <span className="badge-report">TRANSACTIONS</span>
          </div>
        </div>

        {/* Stats */}
        <div className="report-stats">
          {reportStatsDisplay.map((stat, i) => (
            <div key={i} className="card report-stat-card">
              <div className="report-stat-icon" style={{ backgroundColor: stat.bg }}>
                {stat.icon}
              </div>
              <div className="report-stat-info">
                <h4>{stat.label}</h4>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-avg">
                  {stat.trend && <span className="stat-trend">{stat.trend}</span>}
                  {stat.avg}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="report-controls-row">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by customer or order code..."
              value={search}
              onChange={e => handleSearch(e.target.value)}
            />
          </div>

          <div className="select-box-native">
            <select defaultValue="September">
              {['January','February','March','April','May','June',
                'July','August','September','October','November','December']
                .map(m => <option key={m}>{m}</option>)}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>

          <div className="select-box-native">
            <select defaultValue="2024">
              {['2022','2023','2024','2025'].map(y => <option key={y}>{y}</option>)}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>

          <div className="export-btns">
            <button className="btn-export excel"><FileSpreadsheet size={16} /> Export Excel</button>
            <button className="btn-export pdf"><FileText size={16} /> Export PDF</button>
          </div>
        </div>

        {/* Table */}
        <div className="card report-table-card">
          <table className="report-table">
            <thead>
              <tr>
                <th className="col-no">No</th>
                <th className="col-code">Order Code</th>
                <th className="col-customer">Customer Name</th>
                <th className="col-total">Total Price</th>
                <th className="col-method">Payment</th>
                <th className="col-created">Created By</th>
                <th className="col-date">Date &amp; Time</th>
                <th className="col-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ padding: '60px 0' }}>
                    <div className="tx-loading" style={{ padding: 0 }}>
                      <Loader2 className="spinner" size={40} />
                      <p>Loading reports...</p>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" style={{ padding: '60px 0' }}>
                    <div className="tx-error" style={{ padding: 0 }}>
                      <AlertCircle size={40} />
                      <p>{error}</p>
                      <button onClick={fetchReports}>Retry</button>
                    </div>
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ padding: '60px 0' }}>
                    <div className="tx-empty" style={{ padding: 0 }}>No transactions found.</div>
                  </td>
                </tr>
              ) : (
                pageRows.map((item, idx) => {
                  const creatorName = item.user?.user_name || 'Admin';
                  const avatarColor = getAvatarColor(creatorName);
                  const rawDt = item.created_at;
                  let dateLine = '-';
                  let timeLine = '-';
                  if (rawDt) {
                    const dMatch = String(rawDt).match(/^(\d{4})-(\d{2})-(\d{2})/);
                    if (dMatch) dateLine = `${dMatch[3]}-${dMatch[2]}-${dMatch[1]}`;
                    const tMatch = String(rawDt).match(/[T ](\d{2}):(\d{2}):(\d{2})/);
                    if (tMatch) timeLine = `${tMatch[1]}:${tMatch[2]}:${tMatch[3]}`;
                  }
                  
                  return (
                    <tr key={item.id}>
                      <td className="col-no td-muted">{startIdx + idx + 1}</td>
                      <td className="col-code">
                        <span className="order-code-txt">{item.invoice_number}</span>
                      </td>
                      <td className="col-customer">
                        <span className="product-name-txt">{toTitleCase(item.customer_name) || '-'}</span>
                      </td>
                      <td className="col-total">
                        <span className="price-txt">{formatRupiah(item.total)}</span>
                      </td>
                      <td className="col-method">
                        <span className="badge-method" style={METHOD_STYLE[item.payment_method] || METHOD_STYLE.cash}>
                          {item.payment_method.toUpperCase()}
                        </span>
                      </td>
                      <td className="col-created">
                        <div className="created-by-cell">
                          <div
                            className="creator-avatar"
                            style={{ background: avatarColor.bg, color: avatarColor.color }}
                          >
                            {getInitials(creatorName)}
                          </div>
                          <span className="creator-name">{creatorName}</span>
                        </div>
                      </td>
                      <td className="col-date">
                        <div className="date-cell">
                          <span className="login-date">{dateLine}</span>
                          <span className="login-time">{timeLine}</span>
                        </div>
                      </td>
                      <td className="col-action">
                        <button className="btn-view" onClick={() => setViewOrder(item)} title="View Detail">
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="pagination">
            <div className="pagination-info">
              Showing {filtered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + ROWS_PER_PAGE, filtered.length)} of {filtered.length} transactions
            </div>
            <div className="pagination-btns">
              <button className="page-btn" onClick={() => goTo(currentPage - 1)} disabled={currentPage === 1}>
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
              <button className="page-btn" onClick={() => goTo(currentPage + 1)} disabled={currentPage === totalPages}>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>

      </div>

      <DetailModal order={viewOrder} onClose={() => setViewOrder(null)} />
    </MainLayout>
  );
};

export default ReportPage;