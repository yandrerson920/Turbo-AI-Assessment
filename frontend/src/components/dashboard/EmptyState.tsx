'use client';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      {/* Boba Tea Mascot */}
      <div className="w-36 h-36 mb-4">
        <svg viewBox="0 0 120 150" fill="none" className="w-full h-full">
          {/* Cup body */}
          <path
            d="M25 45 L30 125 C30 130 40 138 60 138 C80 138 90 130 90 125 L95 45"
            fill="#F5DEB3"
            stroke="#8B7355"
            strokeWidth="2"
          />
          {/* Cup lid */}
          <ellipse cx="60" cy="45" rx="38" ry="10" fill="#8B7355"/>
          {/* Straw */}
          <rect x="54" y="12" width="10" height="55" fill="#8B7355" rx="3"/>
          <ellipse cx="59" cy="12" rx="5" ry="3" fill="#6B5344"/>
          
          {/* Boba pearls */}
          <circle cx="40" cy="115" r="7" fill="#4A3728"/>
          <circle cx="58" cy="120" r="7" fill="#4A3728"/>
          <circle cx="75" cy="118" r="7" fill="#4A3728"/>
          <circle cx="48" cy="105" r="7" fill="#4A3728"/>
          <circle cx="68" cy="108" r="7" fill="#4A3728"/>
          <circle cx="82" cy="110" r="6" fill="#4A3728"/>
          <circle cx="35" cy="108" r="5" fill="#4A3728"/>
          
          {/* Face */}
          {/* Eyes - happy closed */}
          <path d="M42 72 Q48 66 54 72" stroke="#4A3728" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          <path d="M66 72 Q72 66 78 72" stroke="#4A3728" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          
          {/* Blush */}
          <ellipse cx="35" cy="80" rx="6" ry="4" fill="#FFCDD2" opacity="0.7"/>
          <ellipse cx="85" cy="80" rx="6" ry="4" fill="#FFCDD2" opacity="0.7"/>
          
          {/* Smile */}
          <path d="M50 88 Q60 96 70 88" stroke="#4A3728" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          
          {/* Sparkles */}
          <circle cx="100" cy="30" r="3" fill="#ECC94B"/>
          <circle cx="108" cy="42" r="2" fill="#ECC94B"/>
          <circle cx="105" cy="22" r="1.5" fill="#ECC94B"/>
        </svg>
      </div>

      {/* Message */}
      <p className="text-base text-[#6B5344] text-center" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' }}>
        I&apos;m just here waiting for your charming notes...
      </p>
    </div>
  );
}
