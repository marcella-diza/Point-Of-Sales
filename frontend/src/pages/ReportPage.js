import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  CreditCard, ShoppingBag, Wallet,
  Search, FileSpreadsheet, FileText,
  ChevronDown, ChevronLeft, ChevronRight
} from 'lucide-react';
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
    value: 'Debit',
    trend: null,
    avg: '42 Transactions',
    icon: <Wallet size={22} color="#f59e0b" />,
    bg: '#fffbeb',
  },
];

const tableData = [
  { no: 1,  name: 'Nasi Goreng Spesial', qty: 3, total: 'Rp 75.000',  method: 'Debit', date: '30-09-2024', time: '11:00:00' },
  { no: 2,  name: 'Mie Ayam Bakso',      qty: 2, total: 'Rp 40.000',  method: 'Cash',  date: '30-09-2024', time: '11:22:10' },
  { no: 3,  name: 'Es Teh Manis',        qty: 5, total: 'Rp 25.000',  method: 'Debit', date: '30-09-2024', time: '12:05:33' },
  { no: 4,  name: 'Jus Alpukat',         qty: 2, total: 'Rp 30.000',  method: 'Cash',  date: '30-09-2024', time: '13:10:00' },
  { no: 5,  name: 'Keripik Tempe',       qty: 4, total: 'Rp 40.000',  method: 'Debit', date: '30-09-2024', time: '14:20:05' },
  { no: 6,  name: 'Pudding Cokelat',     qty: 1, total: 'Rp 15.000',  method: 'Cash',  date: '30-09-2024', time: '15:05:44' },
  { no: 7,  name: 'Sate Ayam',           qty: 2, total: 'Rp 60.000',  method: 'Debit', date: '30-09-2024', time: '15:40:22' },
  { no: 8,  name: 'Es Krim Vanila',      qty: 3, total: 'Rp 36.000',  method: 'Debit', date: '30-09-2024', time: '16:30:00' },
  { no: 9,  name: 'Kacang Goreng',       qty: 6, total: 'Rp 30.000',  method: 'Cash',  date: '01-10-2024', time: '09:15:00' },
  { no: 10, name: 'Es Teh Manis',        qty: 4, total: 'Rp 20.000',  method: 'Debit', date: '01-10-2024', time: '10:30:00' },
];

const METHOD_STYLE = {
  Debit: { background: '#eef2ff', color: '#6366f1' },
  Cash:  { background: '#f1f5f9', color: '#64748b' },
};

const ReportPage = () => {
  const [search, setSearch]       = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = tableData.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const startIdx   = (currentPage - 1) * ROWS_PER_PAGE;
  const pageRows   = filtered.slice(startIdx, startIdx + ROWS_PER_PAGE);

  const goTo = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Reset to page 1 when search changes
  const handleSearch = (val) => {
    setSearch(val);
    setCurrentPage(1);
  };

  return (
    <MainLayout>
      <div className="report-container">

        {/* ── Page Header ── */}
        <div className="report-header">
          <div className="report-title">
            <h2>Sales Report</h2>
            <span className="badge-report">TRANSACTIONS</span>
          </div>
        </div>

        {/* ── Summary Cards ── */}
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

        {/* ── Controls ── */}
        <div className="report-controls-row">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search transactions..."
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
            <button className="btn-export excel">
              <FileSpreadsheet size={16} /> Export Excel
            </button>
            <button className="btn-export pdf">
              <FileText size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="card report-table-card">
          <table className="report-table">
            <thead>
              <tr>
                <th className="col-no">No</th>
                <th className="col-name">Product Name</th>
                <th className="col-qty">Qty</th>
                <th className="col-total">Total Price</th>
                <th className="col-method">Payment Method</th>
                <th className="col-date">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map(item => (
                <tr key={item.no}>
                  <td className="col-no td-muted">{item.no}</td>
                  <td className="col-name">
                    <span className="product-name-txt">{item.name}</span>
                  </td>
                  <td className="col-qty td-center">{item.qty}</td>
                  <td className="col-total">
                    <span className="price-txt">{item.total}</span>
                  </td>
                  <td className="col-method">
                    <span
                      className="badge-method"
                      style={METHOD_STYLE[item.method] || METHOD_STYLE.Cash}
                    >
                      {item.method}
                    </span>
                  </td>
                  <td className="col-date">
                    <span className="date-line">{item.date}</span>
                    <span className="time-line">{item.time}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <div className="pagination-info">
              Showing {filtered.length === 0 ? 0 : startIdx + 1} – {Math.min(startIdx + ROWS_PER_PAGE, filtered.length)} of {filtered.length} transactions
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
    </MainLayout>
  );
};

export default ReportPage;