import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import ExpenseModal from '../components/expenses/ExpenseModal';
import DeleteModal from '../components/expenses/DeleteModal';
import { expenseService } from '../services/api';
import { formatCurrency, formatDate, getCategoryColor, getCategoryEmoji, CATEGORIES, debounce } from '../utils/helpers';

const SortIcon = ({ active, dir }) => (
  <span style={{ marginLeft: 4, opacity: active ? 1 : 0.3, color: active ? 'var(--accent)' : 'inherit' }}>
    {active ? (dir === 'asc' ? '↑' : '↓') : '↕'}
  </span>
);

export default function Expenses() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // null = selected, string = id
  const [selected, setSelected] = useState(new Set());

  const [filters, setFilters] = useState({
    search: '', category: 'All', startDate: '', endDate: '',
    sortBy: 'date', sortOrder: 'desc',
  });

  const debouncedSearch = useCallback(
    debounce((val) => {
      setFilters(f => ({ ...f, search: val }));
      setPage(1);
    }, 400),
    []
  );

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...filters };
      if (filters.category === 'All') delete params.category;
      if (!filters.search) delete params.search;
      if (!filters.startDate) delete params.startDate;
      if (!filters.endDate) delete params.endDate;

      const { data } = await expenseService.getAll(params);
      setExpenses(data.data);
      setTotal(data.total);
      setPages(data.pages);
      setSelected(new Set());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  // Open modal from URL param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('add') === 'true') {
      setShowModal(true);
      navigate('/expenses', { replace: true });
    }
  }, [location.search, navigate]);

  const handleFilterChange = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setPage(1);
  };

  const handleSort = (field) => {
    setFilters(f => ({
      ...f,
      sortBy: field,
      sortOrder: f.sortBy === field && f.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editExpense) {
        await expenseService.update(editExpense._id, data);
      } else {
        await expenseService.create(data);
      }
      fetchExpenses();
      setShowModal(false);
      setEditExpense(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      if (deleteTarget === 'selected') {
        await expenseService.deleteMultiple([...selected]);
      } else {
        await expenseService.delete(deleteTarget);
      }
      fetchExpenses();
      setShowDelete(false);
      setDeleteTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSelect = (id) => {
    setSelected(s => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleAll = () => {
    setSelected(s => s.size === expenses.length ? new Set() : new Set(expenses.map(e => e._id)));
  };

  const openEdit = (exp) => { setEditExpense(exp); setShowModal(true); };
  const openDeleteOne = (id) => { setDeleteTarget(id); setShowDelete(true); };
  const openDeleteSelected = () => { setDeleteTarget('selected'); setShowDelete(true); };

  const clearFilters = () => {
    setFilters({ search: '', category: 'All', startDate: '', endDate: '', sortBy: 'date', sortOrder: 'desc' });
    if (searchRef.current) searchRef.current.value = '';
    setPage(1);
  };

  const hasFilters = filters.search || filters.category !== 'All' || filters.startDate || filters.endDate;

  return (
    <AppShell
      title="Expenses"
      subtitle={`${total} transaction${total !== 1 ? 's' : ''} found`}
      actions={
        <button className="btn btn-accent" onClick={() => { setEditExpense(null); setShowModal(true); }}>
          + Add Expense
        </button>
      }
    >
      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
        <div className="filter-bar">
          <div className="search-wrapper">
            <span className="input-icon" style={{ left: 12 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
            </span>
            <input
              ref={searchRef}
              type="text" className="form-input input-with-icon"
              placeholder="Search expenses…"
              onChange={e => debouncedSearch(e.target.value)}
              style={{ minWidth: 220 }}
            />
          </div>

          <select className="form-select" style={{ width: 'auto', minWidth: 160 }} value={filters.category}
            onChange={e => handleFilterChange('category', e.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <input type="date" className="form-input" style={{ width: 'auto' }}
            value={filters.startDate} onChange={e => handleFilterChange('startDate', e.target.value)}
            placeholder="From date" />

          <input type="date" className="form-input" style={{ width: 'auto' }}
            value={filters.endDate} onChange={e => handleFilterChange('endDate', e.target.value)}
            placeholder="To date" />

          {hasFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>✕ Clear</button>
          )}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selected.size > 0 && (
        <div className="alert alert-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{selected.size} expense{selected.size > 1 ? 's' : ''} selected</span>
          <button className="btn btn-danger btn-sm" onClick={openDeleteSelected}>Delete selected</button>
        </div>
      )}

      {/* Table Card */}
      <div className="card">
        {loading ? (
          <div style={{ padding: '40px 0' }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{ display: 'flex', gap: 16, padding: '14px 24px', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                <div className="skeleton" style={{ width: 16, height: 16, borderRadius: 4 }}/>
                <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 10 }}/>
                <div style={{ flex: 1 }}><div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 6 }}/><div className="skeleton" style={{ height: 12, width: '30%' }}/></div>
                <div className="skeleton" style={{ width: 80, height: 14 }}/>
                <div className="skeleton" style={{ width: 80, height: 14 }}/>
                <div className="skeleton" style={{ width: 60, height: 14 }}/>
              </div>
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{hasFilters ? '🔍' : '🧾'}</div>
            <div className="empty-title">{hasFilters ? 'No results found' : 'No expenses yet'}</div>
            <div className="empty-desc">{hasFilters ? 'Try adjusting your filters' : 'Add your first expense to get started'}</div>
            {!hasFilters && (
              <button className="btn btn-accent" onClick={() => setShowModal(true)}>+ Add Expense</button>
            )}
            {hasFilters && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>
                      <input type="checkbox" checked={selected.size === expenses.length && expenses.length > 0}
                        onChange={toggleAll} style={{ cursor: 'pointer' }} />
                    </th>
                    <th style={{ cursor: 'default', width: 44 }}></th>
                    <th onClick={() => handleSort('title')}>Title <SortIcon active={filters.sortBy === 'title'} dir={filters.sortOrder}/></th>
                    <th style={{ cursor: 'default' }}>Category</th>
                    <th onClick={() => handleSort('date')}>Date <SortIcon active={filters.sortBy === 'date'} dir={filters.sortOrder}/></th>
                    <th onClick={() => handleSort('amount')} style={{ textAlign: 'right' }}>Amount <SortIcon active={filters.sortBy === 'amount'} dir={filters.sortOrder}/></th>
                    <th style={{ textAlign: 'right', cursor: 'default' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map(exp => {
                    const colors = getCategoryColor(exp.category);
                    return (
                      <tr key={exp._id} style={{ transition: 'background 0.15s' }}>
                        <td>
                          <input type="checkbox" checked={selected.has(exp._id)}
                            onChange={() => toggleSelect(exp._id)} style={{ cursor: 'pointer' }} />
                        </td>
                        <td>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17 }}>
                            {getCategoryEmoji(exp.category)}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{exp.title}</div>
                          {exp.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.description}</div>}
                        </td>
                        <td>
                          <span className="category-badge" style={{ background: colors.bg, color: colors.text }}>
                            {exp.category}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{formatDate(exp.date)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'var(--font-display)', fontSize: 15 }}>
                          {formatCurrency(exp.amount)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                            <button className="btn btn-icon btn-sm" onClick={() => openEdit(exp)} title="Edit">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button className="btn btn-icon btn-sm" onClick={() => openDeleteOne(exp._id)} title="Delete" style={{ color: 'var(--danger)' }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="pagination">
                <button className="page-btn" onClick={() => setPage(1)} disabled={page === 1}>«</button>
                <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
                {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                  const p = page <= 4 ? i + 1 : page - 3 + i;
                  if (p < 1 || p > pages) return null;
                  return (
                    <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                  );
                })}
                <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === pages}>›</button>
                <button className="page-btn" onClick={() => setPage(pages)} disabled={page === pages}>»</button>
              </div>
            )}

            {/* Table Footer */}
            <div style={{ padding: '12px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)' }}>
              <span>Showing {expenses.length} of {total} expenses</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                Page total: {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))}
              </span>
            </div>
          </>
        )}
      </div>

      <ExpenseModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditExpense(null); }}
        onSubmit={handleSubmit}
        expense={editExpense}
        loading={submitting}
      />

      <DeleteModal
        isOpen={showDelete}
        onClose={() => { setShowDelete(false); setDeleteTarget(null); }}
        onConfirm={handleDelete}
        loading={submitting}
        count={deleteTarget === 'selected' ? selected.size : 1}
      />
    </AppShell>
  );
}
