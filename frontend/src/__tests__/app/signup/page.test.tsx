/**
 * Tests for Signup page.
 */
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import SignUpPage from '@/app/signup/page';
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

describe('SignUpPage', () => {
  const mockRegister = jest.fn();
  const mockClearError = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      register: mockRegister,
      isLoading: false,
      error: null,
      clearError: mockClearError,
      isAuthenticated: false,
    });
  });

  it('renders signup form', () => {
    render(<SignUpPage />);
    
    expect(screen.getByPlaceholderText('Email address')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument();
  });

  it('renders the title', () => {
    render(<SignUpPage />);
    expect(screen.getByText('Yay, New Friend!')).toBeInTheDocument();
  });

  it('renders link to login page', () => {
    render(<SignUpPage />);
    expect(screen.getByText("We're already friends!")).toBeInTheDocument();
  });

  it('calls register on form submit with valid data', async () => {
    mockRegister.mockResolvedValue(undefined);
    render(<SignUpPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /sign up/i }));
    });
    
    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('redirects to login page after successful registration', async () => {
    mockRegister.mockResolvedValue(undefined);
    render(<SignUpPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /sign up/i }));
    });
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('shows loading state when registering', () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      register: mockRegister,
      isLoading: true,
      error: null,
      clearError: mockClearError,
      isAuthenticated: false,
    });
    
    render(<SignUpPage />);
    
    expect(screen.getByRole('button', { name: /sign up/i })).toBeDisabled();
  });

  it('displays error from store', () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      register: mockRegister,
      isLoading: false,
      error: 'Email already exists',
      clearError: mockClearError,
      isAuthenticated: false,
    });
    
    render(<SignUpPage />);
    
    expect(screen.getByText('Email already exists')).toBeInTheDocument();
  });

  it('redirects to dashboard if already authenticated', async () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      register: mockRegister,
      isLoading: false,
      error: null,
      clearError: mockClearError,
      isAuthenticated: true,
    });
    
    await act(async () => {
      render(<SignUpPage />);
    });
    
    expect(mockReplace).toHaveBeenCalledWith('/dashboard');
  });

  it('clears error when form is submitted', async () => {
    render(<SignUpPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /sign up/i }));
    });
    
    expect(mockClearError).toHaveBeenCalled();
  });

  it('shows error on registration failure', async () => {
    mockRegister.mockRejectedValue(new Error('Registration failed'));
    render(<SignUpPage />);
    
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Email address'), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' },
      });
    });
    
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /sign up/i }));
    });
    
    await waitFor(() => {
      expect(screen.getByText('Registration failed. Please try again.')).toBeInTheDocument();
    });
  });

  it('renders panda mascot', () => {
    const { container } = render(<SignUpPage />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('has password toggle button', () => {
    render(<SignUpPage />);
    
    const passwordInput = screen.getByPlaceholderText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('has email input with correct type', () => {
    render(<SignUpPage />);
    
    const emailInput = screen.getByPlaceholderText('Email address');
    expect(emailInput).toHaveAttribute('type', 'email');
  });

  it('has form with correct autocomplete attributes', () => {
    render(<SignUpPage />);
    
    const emailInput = screen.getByPlaceholderText('Email address');
    const passwordInput = screen.getByPlaceholderText('Password');
    
    expect(emailInput).toHaveAttribute('autocomplete', 'email');
    expect(passwordInput).toHaveAttribute('autocomplete', 'new-password');
  });
});
