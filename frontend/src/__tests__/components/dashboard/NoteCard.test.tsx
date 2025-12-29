/**
 * Tests for NoteCard component.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NoteCard } from '@/components/dashboard/NoteCard';
import type { Note } from '@/types';

// Mock the date utils
jest.mock('@/lib/dateUtils', () => ({
  formatNoteDate: jest.fn((date) => {
    if (date.includes('2024-12-24')) return 'Today';
    if (date.includes('2024-12-23')) return 'Yesterday';
    return 'December 20';
  }),
}));

const mockNote: Note = {
  id: 1,
  title: 'Test Note Title',
  content: 'This is the content of the test note.',
  category: 1,
  category_name: 'Random Thoughts',
  category_color: '#E8998D',
  created_at: '2024-12-24T10:00:00.000Z',
  updated_at: '2024-12-24T10:00:00.000Z',
};

describe('NoteCard', () => {
  const defaultProps = {
    note: mockNote,
    onClick: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders note title', () => {
    render(<NoteCard {...defaultProps} />);
    expect(screen.getByText('Test Note Title')).toBeInTheDocument();
  });

  it('renders note content', () => {
    render(<NoteCard {...defaultProps} />);
    expect(screen.getByText('This is the content of the test note.')).toBeInTheDocument();
  });

  it('renders formatted date', () => {
    render(<NoteCard {...defaultProps} />);
    expect(screen.getByText('Today')).toBeInTheDocument();
  });

  it('renders category name', () => {
    render(<NoteCard {...defaultProps} />);
    expect(screen.getByText('Random Thoughts')).toBeInTheDocument();
  });

  it('calls onClick when card is clicked', () => {
    const onClick = jest.fn();
    render(<NoteCard {...defaultProps} onClick={onClick} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('truncates long content', () => {
    const longContent = 'a'.repeat(150);
    const noteWithLongContent = { ...mockNote, content: longContent };
    
    render(<NoteCard note={noteWithLongContent} onClick={jest.fn()} />);
    
    // Should show truncated content with ellipsis
    expect(screen.getByText(/\.\.\.$/)).toBeInTheDocument();
  });

  it('does not truncate short content', () => {
    const shortContent = 'Short content';
    const noteWithShortContent = { ...mockNote, content: shortContent };
    
    render(<NoteCard note={noteWithShortContent} onClick={jest.fn()} />);
    
    expect(screen.getByText('Short content')).toBeInTheDocument();
    expect(screen.queryByText(/\.\.\.$/)).not.toBeInTheDocument();
  });

  it('renders "Empty note" for notes without title and content', () => {
    const emptyNote = { ...mockNote, title: '', content: '' };
    
    render(<NoteCard note={emptyNote} onClick={jest.fn()} />);
    expect(screen.getByText('Empty note')).toBeInTheDocument();
  });

  it('does not render title when title is empty', () => {
    const noteWithoutTitle = { ...mockNote, title: '' };
    
    render(<NoteCard note={noteWithoutTitle} onClick={jest.fn()} />);
    
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('does not render content section when content is empty', () => {
    const noteWithoutContent = { ...mockNote, content: '' };
    
    render(<NoteCard note={noteWithoutContent} onClick={jest.fn()} />);
    
    // Title should still be there
    expect(screen.getByText('Test Note Title')).toBeInTheDocument();
  });

  it('applies category background color', () => {
    const { container } = render(<NoteCard {...defaultProps} />);
    const button = container.querySelector('button');
    
    // Check that the button has a backgroundColor style
    expect(button).toHaveStyle({ backgroundColor: '#F5D5CE' });
  });

  it('renders category dot with correct color', () => {
    const { container } = render(<NoteCard {...defaultProps} />);
    const dots = container.querySelectorAll('[style*="background-color: rgb(232, 153, 141)"]');
    expect(dots.length).toBeGreaterThan(0);
  });

  it('handles note without category', () => {
    const noteWithoutCategory = {
      ...mockNote,
      category: null,
      category_name: null,
      category_color: null,
    };
    
    render(<NoteCard note={noteWithoutCategory} onClick={jest.fn()} />);
    
    // Should not crash and should not show category name
    expect(screen.queryByText('Random Thoughts')).not.toBeInTheDocument();
  });

  it('has proper accessibility - is a button', () => {
    render(<NoteCard {...defaultProps} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('has hover transition classes', () => {
    render(<NoteCard {...defaultProps} />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('transition-all');
    expect(button).toHaveClass('duration-200');
  });
});


