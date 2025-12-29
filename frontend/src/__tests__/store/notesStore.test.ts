/**
 * Tests for notesStore.
 */
import { useNotesStore } from '@/store/notesStore';
import { notesApi, categoriesApi } from '@/lib/api';

// Mock the API
jest.mock('@/lib/api', () => ({
  notesApi: {
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  categoriesApi: {
    getAll: jest.fn(),
  },
}));

const mockCategories = [
  { id: 1, name: 'Random Thoughts', color: '#E8998D', notes_count: 2, created_at: '2024-01-01' },
  { id: 2, name: 'School', color: '#ECC94B', notes_count: 1, created_at: '2024-01-01' },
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

describe('notesStore', () => {
  beforeEach(() => {
    // Reset the store state before each test
    useNotesStore.setState({
      notes: [],
      categories: [],
      selectedCategoryId: null,
      selectedNote: null,
      isLoading: false,
      isModalOpen: false,
      error: null,
    });
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have empty notes array', () => {
      expect(useNotesStore.getState().notes).toEqual([]);
    });

    it('should have empty categories array', () => {
      expect(useNotesStore.getState().categories).toEqual([]);
    });

    it('should have null selectedCategoryId', () => {
      expect(useNotesStore.getState().selectedCategoryId).toBeNull();
    });

    it('should have null selectedNote', () => {
      expect(useNotesStore.getState().selectedNote).toBeNull();
    });

    it('should not be loading', () => {
      expect(useNotesStore.getState().isLoading).toBe(false);
    });

    it('should have modal closed', () => {
      expect(useNotesStore.getState().isModalOpen).toBe(false);
    });
  });

  describe('fetchNotes', () => {
    it('should fetch and set notes', async () => {
      (notesApi.getAll as jest.Mock).mockResolvedValue(mockNotes);

      await useNotesStore.getState().fetchNotes();

      expect(useNotesStore.getState().notes).toEqual(mockNotes);
      expect(useNotesStore.getState().isLoading).toBe(false);
    });

    it('should set loading state while fetching', async () => {
      (notesApi.getAll as jest.Mock).mockImplementation(() => {
        expect(useNotesStore.getState().isLoading).toBe(true);
        return Promise.resolve(mockNotes);
      });

      await useNotesStore.getState().fetchNotes();
    });

    it('should filter by category when categoryId is provided', async () => {
      (notesApi.getAll as jest.Mock).mockResolvedValue([mockNotes[0]]);

      await useNotesStore.getState().fetchNotes(1);

      expect(notesApi.getAll).toHaveBeenCalledWith(1);
    });

    it('should set error on failure', async () => {
      (notesApi.getAll as jest.Mock).mockRejectedValue(new Error('Network error'));

      await useNotesStore.getState().fetchNotes();

      expect(useNotesStore.getState().error).toBe('Network error');
      expect(useNotesStore.getState().isLoading).toBe(false);
    });
  });

  describe('fetchCategories', () => {
    it('should fetch and set categories', async () => {
      (categoriesApi.getAll as jest.Mock).mockResolvedValue(mockCategories);

      await useNotesStore.getState().fetchCategories();

      expect(useNotesStore.getState().categories).toEqual(mockCategories);
    });

    it('should set error on failure', async () => {
      (categoriesApi.getAll as jest.Mock).mockRejectedValue(new Error('Failed to fetch'));

      await useNotesStore.getState().fetchCategories();

      expect(useNotesStore.getState().error).toBe('Failed to fetch');
    });
  });

  describe('createNote', () => {
    it('should create a new note and add it to the list', async () => {
      const newNote = {
        id: 3,
        title: '',
        content: '',
        category: 1,
        category_name: 'Random Thoughts',
        category_color: '#E8998D',
        created_at: '2024-12-24T12:00:00.000Z',
        updated_at: '2024-12-24T12:00:00.000Z',
      };

      useNotesStore.setState({ categories: mockCategories });
      (notesApi.create as jest.Mock).mockResolvedValue(newNote);

      const result = await useNotesStore.getState().createNote();

      expect(result).toEqual(newNote);
      expect(useNotesStore.getState().notes[0]).toEqual(newNote);
      expect(useNotesStore.getState().selectedNote).toEqual(newNote);
      expect(useNotesStore.getState().isModalOpen).toBe(true);
    });

    it('should use first category as default', async () => {
      useNotesStore.setState({ categories: mockCategories });
      (notesApi.create as jest.Mock).mockResolvedValue(mockNotes[0]);

      await useNotesStore.getState().createNote();

      expect(notesApi.create).toHaveBeenCalledWith({
        title: '',
        content: '',
        category: 1, // First category ID
      });
    });

    it('should set error on failure', async () => {
      useNotesStore.setState({ categories: mockCategories });
      (notesApi.create as jest.Mock).mockRejectedValue(new Error('Failed to create'));

      await expect(useNotesStore.getState().createNote()).rejects.toThrow();

      expect(useNotesStore.getState().error).toBe('Failed to create');
      expect(useNotesStore.getState().isLoading).toBe(false);
    });
  });

  describe('updateNote', () => {
    it('should update a note and refresh the list', async () => {
      const updatedNote = { ...mockNotes[0], title: 'Updated Title' };
      useNotesStore.setState({ notes: mockNotes });
      (notesApi.update as jest.Mock).mockResolvedValue(updatedNote);

      await useNotesStore.getState().updateNote(1, { title: 'Updated Title' });

      const notes = useNotesStore.getState().notes;
      expect(notes.find(n => n.id === 1)?.title).toBe('Updated Title');
    });

    it('should update selectedNote if it matches', async () => {
      const updatedNote = { ...mockNotes[0], title: 'Updated Title' };
      useNotesStore.setState({ notes: mockNotes, selectedNote: mockNotes[0] });
      (notesApi.update as jest.Mock).mockResolvedValue(updatedNote);

      await useNotesStore.getState().updateNote(1, { title: 'Updated Title' });

      expect(useNotesStore.getState().selectedNote?.title).toBe('Updated Title');
    });

    it('should set error on failure', async () => {
      useNotesStore.setState({ notes: mockNotes });
      (notesApi.update as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await useNotesStore.getState().updateNote(1, { title: 'New' });

      expect(useNotesStore.getState().error).toBe('Update failed');
    });
  });

  describe('deleteNote', () => {
    it('should remove note from the list', async () => {
      useNotesStore.setState({ notes: mockNotes, categories: mockCategories });
      (notesApi.delete as jest.Mock).mockResolvedValue(undefined);
      (categoriesApi.getAll as jest.Mock).mockResolvedValue(mockCategories);

      await useNotesStore.getState().deleteNote(1);

      const notes = useNotesStore.getState().notes;
      expect(notes.find(n => n.id === 1)).toBeUndefined();
      expect(notes.length).toBe(1);
    });

    it('should close modal if deleted note was selected', async () => {
      useNotesStore.setState({
        notes: mockNotes,
        categories: mockCategories,
        selectedNote: mockNotes[0],
        isModalOpen: true,
      });
      (notesApi.delete as jest.Mock).mockResolvedValue(undefined);
      (categoriesApi.getAll as jest.Mock).mockResolvedValue(mockCategories);

      await useNotesStore.getState().deleteNote(1);

      expect(useNotesStore.getState().selectedNote).toBeNull();
      expect(useNotesStore.getState().isModalOpen).toBe(false);
    });

    it('should set error on failure', async () => {
      useNotesStore.setState({ notes: mockNotes });
      (notesApi.delete as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await useNotesStore.getState().deleteNote(1);

      expect(useNotesStore.getState().error).toBe('Delete failed');
    });
  });

  describe('selectCategory', () => {
    it('should set selectedCategoryId and fetch notes', async () => {
      (notesApi.getAll as jest.Mock).mockResolvedValue([mockNotes[0]]);

      useNotesStore.getState().selectCategory(1);

      expect(useNotesStore.getState().selectedCategoryId).toBe(1);
    });

    it('should set null when clearing selection', async () => {
      useNotesStore.setState({ selectedCategoryId: 1 });
      (notesApi.getAll as jest.Mock).mockResolvedValue(mockNotes);

      useNotesStore.getState().selectCategory(null);

      expect(useNotesStore.getState().selectedCategoryId).toBeNull();
    });
  });

  describe('openNote', () => {
    it('should set selectedNote and open modal', () => {
      useNotesStore.getState().openNote(mockNotes[0]);

      expect(useNotesStore.getState().selectedNote).toEqual(mockNotes[0]);
      expect(useNotesStore.getState().isModalOpen).toBe(true);
    });
  });

  describe('closeNote', () => {
    it('should clear selectedNote and close modal', () => {
      useNotesStore.setState({
        selectedNote: mockNotes[0],
        isModalOpen: true,
        categories: mockCategories,
      });
      (notesApi.getAll as jest.Mock).mockResolvedValue(mockNotes);
      (categoriesApi.getAll as jest.Mock).mockResolvedValue(mockCategories);

      useNotesStore.getState().closeNote();

      expect(useNotesStore.getState().selectedNote).toBeNull();
      expect(useNotesStore.getState().isModalOpen).toBe(false);
    });

    it('should refresh notes and categories', () => {
      useNotesStore.setState({
        selectedNote: mockNotes[0],
        isModalOpen: true,
        categories: mockCategories,
      });
      (notesApi.getAll as jest.Mock).mockResolvedValue(mockNotes);
      (categoriesApi.getAll as jest.Mock).mockResolvedValue(mockCategories);

      useNotesStore.getState().closeNote();

      expect(notesApi.getAll).toHaveBeenCalled();
      expect(categoriesApi.getAll).toHaveBeenCalled();
    });
  });

  describe('clearError', () => {
    it('should clear error state', () => {
      useNotesStore.setState({ error: 'Some error' });

      useNotesStore.getState().clearError();

      expect(useNotesStore.getState().error).toBeNull();
    });
  });
});


