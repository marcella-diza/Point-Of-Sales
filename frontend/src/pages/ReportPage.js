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
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import * as XLSX from 'xlsx-js-style';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './ReportPage.css';

const ROWS_PER_PAGE = 5;

const formatRupiah = (val) => 'Rp ' + Math.floor(val || 0).toLocaleString('id-ID');

const CAT_MAP = {
  food: 'Foods', drink: 'Drinks', snack: 'Snacks', dessert: 'Desserts'
};

const toTitleCase = (str) => {
  if (!str) return '';
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const getInitials = (name) =>
  (name || 'A').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

/* ── Detail Modal ── */
const DetailModal = ({ order, onClose, t, isDarkMode, methodStyle }) => {
  if (!order) return null;
  const subtotal = order.sub_total;
  const tax      = order.tax;
  const total    = order.total;

  const rawDt = order.created_at;
  let dateStr = '-', timeStr = '-';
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
        <div className="detail-modal-header">
          <div>
            <h3>{t.lang === 'EN' ? 'Order Detail' : 'Detail Pesanan'}</h3>
            <span className="detail-order-code">{order.invoice_number}</span>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="detail-meta-row">
          <div className="detail-meta-item">
            <span className="meta-label">{t.report.table.customer_name}</span>
            <span className="meta-value">{toTitleCase(order.customer_name) || 'Generic'}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">{t.report.table.payment_method}</span>
            <span className="badge-method" style={methodStyle[order.payment_method] || methodStyle.cash}>
              {order.payment_method === 'cash' ? t.report.methods.cash : t.report.methods.qris}
            </span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">{t.report.table.created_by}</span>
            <span className="meta-value">{order.user?.user_name || 'System'}</span>
          </div>
          <div className="detail-meta-item">
            <span className="meta-label">{t.report.table.date_time}</span>
            <span className="meta-value">{dateStr} · {timeStr}</span>
          </div>
        </div>

        <div className="detail-items">
          <div style={{ overflowX: 'auto' }}>
            <table className="detail-table">
              <thead>
                <tr>
                  <th>{t.inventory.table.product_name}</th>
                  <th className="th-center">Qty</th>
                  <th className="th-right">{t.lang === 'EN' ? 'Unit Price' : 'Harga Satuan'}</th>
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
        </div>

        <div className="detail-summary">
          <div className="detail-sum-row"><span>Subtotal</span><span>{formatRupiah(subtotal)}</span></div>
          <div className="detail-sum-row"><span>{t.lang === 'EN' ? 'Tax' : 'Pajak'} (10%)</span><span>{formatRupiah(tax)}</span></div>
          <div className="detail-sum-row detail-sum-total"><span>Total</span><span>{formatRupiah(total)}</span></div>
        </div>
      </motion.div>
    </div>
  );
};

/* ── Page ── */
const ReportPage = () => {
  const { isDarkMode } = useTheme();

  const METHOD_STYLE = isDarkMode ? {
    qris: { background: 'rgba(99, 102, 241, 0.25)', color: '#818cf8' },
    cash: { background: 'rgba(148, 163, 184, 0.25)', color: '#f1f5f9' },
  } : {
    qris: { background: 'rgba(99, 102, 241, 0.15)', color: '#6366f1' },
    cash: { background: 'rgba(100, 116, 139, 0.15)', color: '#64748b' },
  };

  const AVATAR_COLORS = isDarkMode ? [
    { bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' },
    { bg: 'rgba(16, 185, 129, 0.2)', color: '#34d399' },
    { bg: 'rgba(236, 72, 153, 0.2)', color: '#f472b6' },
    { bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' },
    { bg: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa' },
    { bg: 'rgba(249, 115, 22, 0.2)', color: '#fb923c' },
  ] : [
    { bg: '#dbeafe', color: '#1d4ed8' },
    { bg: '#dcfce7', color: '#15803d' },
    { bg: '#fce7f3', color: '#be185d' },
    { bg: '#fef3c7', color: '#b45309' },
    { bg: '#ede9fe', color: '#6d28d9' },
    { bg: '#ffedd5', color: '#c2410c' },
  ];

  const getAvatarColor = (name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  };

  const [reports,        setReports]        = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
  const [search,         setSearch]         = useState('');
  const [currentPage,    setCurrentPage]    = useState(1);
  const [viewOrder,      setViewOrder]      = useState(null);
  const [selectedMonth,  setSelectedMonth]  = useState(new Date().getMonth() + 1);
  const [selectedYear,   setSelectedYear]   = useState(new Date().getFullYear());
  const [summaryData,    setSummaryData]    = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t = { ...translations[lang], lang };

  const monthNames = [
    t.dashboard.months.january, t.dashboard.months.february, t.dashboard.months.march,
    t.dashboard.months.april, t.dashboard.months.may, t.dashboard.months.june,
    t.dashboard.months.july, t.dashboard.months.august, t.dashboard.months.september,
    t.dashboard.months.october, t.dashboard.months.november, t.dashboard.months.december
  ];

  useEffect(() => { fetchReports(); }, []);
  useEffect(() => { fetchSummary(selectedMonth, selectedYear); }, [selectedMonth, selectedYear]);

  const fetchSummary = async (m, y) => {
    try {
      setSummaryLoading(true);
      const data = await getReportSummary(m, y);
      setSummaryData(data);
    } catch (err) { console.error('Failed to fetch summary:', err); }
    finally { setSummaryLoading(false); }
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await getReports();
      setReports(data || []);
      if (data && data.length > 0) {
        const latest = new Date(data[0].created_at);
        setSelectedMonth(latest.getMonth() + 1);
        setSelectedYear(latest.getFullYear());
      }
      setError(null);
    } catch (err) {
      setError(t.lang === 'EN' ? 'Failed to load reports' : 'Gagal memuat laporan');
      console.error(err);
    } finally { setLoading(false); }
  };

  const dateFiltered = reports.filter(item => {
    if (!item.created_at) return false;
    const d = new Date(item.created_at);
    return (d.getUTCMonth() + 1) === Number(selectedMonth) && d.getUTCFullYear() === Number(selectedYear);
  });

  const searchFiltered = dateFiltered.filter(item =>
    (item.customer_name && item.customer_name.toLowerCase().includes(search.toLowerCase())) ||
    item.invoice_number.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevAgg = summaryData?.total_revenue || 0;
  const productsAgg = summaryData?.products_sold || 0;
  const topPayAgg   = summaryData?.top_payment_method?.method || 'None';
  const topPayCount = summaryData?.top_payment_method?.count || 0;

  const reportStatsDisplay = [
    {
      label: t.report.total_revenue, value: formatRupiah(totalRevAgg),
      avg: `${formatRupiah(totalRevAgg / (dateFiltered.length || 1))} ${t.report.average}`,
      icon: <CreditCard size={22} color={isDarkMode ? 'var(--primary)' : '#007bff'} />, bg: isDarkMode ? 'rgba(59, 130, 246, 0.1)' : '#eef6ff',
    },
    {
      label: t.report.products_sold, value: `${productsAgg} ${t.report.items}`,
      avg: `${(productsAgg / (dateFiltered.length || 1)).toFixed(1)} ${t.report.average_per_order}`,
      icon: <ShoppingBag size={22} color="#10b981" />, bg: 'rgba(16, 185, 129, 0.1)',
    },
    {
      label: t.report.top_payment_method, value: topPayAgg === 'cash' ? t.report.methods.cash : (topPayAgg === 'qris' ? t.report.methods.qris : topPayAgg.toUpperCase()),
      avg: `${topPayCount} ${t.report.transactions}`,
      icon: <Wallet size={22} color="#f59e0b" />, bg: 'rgba(245, 158, 11, 0.1)',
    },
  ];

  const totalPages = Math.ceil(searchFiltered.length / ROWS_PER_PAGE);
  const startIdx   = (currentPage - 1) * ROWS_PER_PAGE;
  const pageRows   = searchFiltered.slice(startIdx, startIdx + ROWS_PER_PAGE);

  const goTo = (page) => { if (page >= 1 && page <= totalPages) setCurrentPage(page); };
  const handleSearch = (val) => { setSearch(val); setCurrentPage(1); };

  const availableYears = [...new Set(reports.map(r => new Date(r.created_at).getFullYear()))].sort((a,b) => b-a);
  
  const now = new Date();
  const currentMonthNum = now.getMonth() + 1;
  const currentYearNum = now.getFullYear();
  let availableMonthNumbers = [...new Set(
    reports
      .filter(r => new Date(r.created_at).getFullYear() === Number(selectedYear))
      .map(r => new Date(r.created_at).getMonth() + 1)
  )];

  if (Number(selectedYear) === currentYearNum && !availableMonthNumbers.includes(currentMonthNum)) {
    availableMonthNumbers.push(currentMonthNum);
  }
  availableMonthNumbers.sort((a, b) => a - b);

  const handleYearChange = (year) => {
    setSelectedYear(year); setCurrentPage(1);
    const monthsInNewYear = [...new Set(
      reports
        .filter(r => new Date(r.created_at).getFullYear() === Number(year))
        .map(r => new Date(r.created_at).getMonth() + 1)
    )];
    if (!monthsInNewYear.includes(Number(selectedMonth)))
      setSelectedMonth(monthsInNewYear.sort((a,b) => b-a)[0] || 1);
  };

  /* ─────────────────────────────────────────────────────────────────
     EXPORT EXCEL — struktur & tampilan sama seperti PDF
  ───────────────────────────────────────────────────────────────── */
  const handleExportExcel = () => {
    if (searchFiltered.length === 0) return;

    const monthLabel = monthNames[selectedMonth - 1];

    // ── Style helpers ─────────────────────────────────────────────
    const styleTitle = {
      font: { name: 'Arial', bold: true, sz: 16, color: { rgb: '1E293B' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    };
    const stylePeriod = {
      font: { name: 'Arial', sz: 12, color: { rgb: '6366F1' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    };
    const styleSummaryLabel = {
      font: { name: 'Arial', bold: true, sz: 10, color: { rgb: '64748B' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    };
    const styleSummaryValue = {
      font: { name: 'Arial', bold: true, sz: 10, color: { rgb: '1E293B' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    };
    const styleHeader = {
      font: { name: 'Arial', bold: true, sz: 10, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '6366F1' } },
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
      border: {
        top:    { style: 'thin', color: { rgb: '4F46E5' } },
        bottom: { style: 'thin', color: { rgb: '4F46E5' } },
        left:   { style: 'thin', color: { rgb: '4F46E5' } },
        right:  { style: 'thin', color: { rgb: '4F46E5' } },
      },
    };
    const styleDataEven = {
      font: { name: 'Arial', sz: 10, color: { rgb: '1E293B' } },
      fill: { fgColor: { rgb: 'F8FAFC' } },
      alignment: { vertical: 'center' },
      border: {
        top:    { style: 'thin', color: { rgb: 'E2E8F0' } },
        bottom: { style: 'thin', color: { rgb: 'E2E8F0' } },
        left:   { style: 'thin', color: { rgb: 'E2E8F0' } },
        right:  { style: 'thin', color: { rgb: 'E2E8F0' } },
      },
    };
    const styleDataOdd = {
      ...styleDataEven,
      fill: { fgColor: { rgb: 'FFFFFF' } },
    };
    const styleDataCenter = (isEven) => ({
      ...(isEven ? styleDataEven : styleDataOdd),
      alignment: { horizontal: 'center', vertical: 'center' },
    });
    const styleDataRight = (isEven) => ({
      ...(isEven ? styleDataEven : styleDataOdd),
      alignment: { horizontal: 'right', vertical: 'center' },
      font: { name: 'Arial', sz: 10, bold: true, color: { rgb: '1E293B' } },
    });
    const styleDataCode = (isEven) => ({
      ...(isEven ? styleDataEven : styleDataOdd),
      font: { name: 'Courier New', sz: 10, bold: true, color: { rgb: '6366F1' } },
    });

    // ── Build aoa (array of arrays) ───────────────────────────────
    // Row 1: Title
    // Row 2: Period
    // Row 3: blank
    // Row 4: Total Revenue label | value
    // Row 5: Products Sold label | value
    // Row 6: Transactions label | value
    // Row 7: blank
    // Row 8: Column headers
    // Row 9+: Data

    const HEADER_ROW = 8; // 1-indexed
    const DATA_START = 9;

    const aoa = [];
    // R1 title
    aoa.push([{ v: t.report.sales_report, s: styleTitle }, '', '', '', '', '', '']);
    // R2 period
    aoa.push([{ v: `${monthLabel} ${selectedYear}`, s: stylePeriod }, '', '', '', '', '', '']);
    // R3 blank
    aoa.push(['', '', '', '', '', '', '']);
    // R4-R6 summary stats
    const summaryLabelEN = t.lang === 'EN';
    aoa.push([
      { v: summaryLabelEN ? 'TOTAL REVENUE' : 'TOTAL PENDAPATAN', s: styleSummaryLabel },
      { v: formatRupiah(totalRevAgg), s: styleSummaryValue },
      '', '', '', '', ''
    ]);
    aoa.push([
      { v: summaryLabelEN ? 'PRODUCTS SOLD' : 'PRODUK TERJUAL', s: styleSummaryLabel },
      { v: `${productsAgg} ${t.report.items}`, s: styleSummaryValue },
      '', '', '', '', ''
    ]);
    aoa.push([
      { v: t.report.transactions.toUpperCase(), s: styleSummaryLabel },
      { v: String(dateFiltered.length), s: styleSummaryValue },
      '', '', '', '', ''
    ]);
    // R7 blank
    aoa.push(['', '', '', '', '', '', '']);
    // R8 headers
    const colLabels = [
      'No',
      t.report.table.order_code,
      t.report.table.customer_name,
      t.report.table.total_price,
      t.report.table.payment_method,
      t.report.table.created_by,
      t.report.table.date_time,
    ];
    aoa.push(colLabels.map(label => ({ v: label, s: styleHeader })));

    // R9+ data rows
    searchFiltered.forEach((item, idx) => {
      const isEven = idx % 2 === 0;
      const rawDt = item.created_at || '';
      const dMatch = String(rawDt).match(/^(\d{4})-(\d{2})-(\d{2})/);
      const dateStr = dMatch ? `${dMatch[3]}-${dMatch[2]}-${dMatch[1]}` : '-';
      const tMatch = String(rawDt).match(/[T ](\d{2}):(\d{2})/);
      const timeStr = tMatch ? `${tMatch[1]}:${tMatch[2]}` : '';
      const dtStr = timeStr ? `${dateStr} ${timeStr}` : dateStr;
      const payLabel = item.payment_method === 'cash'
        ? t.report.methods.cash
        : t.report.methods.qris;

      aoa.push([
        { v: idx + 1,                                     s: styleDataCenter(isEven) },
        { v: item.invoice_number,                         s: styleDataCode(isEven)   },
        { v: toTitleCase(item.customer_name) || '-',      s: isEven ? styleDataEven : styleDataOdd },
        { v: formatRupiah(item.total),                    s: styleDataRight(isEven)  },
        { v: payLabel,                                    s: styleDataCenter(isEven) },
        { v: item.user?.user_name || 'System',            s: isEven ? styleDataEven : styleDataOdd },
        { v: dtStr,                                       s: isEven ? styleDataEven : styleDataOdd },
      ]);
    });

    // ── Create worksheet ──────────────────────────────────────────
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    // Column widths
    ws['!cols'] = [
      { wch: 5  },  // No
      { wch: 14 },  // Order Code
      { wch: 20 },  // Customer
      { wch: 18 },  // Total
      { wch: 12 },  // Payment
      { wch: 18 },  // Created By
      { wch: 20 },  // Date Time
    ];

    // Row heights
    ws['!rows'] = [
      { hpt: 28 }, // R1 title
      { hpt: 20 }, // R2 period
      { hpt: 8  }, // R3 blank
      { hpt: 18 }, // R4 summary
      { hpt: 18 }, // R5 summary
      { hpt: 18 }, // R6 summary
      { hpt: 8  }, // R7 blank
      { hpt: 22 }, // R8 header
    ];

    // Merge title and period across all 7 columns
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } },
    ];

    // ── Append & save ─────────────────────────────────────────────
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, t.report.sales_report);
    XLSX.writeFile(wb, `Sales_Report_${monthLabel}_${selectedYear}.xlsx`);
  };

  /* ─────────────────────────────────────────────────────────────── */

  const handleExportPDF = () => {
    if (searchFiltered.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(18); doc.text(t.report.sales_report, 14, 22);
    doc.setFontSize(11); doc.setTextColor(100);
    doc.text(`${monthNames[selectedMonth-1]} ${selectedYear}`, 14, 30);
    doc.text(`${t.report.total_revenue}: ${formatRupiah(totalRevAgg)}`, 14, 40);
    doc.text(`${t.report.products_sold}: ${productsAgg} ${t.report.items}`, 14, 46);
    doc.text(`${t.report.transactions}: ${dateFiltered.length}`, 14, 52);
    autoTable(doc, {
      startY: 60,
      head: [['No', 'Order Code', 'Customer', 'Total', 'Payment', 'Created By', 'Date']],
      body: searchFiltered.map((item, idx) => [
        idx + 1, item.invoice_number, item.customer_name || '-',
        formatRupiah(item.total), item.payment_method.toUpperCase(),
        item.user?.user_name || 'System', item.created_at.split('T')[0]
      ]),
      theme: 'striped', headStyles: { fillColor: [99, 102, 241] }
    });
    doc.save(`Sales_Report_${monthNames[selectedMonth-1]}_${selectedYear}.pdf`);
  };

  return (
    <MainLayout>
      <div className="report-container">

        {/* ── Header ── */}
        <div className="report-header">
          <div className="report-title">
            <h2>{t.report.sales_report}</h2>
            <span className="badge-report">{t.report.transactions}</span>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="report-stats">
          {reportStatsDisplay.map((stat, i) => (
            <div key={i} className="card report-stat-card">
              <div className="report-stat-icon" style={{ backgroundColor: stat.bg }}>{stat.icon}</div>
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

        {/* ── Controls ── */}
        <div className="report-controls-row">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder={t.report.search_placeholder + "..."}
              value={search}
              onChange={e => handleSearch(e.target.value)}
            />
          </div>

          <div className="report-filters-row">
            <div className="select-box-native">
              <select value={selectedMonth} onChange={e => { setSelectedMonth(e.target.value); setCurrentPage(1); }}>
                {availableMonthNumbers.map(m => (
                  <option key={m} value={m}>{monthNames[m - 1]}</option>
                ))}
              </select>
              <ChevronDown size={15} className="select-chevron" />
            </div>
            <div className="select-box-native">
              <select value={selectedYear} onChange={e => handleYearChange(e.target.value)}>
                {availableYears.length > 0
                  ? availableYears.map(y => <option key={y} value={y}>{y}</option>)
                  : <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                }
              </select>
              <ChevronDown size={15} className="select-chevron" />
            </div>
          </div>

          <div className="export-btns">
            <button className="btn-export excel" onClick={handleExportExcel} disabled={searchFiltered.length === 0}>
              <FileSpreadsheet size={16} /> {t.report.export} Excel
            </button>
            <button className="btn-export pdf" onClick={handleExportPDF} disabled={searchFiltered.length === 0}>
              <FileText size={16} /> {t.report.export} PDF
            </button>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="card report-table-card">
          <div className="report-table-scroll">
            <table className="report-table">
              <thead>
                <tr>
                  <th className="col-no">No</th>
                  <th className="col-code">{t.report.table.order_code}</th>
                  <th className="col-customer">{t.report.table.customer_name}</th>
                  <th className="col-total">{t.report.table.total_price}</th>
                  <th className="col-method">{t.report.table.payment_method}</th>
                  <th className="col-created">{t.report.table.created_by}</th>
                  <th className="col-date">{t.report.table.date_time}</th>
                  <th className="col-action">{t.report.table.action}</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="8">
                    <div className="tx-loading"><Loader2 className="spinner" size={40} /><p>{t.lang === 'EN' ? 'Loading reports...' : 'Memuat laporan...'}</p></div>
                  </td></tr>
                ) : error ? (
                  <tr><td colSpan="8">
                    <div className="tx-error"><AlertCircle size={40} /><p>{error}</p><button onClick={fetchReports}>Retry</button></div>
                  </td></tr>
                ) : pageRows.length === 0 ? (
                  <tr><td colSpan="8">
                    <div className="tx-empty">{t.lang === 'EN' ? 'No transactions found.' : 'Tidak ada transaksi ditemukan.'}</div>
                  </td></tr>
                ) : (
                  pageRows.map((item, idx) => {
                    const creatorName = item.user?.user_name || 'Admin';
                    const avatarColor = getAvatarColor(creatorName);
                    const rawDt = item.created_at;
                    let dateLine = '-', timeLine = '-';
                    if (rawDt) {
                      const dMatch = String(rawDt).match(/^(\d{4})-(\d{2})-(\d{2})/);
                      if (dMatch) dateLine = `${dMatch[3]}-${dMatch[2]}-${dMatch[1]}`;
                      const tMatch = String(rawDt).match(/[T ](\d{2}):(\d{2}):(\d{2})/);
                      if (tMatch) timeLine = `${tMatch[1]}:${tMatch[2]}:${tMatch[3]}`;
                    }
                    return (
                      <tr key={item.id}>
                        <td className="col-no td-muted">{startIdx + idx + 1}</td>
                        <td className="col-code"><span className="order-code-txt">{item.invoice_number}</span></td>
                        <td className="col-customer"><span className="product-name-txt">{toTitleCase(item.customer_name) || '-'}</span></td>
                        <td className="col-total"><span className="price-txt">{formatRupiah(item.total)}</span></td>
                        <td className="col-method">
                          <span className="badge-method" style={METHOD_STYLE[item.payment_method] || METHOD_STYLE.cash}>
                            {item.payment_method === 'cash' ? t.report.methods.cash : t.report.methods.qris}
                          </span>
                        </td>
                        <td className="col-created">
                          <div className="created-by-cell">
                            <div className="creator-avatar" style={{ background: avatarColor.bg, color: avatarColor.color }}>
                              {getInitials(creatorName)}
                            </div>
                            <span className="creator-name">{item.user?.user_name || 'System'}</span>
                          </div>
                        </td>
                        <td className="col-date">
                          <span className="date-line">{dateLine}</span>
                          <span className="time-line">{timeLine}</span>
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
          </div>

          <div className="pagination">
            <div className="pagination-info">
              {t.report.showing} {searchFiltered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + ROWS_PER_PAGE, searchFiltered.length)} {t.general.of} {searchFiltered.length} {t.lang === 'EN' ? 'transactions' : 'transaksi'}
            </div>
            <div className="pagination-btns">
              <button className="page-btn" onClick={() => goTo(currentPage - 1)} disabled={currentPage === 1}>
                <ChevronLeft size={15} />
              </button>
              {(() => {
                let start = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
                let end   = Math.min(totalPages, start + 2);
                if (totalPages <= 3) { start = 1; end = totalPages; }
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

      <DetailModal order={viewOrder} onClose={() => setViewOrder(null)} t={t} isDarkMode={isDarkMode} methodStyle={METHOD_STYLE} />
    </MainLayout>
  );
};

export default ReportPage;