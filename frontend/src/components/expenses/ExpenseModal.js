import React, { useState, useEffect } from 'react';
import { CATEGORIES, formatDateInput } from '../../utils/helpers';

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const INITIAL_FORM = {
  title: '', amount: '', category: '', date: '', description: ''
};

export default function ExpenseModal({ isOpen, onClose, onSubmit, expense, loading }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (expense) {
      setForm({
        title: expense.title || '',
        amount: expense.amount?.toString() || '',
        category: expense.category || '',
        date: formatDateInput(expense.date),
        description: expense.description || '',
      });
    } else {
      setForm({ ...INITIAL_FORM, date: formatDateInput(new Date()) });
    }
    setError('');
  }, [expense, isOpen]);

  if (!isOpen) return null;

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) return setError('Title is required');
    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0) return setError('Enter a valid amount');
    if (!form.category) return setError('Select a category');
    if (!form.date) return setError('Date is required');

    try {
      await onSubmit({ ...form, amount: parseFloat(form.amount) });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleOverlayClick = e => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{expense ? 'Edit Expense' : 'New Expense'}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close"><CloseIcon /></button>
        </div>

        <div className="modal-body">
          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text" name="title" className="form-input"
                placeholder="e.g. Grocery shopping" value={form.title}
                onChange={handleChange} maxLength={100} autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Amount *</label>
                <div className="input-wrapper">
                  <span className="input-icon" style={{ left: 12, fontSize: 14 }}>$</span>
                  <input
                    type="number" name="amount" className="form-input input-with-icon"
                    placeholder="0.00" value={form.amount}
                    onChange={handleChange} min="0.01" step="0.01"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Date *</label>
                <input
                  type="date" name="date" className="form-input"
                  value={form.date} onChange={handleChange}
                  max={formatDateInput(new Date())}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select name="category" className="form-select" value={form.category} onChange={handleChange}>
                <option value="">Select a category…</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Description <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
              <textarea
                name="description" className="form-textarea"
                placeholder="Add notes or details…" value={form.description}
                onChange={handleChange} maxLength={500}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-accent" disabled={loading}>
                {loading ? 'Saving…' : expense ? 'Save Changes' : 'Add Expense'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
