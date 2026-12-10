interface IconProps {
  name: 'play' | 'restart' | 'people' | 'spark';
}

export function Icon({ name }: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === 'play' && <path d="m9 5 10 7-10 7V5Z" fill="currentColor" stroke="none" />}
      {name === 'restart' && <><path d="M3 10a9 9 0 1 1 1 7M3 4v6h6" /></>}
      {name === 'people' && <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M21 20v-2a6 6 0 0 0-3-5" /></>}
      {name === 'spark' && <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />}
    </svg>
  );
}
