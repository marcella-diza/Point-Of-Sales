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
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './DashboardPage.css';

const formatRupiah = (val) => 'Rp ' + Math.floor(val || 0).toLocaleString('id-ID');

const toTitleCase = (str) => {
  if (!str) return '';
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const getInitials = (name) =>
  (name || 'A').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

const METHOD_STYLE = {
  qris: { background: '#eef2ff', color: '#6366f1' },
  cash: { background: '#f1f5f9', color: '#64748b' },
};

const StatCard = ({ label, value, trend, icon, iconBg, trendUp, info, needsAction }) => (
  <div className="card stat-card">
    {needsAction && (
      <span className="needs-action">{needsAction}</span>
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
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Date Filters
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [hasAutoSet, setHasAutoSet] = useState(false);
  const [lang, setLangState] = useState(getLanguage());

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
    const s = name || '';
    for (let i = 0; i < s.length; i++) hash += s.charCodeAt(i);
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  };

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t = translations[lang];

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

  const monthNames = [
    t.dashboard.months.january, t.dashboard.months.february, t.dashboard.months.march,
    t.dashboard.months.april, t.dashboard.months.may, t.dashboard.months.june,
    t.dashboard.months.july, t.dashboard.months.august, t.dashboard.months.september,
    t.dashboard.months.october, t.dashboard.months.november, t.dashboard.months.december
  ];

    const SHORT_TO_TRANSLATED = {
    'JAN': t.dashboard.months_short.jan,
    'FEB': t.dashboard.months_short.feb,
    'MAR': t.dashboard.months_short.mar,
    'APR': t.dashboard.months_short.apr,
    'MAY': t.dashboard.months_short.may,
    'JUN': t.dashboard.months_short.jun,
    'JUL': t.dashboard.months_short.jul,
    'AUG': t.dashboard.months_short.aug,
    'SEP': t.dashboard.months_short.sep,
    'OCT': t.dashboard.months_short.oct,
    'NOV': t.dashboard.months_short.nov,
    'DEC': t.dashboard.months_short.dec,
  };

    const translatedChartData = (dashboardData?.monthly_chart || []).map(item => ({
    ...item,
    name: SHORT_TO_TRANSLATED[item.name] || item.name,
  }));

  const stats = dashboardData?.summary || {
    total_revenue: 0,
    total_transactions: 0,
    total_products: 0,
    low_stock: 0
  };

  const chartData = dashboardData?.monthly_chart || [];
  const recentOrders = dashboardData?.recent_orders || [];
  const availableYears = dashboardData?.available_years || [new Date().getFullYear()];
  
  // Logic to ensure current month is always available
  const now = new Date();
  const currentMonthNum = now.getMonth() + 1;
  const currentYearNum = now.getFullYear();
  let availableMonthNumbers = [...(dashboardData?.available_months || [])];
  
  if (selectedYear === currentYearNum && !availableMonthNumbers.includes(currentMonthNum)) {
    availableMonthNumbers.push(currentMonthNum);
    availableMonthNumbers.sort((a, b) => a - b);
  }

  const handleYearChange = (year) => {
    setSelectedYear(Number(year));
    setSelectedMonth(null); // Force backend to pick latest month for this year
  };

  return (
    <MainLayout>
      <div className="dashboard-page">

        {/* ── Page Header ── */}
        <div className="dashboard-header">
          <h2>{t.dashboard.dashboard}</h2>
          <span className="badge-dashboard">{t.dashboard.overview}</span>
        </div>

        {/* ── Stat Cards ── */}
        <div className="stats-grid">
          <StatCard
            label={t.dashboard.total_revenue}
            value={formatRupiah(stats.total_revenue)}
            info={`${formatRupiah(stats.total_revenue / (stats.total_transactions || 1))} ${t.dashboard.average}`}
            icon={<CreditCard size={22} color="var(--primary)" />}
            iconBg={isDarkMode ? 'rgba(59, 130, 246, 0.1)' : '#eef6ff'}
          />
          <StatCard
            label={t.dashboard.total_transactions}
            value={stats.total_transactions}
            info={t.dashboard.transactions_this_month}
            icon={<ShoppingBag size={22} color={isDarkMode ? '#a855f7' : '#9333ea'} />}
            iconBg={isDarkMode ? 'rgba(168, 85, 247, 0.1)' : '#f5f3ff'}
          />
          <StatCard
            label={t.dashboard.total_products}
            value={stats.total_products}
            info={t.dashboard.active_in_inventory}
            icon={<ClipboardList size={22} color={isDarkMode ? '#fb923c' : '#ea580c'} />}
            iconBg={isDarkMode ? 'rgba(251, 146, 60, 0.1)' : '#fff7ed'}
          />
          <StatCard
            label={t.dashboard.low_stock}
            value={stats.low_stock}
            needsAction={stats.low_stock > 0 ? t.dashboard.need_action : null}
            info={t.dashboard.items_running_low}
            icon={<AlertTriangle size={22} color={isDarkMode ? '#f87171' : '#ef4444'} />}
            iconBg={isDarkMode ? 'rgba(248, 113, 113, 0.1)' : '#fef2f2'}
          />
        </div>

        {/* ── Chart Card ── */}
        <div className="card chart-card">
          <div className="chart-header">
            <div className="chart-title">
              <h2>{t.dashboard.annual_sales_trend}</h2>
              <p>{t.dashboard.revenue_distribution} {selectedYear}</p>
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
                <LineChart data={translatedChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    vertical={false} 
                    stroke={isDarkMode ? '#334155' : '#f0f0f0'} 
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: isDarkMode ? 'var(--text-secondary)' : '#8a92a6' }}
                    dy={10}
                    padding={{ left: 20, right: 20 }}
                  />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--card-bg)', 
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                      borderRadius: '8px',
                      boxShadow: 'var(--card-shadow)'
                    }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                    labelStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                    formatter={(value) => [formatRupiah(value), t.dashboard.revenue]}
                    labelFormatter={(label) => {
                      const fullMonths = {
                        [t.dashboard.months_short.jan]: t.dashboard.months.january,
                        [t.dashboard.months_short.feb]: t.dashboard.months.february,
                        [t.dashboard.months_short.mar]: t.dashboard.months.march,
                        [t.dashboard.months_short.apr]: t.dashboard.months.april,
                        [t.dashboard.months_short.may]: t.dashboard.months.may,
                        [t.dashboard.months_short.jun]: t.dashboard.months.june,
                        [t.dashboard.months_short.jul]: t.dashboard.months.july,
                        [t.dashboard.months_short.aug]: t.dashboard.months.august,
                        [t.dashboard.months_short.sep]: t.dashboard.months.september,
                        [t.dashboard.months_short.oct]: t.dashboard.months.october,
                        [t.dashboard.months_short.nov]: t.dashboard.months.november,
                        [t.dashboard.months_short.dec]: t.dashboard.months.december,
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