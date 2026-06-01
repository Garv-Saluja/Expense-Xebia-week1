import { format, parseISO, isValid } from 'date-fns';

export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  if (!date) return '—';
  try {
    const d = typeof date === 'string' ? parseISO(date) : new Date(date);
    return isValid(d) ? format(d, fmt) : '—';
  } catch { return '—'; }
};

export const formatDateInput = (date) => {
  if (!date) return '';
  try {
    const d = typeof date === 'string' ? parseISO(date) : new Date(date);
    return isValid(d) ? format(d, 'yyyy-MM-dd') : '';
  } catch { return ''; }
};

export const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

export const getCategoryColor = (category) => {
  const colors = {
    'Food & Dining': { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
    'Transportation': { bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
    'Shopping': { bg: '#fce7f3', text: '#9d174d', dot: '#ec4899' },
    'Entertainment': { bg: '#ede9fe', text: '#5b21b6', dot: '#8b5cf6' },
    'Bills & Utilities': { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
    'Healthcare': { bg: '#d1fae5', text: '#065f46', dot: '#10b981' },
    'Travel': { bg: '#e0f2fe', text: '#0c4a6e', dot: '#0ea5e9' },
    'Education': { bg: '#fdf4ff', text: '#701a75', dot: '#d946ef' },
    'Personal Care': { bg: '#fff1f2', text: '#881337', dot: '#f43f5e' },
    'Home': { bg: '#ecfdf5', text: '#14532d', dot: '#22c55e' },
    'Investments': { bg: '#f0fdf4', text: '#166534', dot: '#4ade80' },
    'Other': { bg: '#f1f5f9', text: '#475569', dot: '#94a3b8' },
  };
  return colors[category] || colors['Other'];
};

export const getCategoryEmoji = (category) => {
  const emojis = {
    'Food & Dining': '🍽️', 'Transportation': '🚗', 'Shopping': '🛍️',
    'Entertainment': '🎬', 'Bills & Utilities': '💡', 'Healthcare': '🏥',
    'Travel': '✈️', 'Education': '📚', 'Personal Care': '💄',
    'Home': '🏠', 'Investments': '📈', 'Other': '📦',
  };
  return emojis[category] || '📦';
};

export const CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Bills & Utilities', 'Healthcare', 'Travel', 'Education',
  'Personal Care', 'Home', 'Investments', 'Other',
];

export const truncate = (str, len = 40) =>
  str && str.length > len ? str.slice(0, len) + '...' : str;

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};
