import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';
import { useAuthStore } from '@/store/authStore';
import { useNotesStore } from '@/store/notesStore';

jest.mock('@/store/authStore', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/store/notesStore', () => ({
  useNotesStore: jest.fn(),
}));

const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

jest.mock('@/lib/dateUtils', () => ({
  formatNoteDate: jest.fn(() => 'Today'),
  formatNoteDetailDate: jest.fn(() => 'december 24, 2025 at 11:00am'),
}));

const mockCategories = [
  { id: 1, name: 'Random Thoughts', color: '#E8998D', notes_count: 2, created_at: '2024-01-01' },
  { id: 2, name: 'School', color: '#ECC94B', notes_count: 1, created_at: '2024-01-01' },
  { id: 3, name: 'Personal', color: '#68D391', notes_count: 0, created_at: '2024-01-01' },
];

const mockNotes = [
  {
    id: 1,
    title: 'Test Note 1',
    content: 'Content 1',
    category: 1,
    category_name: 'Random Thoughts',
    category_color: '#E8998D',
    created_at: '2024-12-24T10:00:00.000Z',
    updated_at: '2024-12-24T10:00:00.000Z',
  },
  {
    id: 2,
    title: 'Test Note 2',
    content: 'Content 2',
    category: 2,
    category_name: 'School',
    category_color: '#ECC94B',
    created_at: '2024-12-24T11:00:00.000Z',
    updated_at: '2024-12-24T11:00:00.000Z',
  },
];

describe('DashboardPage', () => {
  const mockLogout = jest.fn();
  const mockCheckAuth = jest.fn().mockResolvedValue(undefined);
  const mockFetchNotes = jest.fn().mockResolvedValue(undefined);
  const mockFetchCategories = jest.fn().mockResolvedValue(undefined);
  const mockCreateNote = jest.fn().mockResolvedValue(undefined);
  const mockSelectCategory = jest.fn();
  const mockOpenNote = jest.fn();
  const mockCloseNote = jest.fn();
  const mockUpdateNote = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      isAuthenticated: true,
      user: { id: 1, email: 'test@example.com', created_at: '2024-01-01' },
      checkAuth: mockCheckAuth,
      logout: mockLogout,
    });

    (useNotesStore as unknown as jest.Mock).mockReturnValue({
      notes: mockNotes,
      categories: mockCategories,
      selectedCategoryId: null,
      selectedNote: null,
      isModalOpen: false,
      isLoading: false,
      fetchNotes: mockFetchNotes,
      fetchCategories: mockFetchCategories,
      createNote: mockCreateNote,
      selectCategory: mockSelectCategory,
      openNote: mockOpenNote,
      closeNote: mockCloseNote,
      updateNote: mockUpdateNote,
    });
  });

  it('renders the dashboard with header', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    expect(screen.getByText('My Notes')).toBeInTheDocument();
  });

  it('displays user email in header', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('renders logout button', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('calls logout and redirects when logout is clicked', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    await act(async () => {
      fireEvent.click(screen.getByText('Logout'));
    });
    
    expect(mockLogout).toHaveBeenCalled();
    expect(mockReplace).toHaveBeenCalledWith('/login');
  });

  it('renders sidebar with All Categories', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(screen.getByText('All Categories')).toBeInTheDocument();
  });

  it('renders category names in sidebar', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    const sidebar = screen.getByRole('navigation');
    expect(sidebar).toHaveTextContent('Random Thoughts');
    expect(sidebar).toHaveTextContent('School');
    expect(sidebar).toHaveTextContent('Personal');
  });

  it('renders notes grid', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(screen.getByText('Test Note 1')).toBeInTheDocument();
    expect(screen.getByText('Test Note 2')).toBeInTheDocument();
  });

  it('renders New Note button', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    expect(screen.getByText('New Note')).toBeInTheDocument();
  });

  it('calls createNote when New Note is clicked', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    await act(async () => {
      fireEvent.click(screen.getByText('New Note'));
    });
    
    await waitFor(() => {
      expect(mockCreateNote).toHaveBeenCalled();
    });
  });

  it('fetches categories and notes on mount', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(mockFetchCategories).toHaveBeenCalled();
    expect(mockFetchNotes).toHaveBeenCalled();
  });

  it('redirects to login if not authenticated', async () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      isAuthenticated: false,
      user: null,
      checkAuth: mockCheckAuth,
      logout: mockLogout,
    });

    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(mockReplace).toHaveBeenCalledWith('/login');
  });

  it('shows loading spinner when loading', async () => {
    (useNotesStore as unknown as jest.Mock).mockReturnValue({
      notes: [],
      categories: mockCategories,
      selectedCategoryId: null,
      selectedNote: null,
      isModalOpen: false,
      isLoading: true,
      fetchNotes: mockFetchNotes,
      fetchCategories: mockFetchCategories,
      createNote: mockCreateNote,
      selectCategory: mockSelectCategory,
      openNote: mockOpenNote,
      closeNote: mockCloseNote,
      updateNote: mockUpdateNote,
    });

    let container: HTMLElement;
    await act(async () => {
      const result = render(<DashboardPage />);
      container = result.container;
    });
    
    expect(container!.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('shows empty state when no notes', async () => {
    (useNotesStore as unknown as jest.Mock).mockReturnValue({
      notes: [],
      categories: mockCategories,
      selectedCategoryId: null,
      selectedNote: null,
      isModalOpen: false,
      isLoading: false,
      fetchNotes: mockFetchNotes,
      fetchCategories: mockFetchCategories,
      createNote: mockCreateNote,
      selectCategory: mockSelectCategory,
      openNote: mockOpenNote,
      closeNote: mockCloseNote,
      updateNote: mockUpdateNote,
    });

    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(screen.getByText(/waiting for your charming notes/i)).toBeInTheDocument();
  });

  it('opens note when note card is clicked', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    const noteCard = screen.getByText('Test Note 1').closest('button');
    
    await act(async () => {
      fireEvent.click(noteCard!);
    });
    
    expect(mockOpenNote).toHaveBeenCalledWith(mockNotes[0]);
  });

  it('renders NoteModal when isModalOpen is true', async () => {
    (useNotesStore as unknown as jest.Mock).mockReturnValue({
      notes: mockNotes,
      categories: mockCategories,
      selectedCategoryId: null,
      selectedNote: mockNotes[0],
      isModalOpen: true,
      isLoading: false,
      fetchNotes: mockFetchNotes,
      fetchCategories: mockFetchCategories,
      createNote: mockCreateNote,
      selectCategory: mockSelectCategory,
      openNote: mockOpenNote,
      closeNote: mockCloseNote,
      updateNote: mockUpdateNote,
    });

    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(screen.getByDisplayValue('Test Note 1')).toBeInTheDocument();
  });

  it('disables New Note button when loading', async () => {
    (useNotesStore as unknown as jest.Mock).mockReturnValue({
      notes: mockNotes,
      categories: mockCategories,
      selectedCategoryId: null,
      selectedNote: null,
      isModalOpen: false,
      isLoading: true,
      fetchNotes: mockFetchNotes,
      fetchCategories: mockFetchCategories,
      createNote: mockCreateNote,
      selectCategory: mockSelectCategory,
      openNote: mockOpenNote,
      closeNote: mockCloseNote,
      updateNote: mockUpdateNote,
    });

    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(screen.getByText('New Note').closest('button')).toBeDisabled();
  });

  it('calls checkAuth on mount', async () => {
    await act(async () => {
      render(<DashboardPage />);
    });
    
    expect(mockCheckAuth).toHaveBeenCalled();
  });
});
