/**
 * Tests for AuthLayout component.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { AuthLayout } from '@/components/auth/AuthLayout';

describe('AuthLayout', () => {
  const defaultProps = {
    title: 'Test Title',
    mascotType: 'sleeping' as const,
    children: <div data-testid="form-content">Form Content</div>,
  };

  it('renders the title', () => {
    render(<AuthLayout {...defaultProps} />);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<AuthLayout {...defaultProps} />);
    expect(screen.getByTestId('form-content')).toBeInTheDocument();
    expect(screen.getByText('Form Content')).toBeInTheDocument();
  });

  it('renders sleeping panda mascot with zzz', () => {
    render(<AuthLayout {...defaultProps} mascotType="sleeping" />);
    
    // Should have zzz text for sleeping panda
    expect(screen.getAllByText('z').length).toBeGreaterThan(0);
  });

  it('renders happy panda mascot without zzz', () => {
    render(<AuthLayout {...defaultProps} mascotType="happy" />);
    
    // Should not have zzz text for happy panda
    expect(screen.queryByText('z')).not.toBeInTheDocument();
  });

  it('renders the panda SVG', () => {
    const { container } = render(<AuthLayout {...defaultProps} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('viewBox', '0 0 120 120');
  });

  it('has proper background color', () => {
    const { container } = render(<AuthLayout {...defaultProps} />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('bg-[#F5F0EB]');
  });

  it('is centered on the page', () => {
    const { container } = render(<AuthLayout {...defaultProps} />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('flex');
    expect(wrapper).toHaveClass('items-center');
    expect(wrapper).toHaveClass('justify-center');
  });

  it('has min-h-screen for full height', () => {
    const { container } = render(<AuthLayout {...defaultProps} />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('min-h-screen');
  });

  it('applies italic font style to title', () => {
    render(<AuthLayout {...defaultProps} />);
    const title = screen.getByText('Test Title');
    expect(title).toHaveStyle({ fontStyle: 'italic' });
  });

  it('has responsive padding', () => {
    const { container } = render(<AuthLayout {...defaultProps} />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('p-4');
  });

  it('constrains content width', () => {
    const { container } = render(<AuthLayout {...defaultProps} />);
    const contentWrapper = container.querySelector('.max-w-sm');
    expect(contentWrapper).toBeInTheDocument();
  });

  it('renders panda ears (circles with dark fill)', () => {
    const { container } = render(<AuthLayout {...defaultProps} />);
    const circles = container.querySelectorAll('circle');
    // Should have multiple circles for ears, eyes, etc.
    expect(circles.length).toBeGreaterThan(0);
  });

  it('renders different titles correctly', () => {
    const { rerender } = render(<AuthLayout {...defaultProps} title="Yay, New Friend!" />);
    expect(screen.getByText('Yay, New Friend!')).toBeInTheDocument();

    rerender(<AuthLayout {...defaultProps} title="Welcome Back!" />);
    expect(screen.getByText('Welcome Back!')).toBeInTheDocument();
  });

  it('renders form children correctly', () => {
    render(
      <AuthLayout title="Test" mascotType="sleeping">
        <input data-testid="email-input" type="email" />
        <input data-testid="password-input" type="password" />
        <button data-testid="submit-btn">Submit</button>
      </AuthLayout>
    );

    expect(screen.getByTestId('email-input')).toBeInTheDocument();
    expect(screen.getByTestId('password-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
  });
});


