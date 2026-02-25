import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  TrendingUp, CreditCard, ShoppingBag,
  ClipboardList, AlertTriangle, ChevronDown,
  Eye, Loader2
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Area
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { getDashboardData } from '../services/api';
import './DashboardPage.css';

const formatRupiah = (val) => 'Rp ' + Math.floor(val || 0).toLocaleString('id-ID');

const toTitleCase = (str) => {
  if (!str) return '';
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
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
  for (let i = 0; i < (name || '').length; i++) hash += name.charCodeAt(i);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const METHOD_STYLE = {
  qris: { background: '#eef2ff', color: '#6366f1' },
  cash: { background: '#f1f5f9', color: '#64748b' },
};

const StatCard = ({ label, value, trend, icon, iconBg, trendUp, info, needsAction }) => (
  <div className="card stat-card">
    {needsAction && (
      <span className="needs-action">Needs Action</span>
    )}
    <div className="stat-icon-wrapper" style={{ backgroundColor: iconBg }}>
      {icon}
    </div>
    <span className="stat-label">{label}</span>
    <span className="stat-value">{value}</span>
    <div className="stat-avg">
      {trend && (
        <span className={`stat-trend-pill ${trendUp ? 'trend-up' : ''}`}>
          {trendUp && <TrendingUp size={11} style={{ marginRight: 3 }} />}
          {trend}
        </span>
      )}
      {info && <span className="trend-info">{info}</span>}
    </div>
  </div>
);

const DashboardPage = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Date Filters
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [hasAutoSet, setHasAutoSet] = useState(false);

  useEffect(() => {
    fetchDashboard(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const fetchDashboard = async (m, y) => {
    try {
      setLoading(true);
      const data = await getDashboardData(m, y);
      setDashboardData(data);

      // Synchronize state with backend decision (especially useful when m is null)
      if (data.selected_month) {
        setSelectedMonth(data.selected_month);
      }
      if (data.selected_year) {
        setSelectedYear(data.selected_year);
      }
      setHasAutoSet(true);
    } catch (err) {
      console.error('Dashboard: fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const stats = dashboardData?.summary || {
    total_revenue: 0,
    total_transactions: 0,
    total_products: 0,
    low_stock: 0
  };

  const chartData = dashboardData?.monthly_chart || [];
  const recentOrders = dashboardData?.recent_orders || [];
  const availableYears = dashboardData?.available_years || [new Date().getFullYear()];
  const availableMonthNumbers = dashboardData?.available_months || [];

  const handleYearChange = (year) => {
    setSelectedYear(Number(year));
    setSelectedMonth(null); // Force backend to pick latest month for this year
  };

  return (
    <MainLayout>
      <div className="dashboard-page">

        {/* ── Page Header ── */}
        <div className="dashboard-header">
          <h2>Dashboard</h2>
          <span className="badge-dashboard">OVERVIEW</span>
        </div>

        {/* ── Stat Cards ── */}
        <div className="stats-grid">
          <StatCard
            label="Total Revenue"
            value={formatRupiah(stats.total_revenue)}
            info={`${formatRupiah(stats.total_revenue / (stats.total_transactions || 1))} Average`}
            icon={<CreditCard size={22} color="#007bff" />}
            iconBg="#eef6ff"
          />
          <StatCard
            label="Total Transactions"
            value={stats.total_transactions}
            info="Transactions this month"
            icon={<ShoppingBag size={22} color="#9333ea" />}
            iconBg="#f5f3ff"
          />
          <StatCard
            label="Total Products"
            value={stats.total_products}
            info="Active in inventory"
            icon={<ClipboardList size={22} color="#ea580c" />}
            iconBg="#fff7ed"
          />
          <StatCard
            label="Low Stock"
            value={stats.low_stock}
            needsAction={stats.low_stock > 0}
            info="Items under threshold"
            icon={<AlertTriangle size={22} color="#ef4444" />}
            iconBg="#fef2f2"
          />
        </div>

        {/* ── Chart Card ── */}
        <div className="card chart-card">
          <div className="chart-header">
            <div className="chart-title">
              <h2>Annual Sales TREND</h2>
              <p>Revenue distribution for {selectedYear}</p>
            </div>
            <div className="chart-actions">
              <div className="select-box-native">
                <select 
                  value={selectedMonth}
                  onChange={e => setSelectedMonth(Number(e.target.value))}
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
                  {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <ChevronDown size={15} className="select-chevron" />
              </div>
            </div>
          </div>

          <div className="chart-container">
            {loading ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 className="spinner" size={40} />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: '#8a92a6' }}
                    dy={10}
                    padding={{ left: 20, right: 20 }}
                  />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [formatRupiah(value), 'Revenue']}
                    labelFormatter={(label) => {
                      const fullMonths = {
                        'JAN': 'January', 'FEB': 'February', 'MAR': 'March', 'APR': 'April',
                        'MAY': 'May', 'JUN': 'June', 'JUL': 'July', 'AUG': 'August',
                        'SEP': 'September', 'OCT': 'October', 'NOV': 'November', 'DEC': 'December'
                      };
                      return fullMonths[label] || label;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#007bff"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#007bff' }}
                    activeDot={{ r: 6 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    fill="#007bff"
                    fillOpacity={0.05}
                    tooltipType="none"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default DashboardPage;