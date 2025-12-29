/**
 * Tests for Login page.
 */
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/app/login/page';
import { useAuthStore } from '@/store/authStore';

// Mock the auth store
jest.mock('@/store/authStore', () => ({
  useAuthStore: jest.fn(),
}));

// Mock next/navigation
const mockPush = jest.fn();
const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
}));

describe('LoginPage', () => {
  const mockLogin = jest.fn();
  const mockClearError = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: null,
      clearError: mockClearError,
      isAuthenticated: false,
    });
  });

  it('renders login form', () => {
    render(<LoginPage />);
    
    expect(screen.getByPlaceholderText('Email address')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
  });

  it('renders the welcome title', () => {
    render(<LoginPage />);
    expect(screen.getByText("Yay, You're Back!")).toBeInTheDocument();
  });

  it('renders link to signup page', () => {
    render(<LoginPage />);
    expect(screen.getByText("Let's be friends!")).toBeInTheDocument();
  });

  it('calls login on form submit with valid data', async () => {
    mockLogin.mockResolvedValue(undefined);
    render(<LoginPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /log in/i }));
    });
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('redirects to dashboard after successful login', async () => {
    mockLogin.mockResolvedValue(undefined);
    render(<LoginPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /log in/i }));
    });
    
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows loading state when logging in', () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      login: mockLogin,
      isLoading: true,
      error: null,
      clearError: mockClearError,
      isAuthenticated: false,
    });
    
    render(<LoginPage />);
    
    expect(screen.getByRole('button', { name: /log in/i })).toBeDisabled();
  });

  it('displays error from store', () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: 'Invalid credentials',
      clearError: mockClearError,
      isAuthenticated: false,
    });
    
    render(<LoginPage />);
    
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });

  it('redirects to dashboard if already authenticated', async () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      error: null,
      clearError: mockClearError,
      isAuthenticated: true,
    });
    
    await act(async () => {
      render(<LoginPage />);
    });
    
    expect(mockReplace).toHaveBeenCalledWith('/dashboard');
  });

  it('clears error when form is submitted', async () => {
    render(<LoginPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /log in/i }));
    });
    
    expect(mockClearError).toHaveBeenCalled();
  });

  it('shows login failed error on exception', async () => {
    mockLogin.mockRejectedValue(new Error('Network error'));
    render(<LoginPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /log in/i }));
    });
    
    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });
  });

  it('renders panda mascot', () => {
    const { container } = render(<LoginPage />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('has password toggle button', () => {
    render(<LoginPage />);
    
    const passwordInput = screen.getByPlaceholderText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('has email input with correct type', () => {
    render(<LoginPage />);
    
    const emailInput = screen.getByPlaceholderText('Email address');
    expect(emailInput).toHaveAttribute('type', 'email');
  });

  it('has form with correct autocomplete attributes', () => {
    render(<LoginPage />);
    
    const emailInput = screen.getByPlaceholderText('Email address');
    const passwordInput = screen.getByPlaceholderText('Password');
    
    expect(emailInput).toHaveAttribute('autocomplete', 'email');
    expect(passwordInput).toHaveAttribute('autocomplete', 'current-password');
  });
});
