import { useMemo, useState } from 'react';
import type { FilterCondition, FilterField, FilterOperator } from '../types/filters';
import { Select } from './Select';

const operatorLabels: Record<FilterOperator, string> = {
  contains: 'contains',
  startsWith: 'starts with',
  equals: 'equals',
  gt: 'greater than',
  gte: 'at least',
  lt: 'less than',
  lte: 'at most',
  between: 'between',
  before: 'before',
  after: 'after',
};

interface FilterBuilderProps<TData> {
  fields: FilterField<TData>[];
  conditions: FilterCondition<TData>[];
  onChange: (conditions: FilterCondition<TData>[]) => void;
}

export function FilterBuilder<TData>({ fields, conditions, onChange }: FilterBuilderProps<TData>) {
  const [fieldKey, setFieldKey] = useState(String(fields[0]?.key ?? ''));
  const selectedField = useMemo(
    () => fields.find((field) => String(field.key) === fieldKey) ?? fields[0],
    [fieldKey, fields],
  );
  const [operator, setOperator] = useState<FilterOperator>(
    selectedField?.operators[0] ?? 'contains',
  );
  const [value, setValue] = useState('');
  const [valueTo, setValueTo] = useState('');

  if (!selectedField) return null;

  function addFilter() {
    if (!value) return;
    onChange([
      ...conditions,
      {
        id: crypto.randomUUID(),
        field: selectedField.key,
        operator,
        value,
        valueTo: operator === 'between' ? valueTo : undefined,
      },
    ]);
    setValue('');
    setValueTo('');
  }

  return (
    <div className="filter-builder">
      <label>
        <span className="sr-only">Filter field</span>
        <Select
          ariaLabel="Filter field"
          value={fieldKey}
          options={fields.map((field) => ({
            value: String(field.key),
            label: field.label,
          }))}
          onChange={(nextValue) => {
            const field = fields.find((item) => String(item.key) === nextValue);
            setFieldKey(nextValue);
            setOperator(field?.operators[0] ?? 'contains');
          }}
        />
      </label>
      <label>
        <span className="sr-only">Filter operator</span>
        <Select
          ariaLabel="Filter operator"
          value={operator}
          options={selectedField.operators.map((item) => ({
            value: item,
            label: operatorLabels[item],
          }))}
          onChange={(nextValue) => setOperator(nextValue as FilterOperator)}
        />
      </label>
      <label className="filter-value">
        <span className="sr-only">Filter value</span>
        {selectedField.type === 'select' || selectedField.type === 'boolean' ? (
          <Select
            ariaLabel="Filter value"
            value={value}
            options={[
              { value: '', label: 'Choose a value' },
              ...(selectedField.options ?? []).map((option) => ({
                value: option,
                label: option,
              })),
            ]}
            onChange={setValue}
          />
        ) : (
          <input
            aria-label="Filter value"
            type={
              selectedField.type === 'number' || selectedField.type === 'date'
                ? selectedField.type
                : 'text'
            }
            value={value}
            placeholder="Filter value"
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addFilter();
            }}
          />
        )}
      </label>
      {operator === 'between' && (
        <label>
          <span className="sr-only">Filter maximum</span>
          <input
            aria-label="Filter maximum"
            type={selectedField.type === 'number' ? 'number' : 'date'}
            value={valueTo}
            onChange={(event) => setValueTo(event.target.value)}
          />
        </label>
      )}
      <button
        className="button primary compact-button"
        type="button"
        disabled={!value || (operator === 'between' && !valueTo)}
        onClick={addFilter}
      >
        Add filter
      </button>
    </div>
  );
}
