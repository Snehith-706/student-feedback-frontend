const AUTH_KEY = 'sfes_auth_v1';

export function loadSession() {
  const raw = window.localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.userId || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  window.localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(AUTH_KEY);
}

