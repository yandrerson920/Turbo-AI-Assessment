/**
 * Tests for authStore.
 */
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/lib/api';

// Mock the API
jest.mock('@/lib/api', () => ({
  authApi: {
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    getMe: jest.fn(),
    isAuthenticated: jest.fn(),
  },
}));

describe('authStore', () => {
  beforeEach(() => {
    // Reset the store state before each test
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have null user initially', () => {
      const { user } = useAuthStore.getState();
      expect(user).toBeNull();
    });

    it('should not be authenticated initially', () => {
      const { isAuthenticated } = useAuthStore.getState();
      expect(isAuthenticated).toBe(false);
    });

    it('should not be loading initially', () => {
      const { isLoading } = useAuthStore.getState();
      expect(isLoading).toBe(false);
    });

    it('should have no error initially', () => {
      const { error } = useAuthStore.getState();
      expect(error).toBeNull();
    });
  });

  describe('login', () => {
    it('should set user and isAuthenticated on successful login', async () => {
      const mockUser = { id: 1, email: 'test@example.com', created_at: '2024-01-01' };
      (authApi.login as jest.Mock).mockResolvedValue({
        access: 'access_token',
        refresh: 'refresh_token',
        user: mockUser,
      });

      await useAuthStore.getState().login('test@example.com', 'password123');

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should set loading state during login', async () => {
      (authApi.login as jest.Mock).mockImplementation(() => {
        // Check loading state was set
        expect(useAuthStore.getState().isLoading).toBe(true);
        return Promise.resolve({
          access: 'token',
          refresh: 'refresh',
          user: { id: 1, email: 'test@example.com', created_at: '2024-01-01' },
        });
      });

      await useAuthStore.getState().login('test@example.com', 'password123');
    });

    it('should set error on login failure', async () => {
      const error = new Error('Invalid credentials');
      (authApi.login as jest.Mock).mockRejectedValue(error);

      await expect(
        useAuthStore.getState().login('test@example.com', 'wrong_password')
      ).rejects.toThrow();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Invalid credentials');
    });

    it('should call authApi.login with correct credentials', async () => {
      (authApi.login as jest.Mock).mockResolvedValue({
        access: 'token',
        refresh: 'refresh',
        user: { id: 1, email: 'test@example.com', created_at: '2024-01-01' },
      });

      await useAuthStore.getState().login('test@example.com', 'password123');

      expect(authApi.login).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  describe('register', () => {
    it('should complete registration without auto-login', async () => {
      (authApi.register as jest.Mock).mockResolvedValue(undefined);

      await useAuthStore.getState().register('new@example.com', 'password123');

      const state = useAuthStore.getState();
      // Registration should NOT set user or isAuthenticated
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });

    it('should set loading state during registration', async () => {
      (authApi.register as jest.Mock).mockImplementation(() => {
        expect(useAuthStore.getState().isLoading).toBe(true);
        return Promise.resolve();
      });

      await useAuthStore.getState().register('new@example.com', 'password123');
    });

    it('should set error on registration failure', async () => {
      const error = new Error('Email already exists');
      (authApi.register as jest.Mock).mockRejectedValue(error);

      await expect(
        useAuthStore.getState().register('existing@example.com', 'password123')
      ).rejects.toThrow();

      const state = useAuthStore.getState();
      expect(state.error).toBe('Email already exists');
      expect(state.isLoading).toBe(false);
    });

    it('should call authApi.register with correct data', async () => {
      (authApi.register as jest.Mock).mockResolvedValue(undefined);

      await useAuthStore.getState().register('new@example.com', 'password123');

      expect(authApi.register).toHaveBeenCalledWith('new@example.com', 'password123');
    });
  });

  describe('logout', () => {
    it('should clear user and authentication state', () => {
      // Set up authenticated state first
      useAuthStore.setState({
        user: { id: 1, email: 'test@example.com', created_at: '2024-01-01' },
        isAuthenticated: true,
      });

      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should call authApi.logout', () => {
      useAuthStore.getState().logout();
      expect(authApi.logout).toHaveBeenCalled();
    });
  });

  describe('checkAuth', () => {
    it('should set user when authenticated', async () => {
      const mockUser = { id: 1, email: 'test@example.com', created_at: '2024-01-01' };
      (authApi.isAuthenticated as jest.Mock).mockReturnValue(true);
      (authApi.getMe as jest.Mock).mockResolvedValue(mockUser);

      await useAuthStore.getState().checkAuth();

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
    });

    it('should clear state when not authenticated', async () => {
      (authApi.isAuthenticated as jest.Mock).mockReturnValue(false);

      await useAuthStore.getState().checkAuth();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should clear state when getMe fails', async () => {
      (authApi.isAuthenticated as jest.Mock).mockReturnValue(true);
      (authApi.getMe as jest.Mock).mockRejectedValue(new Error('Unauthorized'));

      await useAuthStore.getState().checkAuth();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('clearError', () => {
    it('should clear the error state', () => {
      useAuthStore.setState({ error: 'Some error' });

      useAuthStore.getState().clearError();

      expect(useAuthStore.getState().error).toBeNull();
    });
  });
});


