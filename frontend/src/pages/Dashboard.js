import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import AppShell from '../components/layout/AppShell';
import { dashboardService } from '../services/api';
import { formatCurrency, formatDate, getCategoryColor, getCategoryEmoji } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ icon, label, value, badge, badgeType, sub }) => (
  <div className="stat-card fade-in-up">
    <div className="stat-header">
      <div className="stat-icon" style={{ background: 'var(--accent-light)' }}>{icon}</div>
      {badge !== undefined && (
        <span className={`stat-badge ${badgeType}`}>
          {badgeType === 'up' ? '↑' : '↓'} {Math.abs(badge)}%
        </span>
      )}
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
    {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', boxShadow: 'var(--shadow-md)', fontSize: 13 }}>
      <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)' }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>
          {formatCurrency(p.value)}
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await dashboardService.getStats();
        setStats(data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const greet = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const COLORS = ['#c8a97e','#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#0ea5e9','#f43f5e','#4ade80','#d946ef','#94a3b8'];

  if (loading) {
    return (
      <AppShell title="Dashboard">
        <div className="stats-grid">
          {[1,2,3,4].map(i => (
            <div key={i} className="stat-card">
              <div className="skeleton" style={{ height: 42, width: 42, borderRadius: 12, marginBottom: 14 }} />
              <div className="skeleton" style={{ height: 36, width: '60%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '40%' }} />
            </div>
          ))}
        </div>
      </AppShell>
    );
  }

  const topCategory = stats?.categoryBreakdown?.[0];

  return (
    <AppShell
      title="Dashboard"
      subtitle={`${greet()}, ${user?.name?.split(' ')[0]} 👋`}
      actions={
        <button className="btn btn-accent btn-sm" onClick={() => navigate('/expenses?add=true')}>
          + Add Expense
        </button>
      }
    >
      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          icon="💳"
          label="Total Spent"
          value={formatCurrency(stats?.totalExpenses || 0)}
          sub={`${stats?.totalCount || 0} transactions total`}
        />
        <StatCard
          icon="📅"
          label="This Month"
          value={formatCurrency(stats?.monthlyTotal || 0)}
          badge={stats?.monthChange}
          badgeType={stats?.monthChange >= 0 ? 'down' : 'up'}
          sub={`${stats?.monthlyCount || 0} transactions`}
        />
        <StatCard
          icon="🏆"
          label="Top Category"
          value={topCategory?.category || '—'}
          sub={topCategory ? formatCurrency(topCategory.total) : 'No expenses yet'}
        />
        <StatCard
          icon="📊"
          label="Daily Average"
          value={formatCurrency(stats?.monthlyTotal ? stats.monthlyTotal / new Date().getDate() : 0)}
          sub="This month"
        />
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid" style={{ marginBottom: 20 }}>
        {/* Trend Chart */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Spending Trend</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Last 6 months</span>
          </div>
          <div className="card-body" style={{ padding: '16px 8px 8px' }}>
            {stats?.monthlyTrend?.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={stats.monthlyTrend} margin={{ left: 0, right: 10 }}>
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#c8a97e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#c8a97e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(1)}k`}/>
                  <Tooltip content={<CustomTooltip />}/>
                  <Area type="monotone" dataKey="total" stroke="#c8a97e" strokeWidth={2.5} fill="url(#grad)" dot={{ fill: '#c8a97e', r: 4 }} activeDot={{ r: 6 }}/>
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-icon">📊</div>
                <p className="empty-title">No data yet</p>
                <p className="empty-desc">Add expenses to see your trends</p>
              </div>
            )}
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">By Category</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>This month</span>
          </div>
          <div className="card-body" style={{ padding: '16px 8px 8px' }}>
            {stats?.categoryBreakdown?.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={stats.categoryBreakdown} dataKey="total" nameKey="category" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3}>
                      {stats.categoryBreakdown.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]}/>
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}/>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  {stats.categoryBreakdown.slice(0, 5).map((cat, i) => (
                    <div key={cat.category} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }}/>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{getCategoryEmoji(cat.category)} {cat.category}</span>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{cat.percentage}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-icon">🥧</div>
                <p className="empty-title">No data this month</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bar Chart + Recent Transactions */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Category Breakdown</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>This month</span>
          </div>
          <div className="card-body" style={{ padding: '16px 8px 8px' }}>
            {stats?.categoryBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.categoryBreakdown} margin={{ left: 0, right: 10 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false}/>
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`}/>
                  <YAxis dataKey="category" type="category" width={110} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false}/>
                  <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}/>
                  <Bar dataKey="total" fill="#c8a97e" radius={[0, 4, 4, 0]} maxBarSize={20}/>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-icon">📊</div>
                <p className="empty-title">No expenses this month</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Transactions</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/expenses')}>View all</button>
          </div>
          <div>
            {stats?.recentExpenses?.length > 0 ? (
              stats.recentExpenses.map(exp => {
                const colors = getCategoryColor(exp.category);
                return (
                  <div key={exp._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px', borderBottom: '1px solid var(--border)' }}
                    className="recent-item">
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                      {getCategoryEmoji(exp.category)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(exp.date, 'MMM d')}</div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0 }}>
                      -{formatCurrency(exp.amount)}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-icon">🧾</div>
                <p className="empty-title">No transactions yet</p>
                <p className="empty-desc">Add your first expense to get started</p>
                <button className="btn btn-accent btn-sm" onClick={() => navigate('/expenses?add=true')}>+ Add Expense</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
