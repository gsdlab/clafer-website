import type { CodeLanguage } from 'astro';
import grammar from './clafer.tmLanguage.json';

// JSON inference adds optional undefined keys to heterogeneous capture maps.
// Use Astro's TextMate grammar type at this import boundary.
export const claferLang = { ...grammar, name: 'clafer' } as CodeLanguage;
