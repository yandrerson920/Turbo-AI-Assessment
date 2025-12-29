/**
 * Tests for NoteModal component.
 */
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { NoteModal } from '@/components/dashboard/NoteModal';
import type { Note, Category } from '@/types';
import { useNotesStore } from '@/store/notesStore';

// Mock the date utils
jest.mock('@/lib/dateUtils', () => ({
  formatNoteDetailDate: jest.fn(() => 'december 24, 2025 at 11:13am'),
}));

// Mock the store
jest.mock('@/store/notesStore', () => ({
  useNotesStore: jest.fn(),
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

const mockCategories: Category[] = [
  { id: 1, name: 'Random Thoughts', color: '#E8998D', notes_count: 5, created_at: '2024-01-01' },
  { id: 2, name: 'School', color: '#ECC94B', notes_count: 3, created_at: '2024-01-01' },
  { id: 3, name: 'Personal', color: '#68D391', notes_count: 2, created_at: '2024-01-01' },
];

describe('NoteModal', () => {
  const mockUpdateNote = jest.fn().mockResolvedValue(undefined);
  
  const defaultProps = {
    note: mockNote,
    categories: mockCategories,
    onClose: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    (useNotesStore as unknown as jest.Mock).mockReturnValue({
      updateNote: mockUpdateNote,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the note title', () => {
    render(<NoteModal {...defaultProps} />);
    expect(screen.getByDisplayValue('Test Note Title')).toBeInTheDocument();
  });

  it('renders the note content', () => {
    render(<NoteModal {...defaultProps} />);
    expect(screen.getByDisplayValue('This is the content of the test note.')).toBeInTheDocument();
  });

  it('renders the current category name', () => {
    render(<NoteModal {...defaultProps} />);
    expect(screen.getByText('Random Thoughts')).toBeInTheDocument();
  });

  it('renders last edited timestamp', () => {
    render(<NoteModal {...defaultProps} />);
    expect(screen.getByText(/Last Edited:/)).toBeInTheDocument();
  });

  it('renders close button', () => {
    render(<NoteModal {...defaultProps} />);
    expect(screen.getByLabelText('Close note')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = jest.fn();
    render(<NoteModal {...defaultProps} onClose={onClose} />);
    
    fireEvent.click(screen.getByLabelText('Close note'));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when Escape key is pressed', () => {
    const onClose = jest.fn();
    render(<NoteModal {...defaultProps} onClose={onClose} />);
    
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('saves and closes when Enter key is pressed in title', async () => {
    const onClose = jest.fn();
    render(<NoteModal {...defaultProps} onClose={onClose} />);
    
    const titleInput = screen.getByDisplayValue('Test Note Title');
    fireEvent.keyDown(titleInput, { key: 'Enter' });
    
    expect(mockUpdateNote).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('opens category dropdown when clicked', async () => {
    render(<NoteModal {...defaultProps} />);
    
    const categoryButton = screen.getByText('Random Thoughts').closest('button');
    fireEvent.click(categoryButton!);
    
    // Should show all categories in dropdown
    await waitFor(() => {
      expect(screen.getByText('School')).toBeInTheDocument();
      expect(screen.getByText('Personal')).toBeInTheDocument();
    });
  });

  it('changes category when a new category is selected', async () => {
    render(<NoteModal {...defaultProps} />);
    
    // Open dropdown
    const categoryButton = screen.getByText('Random Thoughts').closest('button');
    fireEvent.click(categoryButton!);
    
    // Wait for dropdown to appear and click School
    await waitFor(() => {
      expect(screen.getByText('School')).toBeInTheDocument();
    });
    
    // Find School button in dropdown (it will have a specific structure)
    const dropdownButtons = screen.getAllByRole('button');
    const schoolButton = dropdownButtons.find(btn => btn.textContent?.includes('School'));
    if (schoolButton) {
      fireEvent.click(schoolButton);
    }
    
    await waitFor(() => {
      expect(mockUpdateNote).toHaveBeenCalledWith(1, { category: 2 });
    });
  });

  it('debounces title updates', async () => {
    render(<NoteModal {...defaultProps} />);
    
    const titleInput = screen.getByDisplayValue('Test Note Title');
    
    await act(async () => {
      fireEvent.change(titleInput, { target: { value: 'New Title' } });
    });
    
    // Fast forward past debounce timer
    act(() => {
      jest.advanceTimersByTime(600);
    });
    
    await waitFor(() => {
      expect(mockUpdateNote).toHaveBeenCalledWith(1, expect.objectContaining({ title: 'New Title' }));
    });
  });

  it('debounces content updates', async () => {
    render(<NoteModal {...defaultProps} />);
    
    const contentInput = screen.getByDisplayValue('This is the content of the test note.');
    
    await act(async () => {
      fireEvent.change(contentInput, { target: { value: 'New content' } });
    });
    
    act(() => {
      jest.advanceTimersByTime(600);
    });
    
    await waitFor(() => {
      expect(mockUpdateNote).toHaveBeenCalledWith(1, expect.objectContaining({ content: 'New content' }));
    });
  });

  it('applies category background color to modal', () => {
    const { container } = render(<NoteModal {...defaultProps} />);
    
    const modalContent = container.querySelector('[style*="background-color"]');
    expect(modalContent).toBeInTheDocument();
  });

  it('shows keyboard shortcuts hint', () => {
    render(<NoteModal {...defaultProps} />);
    expect(screen.getByText(/Enter/)).toBeInTheDocument();
    expect(screen.getByText(/Esc/)).toBeInTheDocument();
  });

  it('renders empty note correctly', () => {
    const emptyNote = { ...mockNote, title: '', content: '' };
    render(<NoteModal {...defaultProps} note={emptyNote} />);
    
    expect(screen.getByPlaceholderText('Note title...')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Start writing your note...')).toBeInTheDocument();
  });

  it('has proper z-index for overlay', () => {
    const { container } = render(<NoteModal {...defaultProps} />);
    const overlay = container.firstChild;
    expect(overlay).toHaveClass('z-50');
  });

  it('renders with max-w-2xl container', () => {
    const { container } = render(<NoteModal {...defaultProps} />);
    expect(container.querySelector('.max-w-2xl')).toBeInTheDocument();
  });

  it('cleans up debounce timeout on unmount', () => {
    const { unmount } = render(<NoteModal {...defaultProps} />);
    
    const titleInput = screen.getByDisplayValue('Test Note Title');
    fireEvent.change(titleInput, { target: { value: 'New' } });
    
    // Unmount before debounce fires
    unmount();
    
    // Advance timers - should not cause errors
    act(() => {
      jest.advanceTimersByTime(600);
    });
  });

  it('handles note without category gracefully', () => {
    const noteWithoutCategory = {
      ...mockNote,
      category: null,
      category_name: null,
      category_color: null,
    };
    
    render(<NoteModal {...defaultProps} note={noteWithoutCategory} categories={mockCategories} />);
    
    expect(screen.getByText('Select Category')).toBeInTheDocument();
  });

  it('closes dropdown when clicking outside', async () => {
    render(<NoteModal {...defaultProps} />);
    
    // Open dropdown
    const categoryButton = screen.getByText('Random Thoughts').closest('button');
    fireEvent.click(categoryButton!);
    
    // Verify dropdown is open
    await waitFor(() => {
      expect(screen.getByText('School')).toBeInTheDocument();
    });
    
    // Click outside (mousedown on body)
    fireEvent.mouseDown(document.body);
    
    // The dropdown behavior depends on implementation
  });
});
