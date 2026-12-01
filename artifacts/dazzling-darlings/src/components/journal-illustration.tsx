type JournalIllustrationKind = 'stack' | 'pearl' | 'necklace';

export function JournalIllustration({ kind }: { kind: JournalIllustrationKind }) {
  return (
    <svg viewBox="0 0 320 192" fill="none" className="journal-art" aria-hidden="true" focusable="false">
      {kind === 'stack' && (
        <g stroke="currentColor" strokeWidth="1.35">
          <ellipse cx="112" cy="101" rx="30" ry="54" transform="rotate(-26 112 101)" />
          <ellipse cx="160" cy="94" rx="30" ry="54" />
          <ellipse cx="208" cy="101" rx="30" ry="54" transform="rotate(26 208 101)" />
          <path d="M150 23l10-11 10 11-10 13-10-13Z" />
          <circle cx="160" cy="23" r="2.4" fill="currentColor" />
          <path d="M77 153c22 13 47 19 83 19s61-6 83-19" opacity=".48" />
        </g>
      )}
      {kind === 'pearl' && (
        <g stroke="currentColor" strokeWidth="1.35">
          <path d="M75 38c0 26 19 41 37 41s37-15 37-41" />
          <path d="M171 38c0 26 19 41 37 41s37-15 37-41" />
          <path d="M112 79v24m96-24v24" />
          <circle cx="112" cy="121" r="18" />
          <circle cx="208" cy="121" r="18" />
          <circle cx="112" cy="121" r="11" opacity=".45" />
          <circle cx="208" cy="121" r="11" opacity=".45" />
          <circle cx="75" cy="38" r="3" fill="currentColor" />
          <circle cx="149" cy="38" r="3" fill="currentColor" />
          <circle cx="171" cy="38" r="3" fill="currentColor" />
          <circle cx="245" cy="38" r="3" fill="currentColor" />
        </g>
      )}
      {kind === 'necklace' && (
        <g stroke="currentColor" strokeWidth="1.35">
          <path d="M63 31c4 57 39 99 97 119 58-20 93-62 97-119" />
          <path d="M80 35c10 50 37 81 80 98 43-17 70-48 80-98" opacity=".45" />
          <path d="M153 150v10l-13 17 20 5 20-5-13-17v-10" />
          <path d="m160 160 3 7 8 1-6 5 2 7-7-4-7 4 2-7-6-5 8-1 3-7Z" />
          <circle cx="160" cy="150" r="3" fill="currentColor" />
          <path d="M58 24h10m-5-5v10M252 24h10m-5-5v10" opacity=".6" />
        </g>
      )}
    </svg>
  );
}
