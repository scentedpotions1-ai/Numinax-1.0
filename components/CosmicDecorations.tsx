export function CosmicDecorations() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Rocket */}
      <div className="cosmic-decoration absolute top-32 left-16 animate-float" style={{ animationDelay: '0s' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-luminous-violet/30">
          <path d="M12 2L13 8L18 9L12 15L11 9L6 8L12 2Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1"/>
          <circle cx="12" cy="20" r="2" fill="currentColor" fillOpacity="0.3"/>
        </svg>
      </div>

      {/* Telescope */}
      <div className="cosmic-decoration absolute top-48 right-20 animate-float" style={{ animationDelay: '1s' }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-philosophers-gold/25">
          <rect x="2" y="11" width="8" height="2" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1"/>
          <rect x="10" y="10" width="12" height="4" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1"/>
          <circle cx="22" cy="12" r="1" fill="currentColor"/>
        </svg>
      </div>

      {/* Planet */}
      <div className="cosmic-decoration absolute top-96 left-32 animate-twinkle" style={{ animationDelay: '2s' }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-stellar-silver/20">
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.05"/>
          <ellipse cx="12" cy="12" rx="12" ry="3" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        </svg>
      </div>

      {/* Constellation */}
      <div className="cosmic-decoration absolute bottom-96 right-16 animate-twinkle" style={{ animationDelay: '3s' }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="text-luminous-violet/25">
          <circle cx="6" cy="6" r="1" fill="currentColor"/>
          <circle cx="18" cy="8" r="1" fill="currentColor"/>
          <circle cx="12" cy="12" r="1" fill="currentColor"/>
          <circle cx="8" cy="18" r="1" fill="currentColor"/>
          <circle cx="16" cy="16" r="1" fill="currentColor"/>
          <line x1="6" y1="6" x2="12" y2="12" stroke="currentColor" strokeWidth="0.5" opacity="0.5"/>
          <line x1="12" y1="12" x2="18" y2="8" stroke="currentColor" strokeWidth="0.5" opacity="0.5"/>
          <line x1="12" y1="12" x2="16" y2="16" stroke="currentColor" strokeWidth="0.5" opacity="0.5"/>
        </svg>
      </div>

      {/* Space Station */}
      <div className="cosmic-decoration absolute bottom-48 left-24 animate-float" style={{ animationDelay: '4s' }}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" className="text-philosophers-gold/20">
          <rect x="8" y="10" width="8" height="4" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1"/>
          <line x1="4" y1="12" x2="8" y2="12" stroke="currentColor" strokeWidth="1.5"/>
          <line x1="16" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="1.5"/>
          <circle cx="12" cy="12" r="2" fill="currentColor" fillOpacity="0.3"/>
        </svg>
      </div>

      {/* Floating Stars */}
      <div className="cosmic-decoration absolute top-72 right-32 animate-twinkle" style={{ animationDelay: '5s' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-stellar-silver/30">
          <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z" fill="currentColor"/>
        </svg>
      </div>

      <div className="cosmic-decoration absolute bottom-32 right-48 animate-twinkle" style={{ animationDelay: '6s' }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-luminous-violet/40">
          <path d="M12 2L13 8L18 9L13 10L12 16L11 10L6 9L11 8L12 2Z" fill="currentColor"/>
        </svg>
      </div>

      <div className="cosmic-decoration absolute top-60 left-72 animate-twinkle" style={{ animationDelay: '7s' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-philosophers-gold/35">
          <circle cx="12" cy="12" r="2" fill="currentColor"/>
          <path d="M12 1v6M12 17v6M23 12h-6M7 12H1" stroke="currentColor" strokeWidth="1"/>
        </svg>
      </div>
    </div>
  );
}