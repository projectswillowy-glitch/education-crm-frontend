export const APP_CONFIG = {
  name: 'Elevate CRM',
  description: 'Customer Relationship Management System',
  version: '1.0.0',
  author: 'Your Company',

  // Theme and UI settings
  theme: {
    defaultFont: 'Plus Jakarta Sans',
    sidebarWidth: 'calc(var(--spacing) * 66)',
    headerHeight: 'calc(var(--spacing) * 16)',
  },

  // Navigation settings
  navigation: {
    showQuickCreate: false,
    collapsibleSidebar: true,
  },
} as const;

// Environment-specific configurations
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';

// Export individual config sections for easier imports
export const { theme, navigation } = APP_CONFIG;
