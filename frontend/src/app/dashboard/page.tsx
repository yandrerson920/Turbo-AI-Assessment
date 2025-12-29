'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNotesStore } from '@/store/notesStore';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { NotesGrid } from '@/components/dashboard/NotesGrid';
import { NoteModal } from '@/components/dashboard/NoteModal';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, checkAuth, logout, user } = useAuthStore();
  const {
    notes,
    categories,
    selectedCategoryId,
    selectedNote,
    isModalOpen,
    isLoading,
    fetchNotes,
    fetchCategories,
    createNote,
    selectCategory,
    openNote,
    closeNote,
  } = useNotesStore();

  // Check authentication
  useEffect(() => {
    const init = async () => {
      await checkAuth();
    };
    init();
  }, [checkAuth]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  // Fetch data on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
      fetchNotes();
    }
  }, [isAuthenticated, fetchCategories, fetchNotes]);

  // Handle logout
  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  // Handle new note creation
  const handleNewNote = async () => {
    await createNote();
  };

  // Calculate total notes
  const totalNotes = categories.reduce((sum, cat) => sum + cat.notes_count, 0);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F0EB] flex items-center justify-center">
        <div className="animate-pulse">
          <div className="w-12 h-12 rounded-full bg-[#E8E2DB]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0EB]">
      {/* Header */}
      <header className="bg-[#F5F0EB] border-b border-[#E2D6CA]">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 
              className="text-xl font-semibold text-[#4A3728]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              My Notes
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-[#6B5344]">
                {user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-sm text-[#6B5344] hover:text-[#4A3728] hover:bg-[#E8E2DB] rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <Sidebar
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={selectCategory}
            totalNotes={totalNotes}
          />

          {/* Notes Content */}
          <div className="flex-1">
            {/* New Note Button */}
            <div className="flex justify-end mb-5">
              <Button
                onClick={handleNewNote}
                variant="outline"
                size="sm"
                className="gap-1.5 text-sm"
                disabled={isLoading}
              >
                <Plus className="w-4 h-4" />
                New Note
              </Button>
            </div>

            {/* Notes Grid */}
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="animate-spin w-8 h-8 border-2 border-[#8B7355] border-t-transparent rounded-full" />
              </div>
            ) : (
              <NotesGrid notes={notes} onNoteClick={openNote} />
            )}
          </div>
        </div>
      </main>

      {/* Note Modal */}
      {isModalOpen && selectedNote && (
        <NoteModal
          note={selectedNote}
          categories={categories}
          onClose={closeNote}
        />
      )}
    </div>
  );
}
