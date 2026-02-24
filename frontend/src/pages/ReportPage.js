import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  CreditCard, ShoppingBag, Wallet,
  Search, FileSpreadsheet, FileText,
  ChevronDown, ChevronLeft, ChevronRight,
  Eye, X
} from 'lucide-react';
import { motion } from 'framer-motion';
import './ReportPage.css';

const ROWS_PER_PAGE = 5;

const reportStats = [
  {
    label: 'Total Revenue',
    value: 'Rp 332.100.000',
    trend: '+12%',
    avg: 'Rp 11.451.724 Average',
    icon: <CreditCard size={22} color="#007bff" />,
    bg: '#eef6ff',
  },
  {
    label: 'Products Sold',
    value: '108 Products',
    trend: null,
    avg: '4 Average Per Day',
    icon: <ShoppingBag size={22} color="#10b981" />,
    bg: '#ecfdf5',
  },
  {
    label: 'Top Payment Method',
    value: 'Cash',
    trend: null,
    avg: '42 Transactions',
    icon: <Wallet size={22} color="#f59e0b" />,
    bg: '#fffbeb',
  },
];

const tableData = [
  {
    no: 1, code: 'ORD-001', customer: 'Budi Santoso',
    method: 'Cash', date: '30-09-2024', time: '11:00:00',
    createdBy: 'Alexander Wright',
    items: [
      { name: 'Nasi Goreng Spesial', qty: 2, price: 25000 },
      { name: 'Es Teh Manis',        qty: 2, price: 5000  },
    ],
  },
  {
    no: 2, code: 'ORD-002', customer: 'Siti Rahayu',
    method: 'QRIS', date: '30-09-2024', time: '11:22:10',
    createdBy: 'Alexander Wright',
    items: [
      { name: 'Mie Ayam Bakso', qty: 1, price: 20000 },
      { name: 'Jus Alpukat',    qty: 1, price: 15000 },
    ],
  },
  {
    no: 3, code: 'ORD-003', customer: 'Ahmad Fauzi',
    method: 'Cash', date: '30-09-2024', time: '12:05:33',
    createdBy: 'Dewi Lestari',
    items: [
      { name: 'Sate Ayam',     qty: 1, price: 30000 },
      { name: 'Es Jeruk',      qty: 2, price: 8000  },
      { name: 'Keripik Tempe', qty: 1, price: 10000 },
    ],
  },
  {
    no: 4, code: 'ORD-004', customer: 'Dewi Lestari',
    method: 'QRIS', date: '30-09-2024', time: '13:10:00',
    createdBy: 'Budi Santoso',
    items: [
      { name: 'Pudding Cokelat', qty: 2, price: 15000 },
      { name: 'Es Krim Vanila',  qty: 1, price: 12000 },
    ],
  },
  {
    no: 5, code: 'ORD-005', customer: 'Eko Prasetyo',
    method: 'Cash', date: '30-09-2024', time: '14:20:05',
    createdBy: 'Alexander Wright',
    items: [
      { name: 'Nasi Goreng Spesial', qty: 3, price: 25000 },
      { name: 'Sate Ayam',           qty: 2, price: 30000 },
      { name: 'Es Teh Manis',        qty: 3, price: 5000  },
    ],
  },
  {
    no: 6, code: 'ORD-006', customer: 'Fitri Handayani',
    method: 'Cash', date: '30-09-2024', time: '15:05:44',
    createdBy: 'Dewi Lestari',
    items: [
      { name: 'Kacang Goreng', qty: 3, price: 5000  },
      { name: 'Jus Alpukat',   qty: 2, price: 15000 },
    ],
  },
  {
    no: 7, code: 'ORD-007', customer: 'Gunawan Hadi',
    method: 'QRIS', date: '30-09-2024', time: '15:40:22',
    createdBy: 'Budi Santoso',
    items: [
      { name: 'Mie Ayam Bakso', qty: 2, price: 20000 },
      { name: 'Es Krim Vanila', qty: 2, price: 12000 },
    ],
  },
  {
    no: 8, code: 'ORD-008', customer: 'Hani Kusuma',
    method: 'Cash', date: '01-10-2024', time: '09:15:00',
    createdBy: 'Alexander Wright',
    items: [
      { name: 'Keripik Tempe', qty: 2, price: 10000 },
      { name: 'Kacang Goreng', qty: 2, price: 5000  },
      { name: 'Es Teh Manis',  qty: 2, price: 5000  },
    ],
  },
  {
    no: 9, code: 'ORD-009', customer: 'Irwan Saputra',
    method: 'QRIS', date: '01-10-2024', time: '10:30:00',
    createdBy: 'Dewi Lestari',
    items: [
      { name: 'Sate Ayam',       qty: 2, price: 30000 },
      { name: 'Pudding Cokelat', qty: 1, price: 15000 },
      { name: 'Jus Alpukat',     qty: 2, price: 15000 },
    ],
  },
  {
    no: 10, code: 'ORD-010', customer: 'Julia Wati',
    method: 'Cash', date: '01-10-2024', time: '11:45:00',
    createdBy: 'Budi Santoso',
    items: [
      { name: 'Nasi Goreng Spesial', qty: 1, price: 25000 },
      { name: 'Es Jeruk',            qty: 2, price: 8000  },
    ],
  },
];

const getSubtotal = (items) => items.reduce((acc, i) => acc + i.price * i.qty, 0);
const formatRupiah = (val) => 'Rp ' + Math.floor(val).toLocaleString('id-ID');

const METHOD_STYLE = {
  QRIS: { background: '#eef2ff', color: '#6366f1' },
  Cash: { background: '#f1f5f9', color: '#64748b' },
};

const getInitials = (name) =>
  name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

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
  const subtotal = getSubtotal(order.items);
  const tax      = subtotal * 0.1;
  const total    = subtotal + tax;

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
            <span className="detail-order-code">{order.code}</span>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Meta info */}
        <div className="detail-meta-row">
          <div className="detail-meta-item">
            <span className="meta-label">Customer</span>
            <span className="meta-value">{order.customer}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Payment</span>
            <span className="badge-method" style={METHOD_STYLE[order.method] || METHOD_STYLE.Cash}>
              {order.method}
            </span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Created By</span>
            <span className="meta-value">{order.createdBy}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Date &amp; Time</span>
            <span className="meta-value">{order.date} · {order.time}</span>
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
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td className="detail-product-name">{item.name}</td>
                  <td className="td-center">{item.qty}</td>
                  <td className="td-right">{formatRupiah(item.price)}</td>
                  <td className="td-right detail-item-total">{formatRupiah(item.price * item.qty)}</td>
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
  const [search, setSearch]           = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewOrder, setViewOrder]     = useState(null);

  const filtered = tableData.filter(item =>
    item.customer.toLowerCase().includes(search.toLowerCase()) ||
    item.code.toLowerCase().includes(search.toLowerCase())
  );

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
          {reportStats.map((stat, i) => (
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
              {pageRows.map(item => {
                const avatarColor = getAvatarColor(item.createdBy);
                return (
                  <tr key={item.no}>
                    <td className="col-no td-muted">{item.no}</td>
                    <td className="col-code">
                      <span className="order-code-txt">{item.code}</span>
                    </td>
                    <td className="col-customer">
                      <span className="product-name-txt">{item.customer}</span>
                    </td>
                    <td className="col-total">
                      <span className="price-txt">{formatRupiah(getSubtotal(item.items) * 1.1)}</span>
                    </td>
                    <td className="col-method">
                      <span className="badge-method" style={METHOD_STYLE[item.method] || METHOD_STYLE.Cash}>
                        {item.method}
                      </span>
                    </td>
                    <td className="col-created">
                      <div className="created-by-cell">
                        <div
                          className="creator-avatar"
                          style={{ background: avatarColor.bg, color: avatarColor.color }}
                        >
                          {getInitials(item.createdBy)}
                        </div>
                        <span className="creator-name">{item.createdBy}</span>
                      </div>
                    </td>
                    <td className="col-date">
                      <span className="date-line">{item.date}</span>
                      <span className="time-line">{item.time}</span>
                    </td>
                    <td className="col-action">
                      <button className="btn-view" onClick={() => setViewOrder(item)} title="View Detail">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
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