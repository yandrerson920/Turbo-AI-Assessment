import { create } from 'zustand';
import type { Note, Category } from '@/types';
import { notesApi, categoriesApi } from '@/lib/api';

interface NotesState {
  notes: Note[];
  categories: Category[];
  selectedCategoryId: number | null;
  selectedNote: Note | null;
  isLoading: boolean;
  isModalOpen: boolean;
  error: string | null;

  fetchNotes: (categoryId?: number) => Promise<void>;
  fetchCategories: () => Promise<void>;
  createNote: () => Promise<Note>;
  updateNote: (id: number, data: Partial<Note>) => Promise<void>;
  deleteNote: (id: number) => Promise<void>;
  selectCategory: (categoryId: number | null) => void;
  openNote: (note: Note) => void;
  closeNote: () => void;
  clearError: () => void;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  categories: [],
  selectedCategoryId: null,
  selectedNote: null,
  isLoading: false,
  isModalOpen: false,
  error: null,

  fetchNotes: async (categoryId?: number) => {
    set({ isLoading: true, error: null });
    try {
      const notes = await notesApi.getAll(categoryId);
      set({ notes, isLoading: false });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch notes';
      set({ error: message, isLoading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const categories = await categoriesApi.getAll();
      set({ categories });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch categories';
      set({ error: message });
    }
  },

  createNote: async () => {
    set({ isLoading: true, error: null });
    try {
      const { categories } = get();
      const defaultCategory = categories[0];
      
      const newNote = await notesApi.create({
        title: '',
        content: '',
        category: defaultCategory?.id || null,
      });
      
      set((state) => ({
        notes: [newNote, ...state.notes],
        selectedNote: newNote,
        isModalOpen: true,
        isLoading: false,
      }));
      
      return newNote;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create note';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateNote: async (id: number, data: Partial<Note>) => {
    try {
      const updatedNote = await notesApi.update(id, data);
      
      set((state) => ({
        notes: state.notes.map((note) =>
          note.id === id ? updatedNote : note
        ),
        selectedNote: state.selectedNote?.id === id ? updatedNote : state.selectedNote,
      }));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update note';
      set({ error: message });
    }
  },

  deleteNote: async (id: number) => {
    try {
      await notesApi.delete(id);
      
      set((state) => ({
        notes: state.notes.filter((note) => note.id !== id),
        selectedNote: state.selectedNote?.id === id ? null : state.selectedNote,
        isModalOpen: state.selectedNote?.id === id ? false : state.isModalOpen,
      }));
      
      get().fetchCategories();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete note';
      set({ error: message });
    }
  },

  selectCategory: (categoryId: number | null) => {
    set({ selectedCategoryId: categoryId });
    get().fetchNotes(categoryId ?? undefined);
  },

  openNote: (note: Note) => {
    set({ selectedNote: note, isModalOpen: true });
  },

  closeNote: () => {
    set({ selectedNote: null, isModalOpen: false });
    const { selectedCategoryId } = get();
    get().fetchNotes(selectedCategoryId ?? undefined);
    get().fetchCategories();
  },

  clearError: () => set({ error: null }),
}));
