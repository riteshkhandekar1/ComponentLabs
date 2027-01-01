import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EditableCell } from './EditableCell';

describe('EditableCell', () => {
  it('enters edit mode with the keyboard, commits Enter, and restores the display', () => {
    const commit = vi.fn();
    render(
      <EditableCell
        label="name"
        value="Avery Chen"
        validate={(value) => (value.trim().length > 1 ? null : 'Too short')}
        onCommit={commit}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /edit name/i }));
    const input = screen.getByRole('textbox', { name: 'name' });
    fireEvent.change(input, { target: { value: 'Avery Morgan' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(commit).toHaveBeenCalledWith('Avery Morgan');
  });

  it('shows validation feedback and cancels with Escape', () => {
    const commit = vi.fn();
    render(
      <EditableCell
        label="name"
        value="Avery"
        validate={(value) => (value.length > 2 ? null : 'Use at least 3 characters.')}
        onCommit={commit}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /edit name/i }));
    const input = screen.getByRole('textbox', { name: 'name' });
    fireEvent.change(input, { target: { value: 'A' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByRole('alert')).toHaveTextContent('Use at least 3 characters.');
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(commit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /edit name/i })).toBeInTheDocument();
  });
});
