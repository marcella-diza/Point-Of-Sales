import React from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  TrendingUp, CreditCard, ShoppingBag,
  ClipboardList, AlertTriangle, ChevronDown
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Area
} from 'recharts';
import './DashboardPage.css';

const data = [
  { name: 'JAN', current: 3000000,  previous: 2400000  },
  { name: 'FEB', current: 3500000,  previous: 1398000  },
  { name: 'MAR', current: 2000000,  previous: 9800000  },
  { name: 'APR', current: 4780000,  previous: 3908000  },
  { name: 'MAY', current: 3890000,  previous: 4800000  },
  { name: 'JUN', current: 5390000,  previous: 3800000  },
  { name: 'JUL', current: 4490000,  previous: 4300000  },
  { name: 'AUG', current: 6390000,  previous: 2100000  },
  { name: 'SEP', current: 5890000,  previous: 3200000  },
  { name: 'OCT', current: 7390000,  previous: 4300000  },
  { name: 'NOV', current: 8590000,  previous: 1300000  },
  { name: 'DEC', current: 7890000,  previous: 5100000  },
];

const formatTooltip = (value) =>
  'Rp ' + (value / 1000000).toFixed(1) + 'jt';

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
            value="Rp 128.430.000"
            trend="+12.5%"
            trendUp={true}
            info="vs. last month"
            icon={<CreditCard size={22} color="#007bff" />}
            iconBg="#eef6ff"
          />
          <StatCard
            label="Total Transactions"
            value="1.240"
            trend="+5.2%"
            trendUp={true}
            info="Average 41 daily"
            icon={<ShoppingBag size={22} color="#9333ea" />}
            iconBg="#f5f3ff"
          />
          <StatCard
            label="Total Products"
            value="450"
            trend="+2.1%"
            trendUp={true}
            info="12 categories active"
            icon={<ClipboardList size={22} color="#ea580c" />}
            iconBg="#fff7ed"
          />
          <StatCard
            label="Low Stock"
            value="12"
            needsAction={true}
            info="Items under threshold"
            icon={<AlertTriangle size={22} color="#ef4444" />}
            iconBg="#fef2f2"
          />
        </div>

        {/* ── Chart Card ── */}
        <div className="card chart-card">
          <div className="chart-header">
            <div className="chart-title">
              <h2>Annual Sales Performance</h2>
              <p>Revenue trends for the current fiscal year</p>
            </div>
            <div className="chart-actions">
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
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#8a92a6' }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip formatter={(value) => [formatTooltip(value), '']} />
                <Line
                  type="monotone"
                  dataKey="current"
                  stroke="#007bff"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#007bff' }}
                  activeDot={{ r: 6 }}
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  fill="#007bff"
                  fillOpacity={0.05}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-color" style={{ backgroundColor: '#007bff' }} />
              Current Year Revenue
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ backgroundColor: '#cbd5e0' }} />
              Previous Year Revenue
            </div>
          </div>
        </div>

      </div>
    </MainLayout>
  );
};

export default DashboardPage;