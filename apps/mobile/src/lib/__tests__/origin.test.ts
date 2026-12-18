import { serviceOrigin } from '../origin';
import { apiFetch } from '../api';
import { supabase } from '../supabase';

it.each([
  undefined,
  '',
  'http://example.org',
  'ftp://example.org',
  'https://u:p@example.org',
  'https://example.org?redirect=/auth',
  'https://example.org/api',
  'https://example.org#login',
  'https://example.org\\other',
  'https://example.org:99999',
])('rejects invalid release origin %s', (input) => {
  expect(serviceOrigin(input, false)).toBeNull();
});

it('accepts an HTTPS origin with an optional trailing slash and dev HTTP', () => {
  expect(serviceOrigin('https://app.example.org/', false)).toBe('https://app.example.org');
  expect(serviceOrigin('http://localhost:3000/', true)).toBe('http://localhost:3000');
});

it('never gets a session for an untrusted path', async () => {
  const previous = process.env.EXPO_PUBLIC_API_URL;
  try {
    process.env.EXPO_PUBLIC_API_URL = 'https://app.example.org';
    await expect(apiFetch('@other.example.org/')).resolves.toBeNull();
    expect(supabase.auth.getSession).not.toHaveBeenCalled();
  } finally {
    if (previous === undefined) delete process.env.EXPO_PUBLIC_API_URL;
    else process.env.EXPO_PUBLIC_API_URL = previous;
  }
});
