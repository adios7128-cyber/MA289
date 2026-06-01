import { Service } from './types';

/**
 * Services shipped by default. URLs point at the normal sites; the native
 * WebView loads them fully and keeps you logged in via shared cookies.
 */
export const DEFAULT_SERVICES: Service[] = [
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/', color: '#e1306c' },
  { id: 'youtube', name: 'YouTube', url: 'https://m.youtube.com/', color: '#ff0000' },
  { id: 'x', name: 'X', url: 'https://x.com/home', color: '#1d9bf0' },
  { id: 'reddit', name: 'Reddit', url: 'https://www.reddit.com/', color: '#ff4500' },
  { id: 'facebook', name: 'Facebook', url: 'https://m.facebook.com/', color: '#1877f2' },
  { id: 'bluesky', name: 'Bluesky', url: 'https://bsky.app/', color: '#0085ff' },
  { id: 'pinterest', name: 'Pinterest', url: 'https://www.pinterest.com/', color: '#e60023' },
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/feed/', color: '#0a66c2' },
];
