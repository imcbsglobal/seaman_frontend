/**
 * Global Component Index
 * Export all reusable components from this single entry point
 */

// Common Components
export { default as Button } from './common/Button';
export { default as Input } from './common/Input';
export { default as Card } from './common/Card';
export { default as Dropdown } from './common/Dropdown';
export { default as MasterDropdown } from './common/MasterDropdown';
export { default as Tabs } from './common/Tabs';

// Data Components
export { default as Table } from './data/Table';
export { default as Pagination } from './data/Pagination';
export { default as SearchBar } from './data/SearchBar';

// Data Display Components
export { default as StatusBadge } from './data-display/StatusBadge';
export { default as EmptyState } from './data-display/EmptyState';

// Form Components
export { default as DatePicker } from './forms/DatePicker';

// Feedback Components
export { default as Toast } from './feedback/Toast';
export { default as ConfirmDialog } from './feedback/ConfirmDialog';
export { default as NotificationContainer } from './feedback/NotificationContainer';

// Layout Components
export { default as PageLayout } from './layout/PageLayout';
export { default as Breadcrumbs } from './layout/Breadcrumbs';

// Keep existing components if present (for backward compatibility)
export { default as Modal } from '../shared/Modal';
