import axios from 'axios';

jest.mock('axios', () => {
  const mockAxiosInstance = {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return {
    create: jest.fn(() => mockAxiosInstance),
    post: jest.fn(),
    ...mockAxiosInstance,
  };
});

import { authApi } from '@/lib/api';

describe('API Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('authApi', () => {
    describe('isAuthenticated', () => {
      it('should return false when no tokens in localStorage', () => {
        expect(authApi.isAuthenticated()).toBe(false);
      });

      it('should return true when tokens exist', () => {
        localStorage.setItem('tokens', JSON.stringify({ access: 'test-token', refresh: 'refresh-token' }));
        expect(authApi.isAuthenticated()).toBe(true);
      });

      it('should return false when access token is missing', () => {
        localStorage.setItem('tokens', JSON.stringify({ refresh: 'refresh-token' }));
        expect(authApi.isAuthenticated()).toBe(false);
      });
    });

    describe('logout', () => {
      it('should clear tokens from localStorage', () => {
        localStorage.setItem('tokens', JSON.stringify({ access: 'test', refresh: 'test' }));
        
        authApi.logout();
        
        expect(localStorage.getItem('tokens')).toBeNull();
      });
    });
  });

  describe('Token Management', () => {
    it('should store tokens on login', async () => {
      const mockApi = axios.create();
      (mockApi.post as jest.Mock).mockResolvedValue({
        data: {
          access: 'new-access-token',
          refresh: 'new-refresh-token',
          user: { id: 1, email: 'test@example.com', created_at: '2024-01-01' },
        },
      });

      await authApi.login('test@example.com', 'password');

      const storedTokens = JSON.parse(localStorage.getItem('tokens') || '{}');
      expect(storedTokens.access).toBe('new-access-token');
      expect(storedTokens.refresh).toBe('new-refresh-token');
    });
  });
});
