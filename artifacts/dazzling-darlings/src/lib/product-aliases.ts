// Owner-confirmed duplicate: preserve old links and saved selections after merging.
export function canonicalProductHandle(handle: string): string {
  return handle === 'the-gold-tone-tennis-bracelet' ? 'the-silver-tone-tennis-bracelet' : handle;
}

export function canonicalProductHandles(handles: string[]): string[] {
  return Array.from(new Set(handles.map(canonicalProductHandle)));
}
