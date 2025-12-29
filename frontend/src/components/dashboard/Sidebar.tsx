'use client';

import { clsx } from 'clsx';
import type { Category } from '@/types';

interface SidebarProps {
  categories: Category[];
  selectedCategoryId: number | null;
  onSelectCategory: (categoryId: number | null) => void;
  totalNotes: number;
}

export function Sidebar({ 
  categories, 
  selectedCategoryId, 
  onSelectCategory,
}: SidebarProps) {
  return (
    <aside className="w-56 flex-shrink-0">
      <nav className="space-y-0.5">
        <button
          onClick={() => onSelectCategory(null)}
          className={clsx(
            'w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200',
            'text-left text-sm',
            selectedCategoryId === null
              ? 'bg-[#E8E2DB] text-[#2D3748] font-medium'
              : 'text-[#4A5568] hover:bg-[#F5F0EB]'
          )}
        >
          <span>All Categories</span>
        </button>

        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={clsx(
              'w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200',
              'text-left text-sm',
              selectedCategoryId === category.id
                ? 'bg-[#E8E2DB] text-[#2D3748] font-medium'
                : 'text-[#4A5568] hover:bg-[#F5F0EB]'
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: category.color }}
              />
              <span>{category.name}</span>
            </div>
            <span className="text-[#8B7355] text-xs">{category.notes_count}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
