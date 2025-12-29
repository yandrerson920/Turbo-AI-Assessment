'use client';

import { clsx } from 'clsx';
import type { Note } from '@/types';
import { getCategoryBgColor, getCategoryDotColor } from '@/types';
import { formatNoteDate } from '@/lib/dateUtils';

interface NoteCardProps {
  note: Note;
  onClick: () => void;
}

export function NoteCard({ note, onClick }: NoteCardProps) {
  const bgColor = getCategoryBgColor(note.category_name);
  const dotColor = getCategoryDotColor(note.category_name);
  
  // Truncate content for preview
  const truncatedContent = note.content.length > 120 
    ? note.content.substring(0, 120) + '...'
    : note.content;

  return (
    <button
      onClick={onClick}
      className={clsx(
        'w-full text-left rounded-lg p-4 transition-all duration-200',
        'hover:shadow-lg hover:-translate-y-0.5',
        'focus:outline-none focus:ring-2 focus:ring-[#8B7355]/30 focus:ring-offset-2'
      )}
      style={{ backgroundColor: bgColor }}
    >
      {/* Header: Date and Category */}
      <div className="flex items-center gap-2 mb-2 text-xs">
        <span className="text-[#6B5344] font-medium">
          {formatNoteDate(note.updated_at)}
        </span>
        {note.category_name && (
          <>
            <span className="text-[#8B7355]">·</span>
            <div className="flex items-center gap-1">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: dotColor }}
              />
              <span 
                className="font-medium"
                style={{ color: dotColor }}
              >
                {note.category_name}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Title */}
      {note.title && (
        <h3 className="font-semibold text-[#2D3748] mb-1.5 line-clamp-2 text-sm">
          {note.title}
        </h3>
      )}

      {/* Content Preview */}
      {note.content && (
        <p className="text-xs text-[#4A5568] line-clamp-4 whitespace-pre-wrap leading-relaxed">
          {truncatedContent}
        </p>
      )}

      {/* Empty note placeholder */}
      {!note.title && !note.content && (
        <p className="text-xs text-[#8B7355]/60 italic">
          Empty note
        </p>
      )}
    </button>
  );
}
