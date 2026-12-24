import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { CustomCursor } from '../../components/CustomCursor';

function mockMatchMedia({ finePointer = true, reducedMotion = false } = {}) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: query.includes('pointer: fine') ? finePointer : query.includes('prefers-reduced-motion') ? reducedMotion : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe('CustomCursor Component', () => {
  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove('has-custom-cursor');
    vi.restoreAllMocks();
  });

  it('does not render or hide native cursor on touch/non-fine-pointer devices', () => {
    mockMatchMedia({ finePointer: false });
    const { container } = render(<CustomCursor />);
    expect(container.firstChild).toBeNull();
    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(false);
  });

  it('renders official orange arrow PNG cleanly on desktop with hover and click states', () => {
    mockMatchMedia({ finePointer: true, reducedMotion: false });
    render(
      <div>
        <CustomCursor />
        <button type="button">CTA Button</button>
        <a href="/about">About Link</a>
        <div data-cursor="service-card">Service Card</div>
      </div>
    );

    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(true);
    const cursor = screen.getByTestId('brandmark-custom-cursor');
    const img = cursor.querySelector('img');
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toBe('/brandmark_orange_arrow_transparent.png');
    expect(cursor.style.pointerEvents).toBe('none');
    expect(img.style.transformOrigin).toBe('98.5% 0.5%');

    // Hover button
    fireEvent.mouseMove(screen.getByText('CTA Button'), { clientX: 120, clientY: 80 });
    expect(cursor.getAttribute('data-hover-state')).toBe('button');

    // Hover link
    fireEvent.mouseMove(screen.getByText('About Link'), { clientX: 200, clientY: 140 });
    expect(cursor.getAttribute('data-hover-state')).toBe('link');

    // Hover service card
    fireEvent.mouseMove(screen.getByText('Service Card'), { clientX: 300, clientY: 200 });
    expect(cursor.getAttribute('data-hover-state')).toBe('service-card');

    // Click compression
    fireEvent.mouseDown(window, { button: 0 });
    expect(cursor.getAttribute('data-pressed')).toBe('true');
    fireEvent.mouseUp(window);
    expect(cursor.getAttribute('data-pressed')).toBe('false');
  });

  it('respects prefers-reduced-motion by disabling transitions', () => {
    mockMatchMedia({ finePointer: true, reducedMotion: true });
    render(<CustomCursor />);
    const cursor = screen.getByTestId('brandmark-custom-cursor');
    const img = cursor.querySelector('img');
    expect(cursor.style.transition).toBe('none');
    expect(img.style.transition).toBe('none');
  });
});
