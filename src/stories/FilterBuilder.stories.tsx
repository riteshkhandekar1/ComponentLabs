import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterBuilder } from '../components/FilterBuilder';
import { userFields } from '../features/datasets/config';
import type { UserRecord } from '../types/datasets';
import type { FilterCondition } from '../types/filters';

function ActiveFilters() {
  const [conditions, setConditions] = useState<FilterCondition<UserRecord>[]>([
    { id: 'role', field: 'role', operator: 'equals', value: 'Admin' },
    { id: 'date', field: 'createdAt', operator: 'after', value: '2025-01-01' },
  ]);
  return (
    <div style={{ padding: 24 }}>
      <FilterBuilder fields={userFields} conditions={conditions} onChange={setConditions} />
      <pre>{JSON.stringify(conditions, null, 2)}</pre>
    </div>
  );
}

const meta = {
  title: 'Components/FilterBuilder',
  component: ActiveFilters,
  parameters: {
    docs: {
      description: {
        component:
          'Composable filters are combined with AND semantics. The field metadata defines valid operators and input types rather than coupling the builder to one dataset.',
      },
    },
  },
} satisfies Meta<typeof ActiveFilters>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ActiveConditions: Story = {};
