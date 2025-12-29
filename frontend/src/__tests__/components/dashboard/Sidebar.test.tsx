/**
 * Tests for Sidebar component.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import type { Category } from '@/types';

const mockCategories: Category[] = [
  { id: 1, name: 'Random Thoughts', color: '#E8998D', notes_count: 5, created_at: '2024-01-01' },
  { id: 2, name: 'School', color: '#ECC94B', notes_count: 3, created_at: '2024-01-01' },
  { id: 3, name: 'Personal', color: '#68D391', notes_count: 2, created_at: '2024-01-01' },
];

describe('Sidebar', () => {
  const defaultProps = {
    categories: mockCategories,
    selectedCategoryId: null,
    onSelectCategory: jest.fn(),
    totalNotes: 10,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders "All Categories" button', () => {
    render(<Sidebar {...defaultProps} />);
    expect(screen.getByText('All Categories')).toBeInTheDocument();
  });

  it('renders all category names', () => {
    render(<Sidebar {...defaultProps} />);
    
    expect(screen.getByText('Random Thoughts')).toBeInTheDocument();
    expect(screen.getByText('School')).toBeInTheDocument();
    expect(screen.getByText('Personal')).toBeInTheDocument();
  });

  it('renders notes count for each category', () => {
    render(<Sidebar {...defaultProps} />);
    
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('calls onSelectCategory with null when "All Categories" is clicked', () => {
    const onSelectCategory = jest.fn();
    render(<Sidebar {...defaultProps} onSelectCategory={onSelectCategory} />);
    
    fireEvent.click(screen.getByText('All Categories'));
    expect(onSelectCategory).toHaveBeenCalledWith(null);
  });

  it('calls onSelectCategory with category id when category is clicked', () => {
    const onSelectCategory = jest.fn();
    render(<Sidebar {...defaultProps} onSelectCategory={onSelectCategory} />);
    
    fireEvent.click(screen.getByText('Random Thoughts'));
    expect(onSelectCategory).toHaveBeenCalledWith(1);
    
    fireEvent.click(screen.getByText('School'));
    expect(onSelectCategory).toHaveBeenCalledWith(2);
  });

  it('applies selected styles to "All Categories" when selectedCategoryId is null', () => {
    render(<Sidebar {...defaultProps} selectedCategoryId={null} />);
    
    const allCategoriesButton = screen.getByText('All Categories').closest('button');
    expect(allCategoriesButton?.className).toContain('bg-[#E8E2DB]');
    expect(allCategoriesButton?.className).toContain('font-medium');
  });

  it('applies selected styles to selected category', () => {
    render(<Sidebar {...defaultProps} selectedCategoryId={1} />);
    
    const randomThoughtsButton = screen.getByText('Random Thoughts').closest('button');
    expect(randomThoughtsButton?.className).toContain('bg-[#E8E2DB]');
  });

  it('does not apply selected styles to unselected categories', () => {
    render(<Sidebar {...defaultProps} selectedCategoryId={1} />);
    
    const schoolButton = screen.getByText('School').closest('button');
    expect(schoolButton?.className).not.toContain('bg-[#E8E2DB]');
  });

  it('renders category color dots', () => {
    const { container } = render(<Sidebar {...defaultProps} />);
    
    // Check that color dots are rendered with correct colors
    const dots = container.querySelectorAll('[style*="background-color"]');
    expect(dots.length).toBe(3);
  });

  it('renders empty state when no categories', () => {
    render(<Sidebar {...defaultProps} categories={[]} />);
    
    // Should still show "All Categories"
    expect(screen.getByText('All Categories')).toBeInTheDocument();
  });

  it('has proper accessibility structure', () => {
    render(<Sidebar {...defaultProps} />);
    
    // All items should be buttons for accessibility
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBe(4); // All Categories + 3 categories
  });
});


