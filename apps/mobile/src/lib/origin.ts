// Refuse to send session tokens to insecure or misconfigured release URLs.
// Expo replaces direct EXPO_PUBLIC_* reads when bundling.
export function serviceOrigin(value: string | undefined, development = __DEV__): string | null {
  if (!value || !/^https?:\/\/[^/?#\\\s@]+\/?$/i.test(value)) return null;
  try {
    const url = new URL(value);
    if (!url.hostname || (!development && url.protocol !== 'https:')) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function apiOrigin() {
  return serviceOrigin(process.env.EXPO_PUBLIC_API_URL);
}
