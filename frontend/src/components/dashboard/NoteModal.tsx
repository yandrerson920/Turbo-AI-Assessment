'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import type { Note, Category } from '@/types';
import { getCategoryBgColor } from '@/types';
import { formatNoteDetailDate } from '@/lib/dateUtils';
import { useNotesStore } from '@/store/notesStore';

interface NoteModalProps {
  note: Note;
  categories: Category[];
  onClose: () => void;
}

export function NoteModal({ note, categories, onClose }: NoteModalProps) {
  const { updateNote } = useNotesStore();
  
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [categoryId, setCategoryId] = useState(note.category);
  const [lastUpdated, setLastUpdated] = useState(note.updated_at);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentCategory = categories.find(c => c.id === categoryId);
  const bgColor = getCategoryBgColor(currentCategory?.name || null);

  const debouncedSave = useCallback((updates: Partial<Note>) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(async () => {
      await updateNote(note.id, updates);
      setLastUpdated(new Date().toISOString());
    }, 500);
  }, [note.id, updateNote]);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    debouncedSave({ title: newTitle });
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    debouncedSave({ content: newContent });
  };

  const handleCategoryChange = async (newCategoryId: number) => {
    setCategoryId(newCategoryId);
    setIsDropdownOpen(false);
    await updateNote(note.id, { category: newCategoryId });
    setLastUpdated(new Date().toISOString());
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      updateNote(note.id, { title, content });
      onClose();
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div 
        className="w-full max-w-2xl max-h-[80vh] rounded-xl shadow-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: bgColor }}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-md',
                'text-sm font-medium transition-colors',
                'bg-white/30 hover:bg-white/50'
              )}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: currentCategory?.color || '#718096' }}
              />
              <span className="text-[#4A3728]">
                {currentCategory?.name || 'Select Category'}
              </span>
              <ChevronDown className="w-4 h-4 text-[#6B5344]" />
            </button>

            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-[#FAF7F4] rounded-lg shadow-lg border border-[#E2D6CA] py-1 z-10">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => handleCategoryChange(category.id)}
                    className={clsx(
                      'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                      'hover:bg-[#F5F0EB] transition-colors',
                      categoryId === category.id && 'bg-[#F5F0EB] font-medium'
                    )}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-[#4A3728]">{category.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#6B5344]">
              Last Edited: {formatNoteDetailDate(lastUpdated)}
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/30 hover:bg-white/50 transition-colors"
              aria-label="Close note"
            >
              <X className="w-5 h-5 text-[#4A3728]" />
            </button>
          </div>
        </div>

        <div className="flex-1 px-5 pb-5 overflow-y-auto">
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            placeholder="Note title..."
            className={clsx(
              'w-full text-xl font-semibold text-[#2D3748] mb-4',
              'bg-transparent border-none outline-none',
              'placeholder:text-[#8B7355]/50'
            )}
            autoFocus
          />

          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder="Start writing your note..."
            className={clsx(
              'w-full min-h-[280px] text-[#4A5568] leading-relaxed',
              'bg-transparent border-none outline-none resize-none',
              'placeholder:text-[#8B7355]/50'
            )}
          />
        </div>

        <div className="px-5 py-3 border-t border-white/20">
          <p className="text-xs text-[#8B7355] text-center">
            Press <kbd className="px-1.5 py-0.5 bg-white/30 rounded text-[#4A3728] font-medium">Enter</kbd> in title or <kbd className="px-1.5 py-0.5 bg-white/30 rounded text-[#4A3728] font-medium">Esc</kbd> to save & close
          </p>
        </div>
      </div>
    </div>
  );
}
