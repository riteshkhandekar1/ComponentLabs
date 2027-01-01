import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

interface EditableCellProps<TValue> {
  value: TValue;
  label: string;
  inputType?: 'text' | 'email' | 'number' | 'date';
  formatValue?: (value: TValue) => string;
  parseValue?: (value: string) => TValue;
  validate: (value: TValue) => string | null;
  onCommit: (value: TValue) => void;
}

export function EditableCell<TValue>({
  value,
  label,
  inputType = 'text',
  formatValue = (next) => String(next),
  parseValue = (next) => next as TValue,
  validate,
  onCommit,
}: EditableCellProps<TValue>) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(formatValue(value));
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  function commit() {
    const nextValue = parseValue(draft);
    const validationError = validate(nextValue);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (nextValue !== value) onCommit(nextValue);
    setEditing(false);
    setError(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') commit();
    if (event.key === 'Escape') {
      setDraft(formatValue(value));
      setError(null);
      setEditing(false);
    }
  }

  if (!editing) {
    return (
      <button
        className="editable-cell"
        type="button"
        aria-label={`Edit ${label}: ${formatValue(value)}`}
        onClick={() => {
          setDraft(formatValue(value));
          setEditing(true);
        }}
      >
        {formatValue(value)}
      </button>
    );
  }

  return (
    <div className="cell-editor">
      <input
        ref={inputRef}
        type={inputType}
        value={draft}
        aria-label={label}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => {
          setDraft(event.target.value);
          setError(null);
        }}
        onKeyDown={handleKeyDown}
        onBlur={commit}
      />
      {error && (
        <span className="field-error" id={errorId} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
