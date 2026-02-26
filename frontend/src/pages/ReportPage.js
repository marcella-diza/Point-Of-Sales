import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  CreditCard, ShoppingBag, Wallet,
  Search, FileSpreadsheet, FileText,
  ChevronDown, ChevronLeft, ChevronRight,
  Eye, X, Loader2, AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getReports, getReportSummary } from '../services/api';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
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
            <span className="meta-label">Payment Method</span>
            <span className="badge-method" style={METHOD_STYLE[order.payment_method] || METHOD_STYLE.cash}>
              {order.payment_method.toUpperCase()}
            </span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">Created By</span>
            <span className="meta-value">{order.user?.user_name || 'System'}</span>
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

  // Filter state
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear,  setSelectedYear]  = useState(new Date().getFullYear());
  const [summaryData,   setSummaryData]   = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    fetchSummary(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const fetchSummary = async (m, y) => {
    try {
      setSummaryLoading(true);
      const data = await getReportSummary(m, y);
      setSummaryData(data);
    } catch (err) {
      console.error('Failed to fetch summary:', err);
    } finally {
      setSummaryLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await getReports();
      setReports(data || []);
      
      // Auto-set selectors to latest data if exists
      if (data && data.length > 0) {
        const latest = new Date(data[0].created_at);
        setSelectedMonth(latest.getMonth() + 1);
        setSelectedYear(latest.getFullYear());
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to load reports');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 1. Date Filtered (Affected only by Month & Year) - Used for Cards
  const dateFiltered = reports.filter(item => {
    if (!item.created_at) return false;
    const d = new Date(item.created_at);
    return (d.getUTCMonth() + 1) === Number(selectedMonth) && d.getUTCFullYear() === Number(selectedYear);
  });

  // 2. Search Filtered (Affected by Date + Search) - Used for Table
  const searchFiltered = dateFiltered.filter(item =>
    (item.customer_name && item.customer_name.toLowerCase().includes(search.toLowerCase())) ||
    item.invoice_number.toLowerCase().includes(search.toLowerCase())
  );

  // Stats calculation
  const totalRevAgg = summaryData?.total_revenue || 0;
  const productsAgg = summaryData?.products_sold || 0;
  const topPayAgg   = summaryData?.top_payment_method?.method || 'None';
  const topPayCount = summaryData?.top_payment_method?.count || 0;

  const reportStatsDisplay = [
    {
      label: 'Total Revenue',
      value: formatRupiah(totalRevAgg),
      avg: `${formatRupiah(totalRevAgg / (dateFiltered.length || 1))} Average`,
      icon: <CreditCard size={22} color="#007bff" />,
      bg: '#eef6ff',
    },
    {
      label: 'Products Sold',
      value: `${productsAgg} Items`,
      avg: `${(productsAgg / (dateFiltered.length || 1)).toFixed(1)} Avg Per Order`,
      icon: <ShoppingBag size={22} color="#10b981" />,
      bg: '#ecfdf5',
    },
    {
      label: 'Top Payment Method',
      value: topPayAgg.toUpperCase(),
      avg: `${topPayCount} Transactions`,
      icon: <Wallet size={22} color="#f59e0b" />,
      bg: '#fffbeb',
    },
  ];

  const totalPages = Math.ceil(searchFiltered.length / ROWS_PER_PAGE);
  const startIdx   = (currentPage - 1) * ROWS_PER_PAGE;
  const pageRows   = searchFiltered.slice(startIdx, startIdx + ROWS_PER_PAGE);

  const goTo = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handleSearch = (val) => { setSearch(val); setCurrentPage(1); };
  
  const handleExportExcel = () => {
    if (searchFiltered.length === 0) return;
    
    const data = searchFiltered.map((item, idx) => ({
      No: idx + 1,
      OrderCode: item.invoice_number,
      Customer: item.customer_name || '-',
      Total: item.total,
      Payment: item.payment_method.toUpperCase(),
      CreatedBy: item.user?.user_name || 'System',
      DateTime: item.created_at.replace('T', ' ').replace(/\..+/, '')
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sales Report");
    XLSX.writeFile(wb, `Sales_Report_${monthNames[selectedMonth-1]}_${selectedYear}.xlsx`);
  };

  const handleExportPDF = () => {
    if (searchFiltered.length === 0) return;

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Sales Report', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`${monthNames[selectedMonth-1]} ${selectedYear}`, 14, 30);
    
    // Stats Summary
    doc.text(`Total Revenue: ${formatRupiah(totalRevAgg)}`, 14, 40);
    doc.text(`Products Sold: ${productsAgg} Items`, 14, 46);
    doc.text(`Transactions: ${dateFiltered.length}`, 14, 52);

    const tableData = searchFiltered.map((item, idx) => [
      idx + 1,
      item.invoice_number,
      item.customer_name || '-',
      formatRupiah(item.total),
      item.payment_method.toUpperCase(),
      item.user?.user_name || 'System',
      item.created_at.split('T')[0]
    ]);

    autoTable(doc, {
      startY: 60,
      head: [['No', 'Order Code', 'Customer', 'Total', 'Payment', 'Created By', 'Date']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [99, 102, 241] }
    });

    doc.save(`Sales_Report_${monthNames[selectedMonth-1]}_${selectedYear}.pdf`);
  };

  const availableYears = [...new Set(reports.map(r => new Date(r.created_at).getFullYear()))].sort((a,b) => b-a);
  
  const availableMonthNumbers = [...new Set(
    reports
      .filter(r => new Date(r.created_at).getFullYear() === Number(selectedYear))
      .map(r => new Date(r.created_at).getMonth() + 1)
  )].sort((a, b) => a - b);

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const handleYearChange = (year) => {
    setSelectedYear(year);
    setCurrentPage(1);
    
    // Check if current month exists in new year
    const monthsInNewYear = [...new Set(
      reports
        .filter(r => new Date(r.created_at).getFullYear() === Number(year))
        .map(r => new Date(r.created_at).getMonth() + 1)
    )];
    
    if (!monthsInNewYear.includes(Number(selectedMonth))) {
      setSelectedMonth(monthsInNewYear.sort((a,b) => b-a)[0] || 1);
    }
  };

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
            <select 
              value={selectedMonth} 
              onChange={e => { setSelectedMonth(e.target.value); setCurrentPage(1); }}
            >
              {availableMonthNumbers.map(m => (
                <option key={m} value={m}>{monthNames[m - 1]}</option>
              ))}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>

          <div className="select-box-native">
            <select 
              value={selectedYear} 
              onChange={e => handleYearChange(e.target.value)}
            >
              {availableYears.length > 0 ? (
                availableYears.map(y => <option key={y} value={y}>{y}</option>)
              ) : (
                <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
              )}
            </select>
            <ChevronDown size={15} className="select-chevron" />
          </div>

          <div className="export-btns">
            <button 
              className="btn-export excel" 
              onClick={handleExportExcel}
              disabled={searchFiltered.length === 0}
            >
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button 
              className="btn-export pdf" 
              onClick={handleExportPDF}
              disabled={searchFiltered.length === 0}
            >
              <FileText size={16} /> Export PDF
            </button>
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
                <th className="col-method">Payment Method</th>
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
                          <div className="creator-info">
                            <span className="creator-name">{item.user?.user_name || 'System'}</span>
                          </div>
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
              Showing {searchFiltered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + ROWS_PER_PAGE, searchFiltered.length)} of {searchFiltered.length} transactions
            </div>
            <div className="pagination-btns">
              <button className="page-btn" onClick={() => goTo(currentPage - 1)} disabled={currentPage === 1}>
                <ChevronLeft size={15} />
              </button>
              {(() => {
                let start = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
                let end = Math.min(totalPages, start + 2);
                if (totalPages <= 3) {
                  start = 1;
                  end = totalPages;
                }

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
        </div>

      </div>

      <DetailModal order={viewOrder} onClose={() => setViewOrder(null)} />
    </MainLayout>
  );
};

export default ReportPage;