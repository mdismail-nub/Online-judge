import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from '../i18n/I18nContext';
import { ApiError, apiRequest } from '../services/apiClient';
import type { AuthUser, RoleName, UserSettingsData } from '../types/domain';

interface AuthResponsePayload {
  user: AuthUser;
  settings: UserSettingsData;
}

interface AuthContextValue {
  user: AuthUser | null;
  settings: UserSettingsData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  serviceUnavailableMessage: string | null;
  hasRole: (...roles: RoleName[]) => boolean;
  refreshSession: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<AuthResponsePayload>;
  register: (input: {
    username: string;
    fullName: string;
    email: string;
    password: string;
  }) => Promise<AuthResponsePayload>;
  logout: () => Promise<void>;
  updateProfile: (input: {
    fullName?: string;
    bio?: string | null;
    country?: string | null;
    university?: string | null;
    avatarUrl?: string | null;
  }) => Promise<AuthUser>;
  updateSettings: (
    input: Partial<Omit<UserSettingsData, 'updatedAt'>>
  ) => Promise<UserSettingsData>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setLocale } = useTranslation();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [settings, setSettings] = useState<UserSettingsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [serviceUnavailableMessage, setServiceUnavailableMessage] = useState<string | null>(null);

  const applyAuthenticatedState = useCallback(
    (payload: AuthResponsePayload) => {
      setUser(payload.user);
      setSettings(payload.settings);
      setServiceUnavailableMessage(null);
      if (payload.settings.preferredLanguage === 'en' || payload.settings.preferredLanguage === 'bn') {
        setLocale(payload.settings.preferredLanguage);
      }
    },
    [setLocale]
  );

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const payload = await apiRequest<AuthResponsePayload>('/api/v1/auth/me', {
        method: 'GET',
      });
      applyAuthenticatedState(payload);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null);
        setSettings(null);
        setServiceUnavailableMessage(null);
      } else if (error instanceof ApiError && error.status === 503) {
        setUser(null);
        setSettings(null);
        setServiceUnavailableMessage(error.message);
      } else {
        setUser(null);
        setSettings(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [applyAuthenticatedState]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<AuthResponsePayload> => {
      const payload = await apiRequest<AuthResponsePayload>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      applyAuthenticatedState(payload);
      return payload;
    },
    [applyAuthenticatedState]
  );

  const register = useCallback(
    async (input: {
      username: string;
      fullName: string;
      email: string;
      password: string;
    }): Promise<AuthResponsePayload> => {
      const payload = await apiRequest<AuthResponsePayload>('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      applyAuthenticatedState(payload);
      return payload;
    },
    [applyAuthenticatedState]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest<{ ok: boolean }>('/api/v1/auth/logout', {
        method: 'POST',
      });
    } finally {
      setUser(null);
      setSettings(null);
    }
  }, []);

  const updateProfile = useCallback(
    async (input: {
      fullName?: string;
      bio?: string | null;
      country?: string | null;
      university?: string | null;
      avatarUrl?: string | null;
    }): Promise<AuthUser> => {
      const payload = await apiRequest<{ user: AuthUser }>('/api/v1/users/me/profile', {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
      setUser(payload.user);
      return payload.user;
    },
    []
  );

  const updateSettings = useCallback(
    async (
      input: Partial<Omit<UserSettingsData, 'updatedAt'>>
    ): Promise<UserSettingsData> => {
      const payload = await apiRequest<{ settings: UserSettingsData }>(
        '/api/v1/users/me/settings',
        {
          method: 'PATCH',
          body: JSON.stringify(input),
        }
      );
      setSettings(payload.settings);
      if (
        payload.settings.preferredLanguage === 'en' ||
        payload.settings.preferredLanguage === 'bn'
      ) {
        setLocale(payload.settings.preferredLanguage);
      }
      return payload.settings;
    },
    [setLocale]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<string> => {
      const payload = await apiRequest<{ ok: boolean; message: string }>(
        '/api/v1/auth/change-password',
        {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        }
      );
      return payload.message;
    },
    []
  );

  const hasRole = useCallback(
    (...roles: RoleName[]) => {
      if (!user) return false;
      const owned = new Set(user.roles);
      return roles.some((role) => owned.has(role));
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        isLoading,
        isAuthenticated: Boolean(user),
        serviceUnavailableMessage,
        hasRole,
        refreshSession,
        login,
        register,
        logout,
        updateProfile,
        updateSettings,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
