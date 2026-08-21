/**
 * Returns a safe avatar URL.
 * 1. Uses stored profile URL if non-empty.
 * 2. Falls back to a deterministic UI-Avatars URL based on username.
 */
export function getAvatarUrl(profile: string | undefined | null, name: string): string {
  if (profile && profile.trim().length > 0 && isValidUrl(profile)) {
    return profile;
  }
  const encoded = encodeURIComponent((name || 'User').trim().substring(0, 50));
  return `https://ui-avatars.com/api/?name=${encoded}&background=3b82f6&color=fff&rounded=true&size=64`;
}

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
