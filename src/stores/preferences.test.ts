import { beforeEach, describe, expect, it } from 'vitest';
import { usePreferences } from './preferences';

describe('preference state', () => {
  beforeEach(() => {
    localStorage.clear();
    usePreferences.setState({
      theme: 'light',
      density: 'comfortable',
      dataset: 'users',
      savedViews: [],
    });
  });

  it('switches theme and manages saved views predictably', () => {
    usePreferences.getState().toggleTheme();
    usePreferences.getState().addView({
      id: 'view-1',
      name: 'Active users',
      dataset: 'users',
      sorting: [{ id: 'createdAt', desc: true }],
      columnVisibility: { email: false },
      filters: [],
      pageSize: 250,
      createdAt: '2025-01-01T00:00:00.000Z',
    });
    usePreferences.getState().renameView('view-1', 'Recent users');

    expect(usePreferences.getState().theme).toBe('dark');
    expect(usePreferences.getState().savedViews[0].name).toBe('Recent users');
  });
});
