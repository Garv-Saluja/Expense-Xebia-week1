import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import AppShell from '../components/layout/AppShell';
import { dashboardService } from '../services/api';
import { formatCurrency, getCategoryEmoji, getCategoryColor } from '../utils/helpers';

const COLORS = ['#c8a97e','#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#0ea5e9','#f43f5e','#4ade80','#d946ef','#94a3b8'];

const ChartCard = ({ title, subtitle, children }) => (
  <div className="card" style={{ marginBottom: 20 }}>
    <div className="card-header">
      <span className="card-title">{title}</span>
      {subtitle && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{subtitle}</span>}
    </div>
    <div className="card-body" style={{ padding: '16px 12px 12px' }}>{children}</div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || 'var(--text-secondary)' }}>
          {p.name}: {formatCurrency(p.value)}
        </div>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.getStats()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell title="Analytics">
        <div className="loading-spinner"><div className="spinner"/></div>
      </AppShell>
    );
  }

  const noData = !stats || (!stats.categoryBreakdown?.length && !stats.monthlyTrend?.length);

  return (
    <AppShell title="Analytics" subtitle="Insights into your spending">
      {noData ? (
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-icon">📊</div>
          <div className="empty-title">No data to analyze yet</div>
          <div className="empty-desc">Add some expenses to see detailed analytics here</div>
        </div>
      ) : (
        <>
          {/* Summary Row */}
          <div className="stats-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'Total Tracked', value: formatCurrency(stats.totalExpenses), icon: '💰' },
              { label: 'This Month', value: formatCurrency(stats.monthlyTotal), icon: '📅' },
              { label: 'Avg per Transaction', value: stats.totalCount ? formatCurrency(stats.totalExpenses / stats.totalCount) : '$0', icon: '📊' },
              { label: 'Categories Used', value: stats.categoryBreakdown?.length || 0, icon: '🏷️' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div className="stat-header">
                  <div className="stat-icon" style={{ background: 'var(--accent-light)' }}>{s.icon}</div>
                </div>
                <div className="stat-value" style={{ fontSize: 26 }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="dashboard-grid">
            {/* Monthly Trend */}
            <ChartCard title="Monthly Spending Trend" subtitle="6-month view">
              {stats.monthlyTrend?.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={stats.monthlyTrend} margin={{ left: 0, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(1)}k`}/>
                    <Tooltip content={<CustomTooltip />}/>
                    <Line type="monotone" dataKey="total" name="Total" stroke="#c8a97e" strokeWidth={2.5} dot={{ fill: '#c8a97e', r: 5 }} activeDot={{ r: 7 }}/>
                  </LineChart>
                </ResponsiveContainer>
              ) : <div className="empty-state" style={{ padding: '30px 0' }}><p>Not enough data</p></div>}
            </ChartCard>

            {/* Pie Chart */}
            <ChartCard title="Spending Distribution" subtitle="This month">
              {stats.categoryBreakdown?.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={stats.categoryBreakdown} dataKey="total" nameKey="category" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} label={({ percentage }) => `${percentage}%`} labelLine={false}>
                      {stats.categoryBreakdown.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]}/>
                      ))}
                    </Pie>
                    <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="empty-state" style={{ padding: '30px 0' }}><p>No data this month</p></div>}
            </ChartCard>
          </div>

          {/* Category Breakdown Bar */}
          <ChartCard title="Category Breakdown" subtitle="Spending by category this month">
            {stats.categoryBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stats.categoryBreakdown} margin={{ left: 0, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={50}/>
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`}/>
                  <Tooltip formatter={v => formatCurrency(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}/>
                  <Bar dataKey="total" name="Amount" radius={[6, 6, 0, 0]} maxBarSize={50}>
                    {stats.categoryBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]}/>
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: '30px 0' }}><p>No data this month</p></div>}
          </ChartCard>

          {/* Category Detail Table */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Category Details</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>This month</span>
            </div>
            <div className="table-wrapper">
              {stats.categoryBreakdown?.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Transactions</th>
                      <th>Total</th>
                      <th>% of Spending</th>
                      <th>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.categoryBreakdown.map((cat, i) => {
                      const colors = getCategoryColor(cat.category);
                      return (
                        <tr key={cat.category}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: 8, background: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                                {getCategoryEmoji(cat.category)}
                              </div>
                              <span style={{ fontWeight: 500 }}>{cat.category}</span>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{cat.count}</td>
                          <td style={{ fontWeight: 600 }}>{formatCurrency(cat.total)}</td>
                          <td>{cat.percentage}%</td>
                          <td style={{ width: 140 }}>
                            <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${cat.percentage}%`, background: COLORS[i % COLORS.length], borderRadius: 3, transition: 'width 0.6s ease' }}/>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state" style={{ padding: '40px 0' }}><p>No category data this month</p></div>
              )}
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
