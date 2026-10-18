export interface AdminCredentials {
  email: string;
  passwordHash: string;
  lastUpdated: string;
}

const STORAGE_KEY_AUTH = 'itk_admin_credentials';
const STORAGE_KEY_SESSION = 'itk_admin_session';

export const DEFAULT_ADMIN_EMAIL = 'rachutinexit4545@gmail.com';
export const DEFAULT_ADMIN_PASSWORD = 'Tinexit@1234';

export const getAdminCredentials = (): AdminCredentials => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_AUTH);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load admin credentials', e);
  }

  // Default credentials as requested by user
  return {
    email: DEFAULT_ADMIN_EMAIL,
    passwordHash: DEFAULT_ADMIN_PASSWORD,
    lastUpdated: 'Initial Provisioning',
  };
};

export const saveAdminCredentials = (newPassword: string): void => {
  const current = getAdminCredentials();
  const updated: AdminCredentials = {
    ...current,
    passwordHash: newPassword,
    lastUpdated: new Date().toLocaleString(),
  };
  localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(updated));

  // Sync to backend if reachable
  const apiBase = import.meta.env.VITE_API_URL || '/api';
  fetch(`${apiBase}/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword }),
  }).catch((err) => console.warn('Could not sync password change to backend:', err));
};

export const isSessionAuthenticated = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY_SESSION) === 'true';
  } catch {
    return false;
  }
};

export const setSessionAuthenticated = (auth: boolean): void => {
  try {
    if (auth) {
      localStorage.setItem(STORAGE_KEY_SESSION, 'true');
    } else {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    }
  } catch (e) {
    console.error('Session write error', e);
  }
};

export const verifyAdminLogin = (email: string, pass: string): boolean => {
  const current = getAdminCredentials();
  return (
    email.trim().toLowerCase() === current.email.toLowerCase() &&
    pass === current.passwordHash
  );
};
