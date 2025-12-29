/**
 * Tests for EmptyState component.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { EmptyState } from '@/components/dashboard/EmptyState';

describe('EmptyState', () => {
  it('renders the waiting message', () => {
    render(<EmptyState />);
    expect(screen.getByText(/waiting for your charming notes/i)).toBeInTheDocument();
  });

  it('renders the boba tea mascot SVG', () => {
    const { container } = render(<EmptyState />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('has correct viewBox for the SVG', () => {
    const { container } = render(<EmptyState />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('viewBox', '0 0 120 150');
  });

  it('renders boba pearls (circles)', () => {
    const { container } = render(<EmptyState />);
    const circles = container.querySelectorAll('circle');
    // Should have boba pearls + sparkles
    expect(circles.length).toBeGreaterThan(5);
  });

  it('applies italic font style to message', () => {
    render(<EmptyState />);
    const message = screen.getByText(/waiting for your charming notes/i);
    expect(message).toHaveStyle({ fontStyle: 'italic' });
  });

  it('has Playfair Display font family', () => {
    render(<EmptyState />);
    const message = screen.getByText(/waiting for your charming notes/i);
    expect(message.style.fontFamily).toContain('Playfair Display');
  });

  it('is centered in container', () => {
    const { container } = render(<EmptyState />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('flex');
    expect(wrapper).toHaveClass('flex-col');
    expect(wrapper).toHaveClass('items-center');
    expect(wrapper).toHaveClass('justify-center');
  });

  it('has proper padding', () => {
    const { container } = render(<EmptyState />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('py-16');
  });

  it('renders the mascot container with correct dimensions', () => {
    const { container } = render(<EmptyState />);
    const mascotContainer = container.querySelector('.w-36');
    expect(mascotContainer).toBeInTheDocument();
    expect(mascotContainer).toHaveClass('h-36');
  });
});


