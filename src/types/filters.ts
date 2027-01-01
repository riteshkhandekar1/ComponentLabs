export type FilterOperator =
  | 'contains'
  | 'equals'
  | 'startsWith'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'between'
  | 'before'
  | 'after';

export interface FilterCondition<TData> {
  id: string;
  field: keyof TData;
  operator: FilterOperator;
  value: string;
  valueTo?: string;
}

export interface FilterField<TData> {
  key: keyof TData;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select';
  options?: string[];
  operators: FilterOperator[];
}
