import React from 'react';

export default function DeleteModal({ isOpen, onClose, onConfirm, loading, count = 1 }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-body" style={{ textAlign: 'center', padding: '32px 28px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🗑️</div>
          <h2 className="modal-title" style={{ marginBottom: 10 }}>Delete {count > 1 ? `${count} expenses` : 'expense'}?</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
            This action cannot be undone. {count > 1 ? 'These expenses' : 'This expense'} will be permanently removed.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
              {loading ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
