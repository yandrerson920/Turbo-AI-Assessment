export interface User {
  id: number;
  email: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  color: string;
  notes_count: number;
  created_at: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  category: number | null;
  category_name: string | null;
  category_color: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginResponse extends AuthTokens {
  user: User;
}

export interface ApiError {
  detail?: string;
  [key: string]: string | string[] | undefined;
}

// Category color mapping - matching Figma exactly
export const CATEGORY_COLORS: Record<string, { dot: string; bg: string }> = {
  'Random Thoughts': { dot: '#E8998D', bg: '#F5D5CE' },
  'School': { dot: '#ECC94B', bg: '#FAF0C8' },
  'Personal': { dot: '#68D391', bg: '#C6F6D5' },
};

// Get background color for category
export const getCategoryBgColor = (categoryName: string | null): string => {
  if (!categoryName) return '#F5EDE4';
  return CATEGORY_COLORS[categoryName]?.bg || '#F5EDE4';
};

// Get dot color for category
export const getCategoryDotColor = (categoryName: string | null): string => {
  if (!categoryName) return '#718096';
  return CATEGORY_COLORS[categoryName]?.dot || '#718096';
};
