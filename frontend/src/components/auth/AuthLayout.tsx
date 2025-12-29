'use client';

import { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  mascotType: 'sleeping' | 'happy';
}

export function AuthLayout({ children, title, mascotType }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F5F0EB] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-[#F5F0EB] rounded-2xl p-8">
          {/* Mascot */}
          <div className="flex justify-center mb-4">
            <div className="w-28 h-28">
              <svg viewBox="0 0 120 120" className="w-full h-full">
                {/* Panda body */}
                <ellipse cx="60" cy="85" rx="40" ry="25" fill="#FEFEFE" stroke="#2D3748" strokeWidth="2"/>
                {/* Panda head */}
                <circle cx="60" cy="50" r="32" fill="#FEFEFE" stroke="#2D3748" strokeWidth="2"/>
                {/* Ears */}
                <circle cx="32" cy="25" r="14" fill="#2D3748"/>
                <circle cx="88" cy="25" r="14" fill="#2D3748"/>
                {/* Eye patches */}
                <ellipse cx="45" cy="48" rx="12" ry="14" fill="#2D3748"/>
                <ellipse cx="75" cy="48" rx="12" ry="14" fill="#2D3748"/>
                
                {mascotType === 'sleeping' ? (
                  <>
                    {/* Closed eyes (sleeping) */}
                    <path d="M39 50 Q45 44 51 50" stroke="#FEFEFE" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                    <path d="M69 50 Q75 44 81 50" stroke="#FEFEFE" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                    {/* Zzz */}
                    <text x="92" y="28" fill="#2D3748" fontSize="12" fontWeight="bold" fontFamily="sans-serif">z</text>
                    <text x="100" y="20" fill="#2D3748" fontSize="10" fontWeight="bold" fontFamily="sans-serif">z</text>
                    <text x="106" y="14" fill="#2D3748" fontSize="8" fontWeight="bold" fontFamily="sans-serif">z</text>
                  </>
                ) : (
                  <>
                    {/* Open eyes (happy) */}
                    <circle cx="45" cy="48" r="5" fill="#FEFEFE"/>
                    <circle cx="75" cy="48" r="5" fill="#FEFEFE"/>
                    <circle cx="46" cy="47" r="2" fill="#2D3748"/>
                    <circle cx="76" cy="47" r="2" fill="#2D3748"/>
                    {/* Eye sparkle */}
                    <circle cx="44" cy="45" r="1.5" fill="#FEFEFE"/>
                    <circle cx="74" cy="45" r="1.5" fill="#FEFEFE"/>
                  </>
                )}
                
                {/* Nose */}
                <ellipse cx="60" cy="60" rx="5" ry="4" fill="#2D3748"/>
                {/* Mouth */}
                <path d="M54 66 Q60 72 66 66" stroke="#2D3748" strokeWidth="2" fill="none" strokeLinecap="round"/>
                {/* Blush */}
                <ellipse cx="32" cy="58" rx="6" ry="4" fill="#FFCDD2" opacity="0.7"/>
                <ellipse cx="88" cy="58" rx="6" ry="4" fill="#FFCDD2" opacity="0.7"/>
              </svg>
            </div>
          </div>

          {/* Title */}
          <h1 
            className="text-2xl font-semibold text-center text-[#6B5344] mb-6"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' }}
          >
            {title}
          </h1>

          {/* Form */}
          {children}
        </div>
      </div>
    </div>
  );
}
