/**
 * Tests for NotesGrid component.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NotesGrid } from '@/components/dashboard/NotesGrid';
import type { Note } from '@/types';

// Mock the date utils
jest.mock('@/lib/dateUtils', () => ({
  formatNoteDate: jest.fn(() => 'Today'),
}));

const mockNotes: Note[] = [
  {
    id: 1,
    title: 'First Note',
    content: 'Content of first note',
    category: 1,
    category_name: 'Random Thoughts',
    category_color: '#E8998D',
    created_at: '2024-12-24T10:00:00.000Z',
    updated_at: '2024-12-24T10:00:00.000Z',
  },
  {
    id: 2,
    title: 'Second Note',
    content: 'Content of second note',
    category: 2,
    category_name: 'School',
    category_color: '#ECC94B',
    created_at: '2024-12-24T11:00:00.000Z',
    updated_at: '2024-12-24T11:00:00.000Z',
  },
  {
    id: 3,
    title: 'Third Note',
    content: 'Content of third note',
    category: 3,
    category_name: 'Personal',
    category_color: '#68D391',
    created_at: '2024-12-24T12:00:00.000Z',
    updated_at: '2024-12-24T12:00:00.000Z',
  },
];

describe('NotesGrid', () => {
  const defaultProps = {
    notes: mockNotes,
    onNoteClick: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all notes', () => {
    render(<NotesGrid {...defaultProps} />);
    
    expect(screen.getByText('First Note')).toBeInTheDocument();
    expect(screen.getByText('Second Note')).toBeInTheDocument();
    expect(screen.getByText('Third Note')).toBeInTheDocument();
  });

  it('renders EmptyState when notes array is empty', () => {
    render(<NotesGrid notes={[]} onNoteClick={jest.fn()} />);
    
    // EmptyState shows this message
    expect(screen.getByText(/waiting for your charming notes/i)).toBeInTheDocument();
  });

  it('calls onNoteClick with the correct note when a card is clicked', () => {
    const onNoteClick = jest.fn();
    render(<NotesGrid notes={mockNotes} onNoteClick={onNoteClick} />);
    
    fireEvent.click(screen.getByText('First Note').closest('button')!);
    expect(onNoteClick).toHaveBeenCalledWith(mockNotes[0]);
    
    fireEvent.click(screen.getByText('Second Note').closest('button')!);
    expect(onNoteClick).toHaveBeenCalledWith(mockNotes[1]);
  });

  it('renders notes in a grid layout', () => {
    const { container } = render(<NotesGrid {...defaultProps} />);
    
    const grid = container.querySelector('.grid');
    expect(grid).toBeInTheDocument();
    expect(grid).toHaveClass('grid-cols-1');
    expect(grid).toHaveClass('md:grid-cols-2');
    expect(grid).toHaveClass('lg:grid-cols-3');
  });

  it('has proper gap between grid items', () => {
    const { container } = render(<NotesGrid {...defaultProps} />);
    
    const grid = container.querySelector('.grid');
    expect(grid).toHaveClass('gap-4');
  });

  it('renders NoteCard for each note', () => {
    render(<NotesGrid {...defaultProps} />);
    
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBe(3);
  });

  it('passes correct props to each NoteCard', () => {
    render(<NotesGrid {...defaultProps} />);
    
    // Check that content from each note is rendered
    expect(screen.getByText('Content of first note')).toBeInTheDocument();
    expect(screen.getByText('Content of second note')).toBeInTheDocument();
    expect(screen.getByText('Content of third note')).toBeInTheDocument();
  });

  it('renders category names', () => {
    render(<NotesGrid {...defaultProps} />);
    
    expect(screen.getByText('Random Thoughts')).toBeInTheDocument();
    expect(screen.getByText('School')).toBeInTheDocument();
    expect(screen.getByText('Personal')).toBeInTheDocument();
  });

  it('handles single note', () => {
    render(<NotesGrid notes={[mockNotes[0]]} onNoteClick={jest.fn()} />);
    
    expect(screen.getByText('First Note')).toBeInTheDocument();
    expect(screen.queryByText('Second Note')).not.toBeInTheDocument();
  });
});


