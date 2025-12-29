import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '@/components/ui/Input';

describe('Input', () => {
  it('renders input with placeholder', () => {
    render(<Input placeholder="Enter email" />);
    expect(screen.getByPlaceholderText('Enter email')).toBeInTheDocument();
  });

  it('renders input with label', () => {
    render(<Input label="Email" id="email" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handleChange = jest.fn();
    render(<Input onChange={handleChange} placeholder="test" />);
    
    const input = screen.getByPlaceholderText('test');
    fireEvent.change(input, { target: { value: 'a' } });
    
    expect(handleChange).toHaveBeenCalled();
  });

  it('displays error message', () => {
    render(<Input error="This field is required" />);
    expect(screen.getByText('This field is required')).toBeInTheDocument();
  });

  it('applies error styles when error is present', () => {
    render(<Input error="Error" placeholder="test" />);
    const input = screen.getByPlaceholderText('test');
    expect(input.className).toContain('border-red');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Input disabled placeholder="test" />);
    const input = screen.getByPlaceholderText('test');
    expect(input).toBeDisabled();
  });

  it('renders as password type', () => {
    render(<Input type="password" placeholder="Password" />);
    const input = screen.getByPlaceholderText('Password');
    expect(input).toHaveAttribute('type', 'password');
  });

  it('toggles password visibility when showPasswordToggle is true', () => {
    render(<Input type="password" showPasswordToggle placeholder="Password" />);
    
    const input = screen.getByPlaceholderText('Password');
    expect(input).toHaveAttribute('type', 'password');
    
    const toggleButton = screen.getByRole('button');
    fireEvent.click(toggleButton);
    
    expect(input).toHaveAttribute('type', 'text');
    
    fireEvent.click(toggleButton);
    expect(input).toHaveAttribute('type', 'password');
  });

  it('does not show toggle button for non-password inputs', () => {
    render(<Input type="text" showPasswordToggle placeholder="Text" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders required input when required prop is true', () => {
    render(<Input required placeholder="Required field" />);
    const input = screen.getByPlaceholderText('Required field');
    expect(input).toBeRequired();
  });

  it('applies custom className', () => {
    render(<Input className="custom-input" placeholder="test" />);
    const input = screen.getByPlaceholderText('test');
    expect(input).toHaveClass('custom-input');
  });

  it('renders with different input types', () => {
    const { rerender } = render(<Input type="email" placeholder="email" />);
    expect(screen.getByPlaceholderText('email')).toHaveAttribute('type', 'email');
    
    rerender(<Input type="text" placeholder="text" />);
    expect(screen.getByPlaceholderText('text')).toHaveAttribute('type', 'text');
  });

  it('handles autoComplete attribute', () => {
    render(<Input autoComplete="email" placeholder="test" />);
    const input = screen.getByPlaceholderText('test');
    expect(input).toHaveAttribute('autocomplete', 'email');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Input ref={ref} placeholder="test" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('has proper base styles', () => {
    render(<Input placeholder="test" />);
    const input = screen.getByPlaceholderText('test');
    expect(input).toHaveClass('rounded-lg');
    expect(input).toHaveClass('border');
    expect(input).toHaveClass('transition-all');
  });
});
