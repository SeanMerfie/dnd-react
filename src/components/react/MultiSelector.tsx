import { useState, useRef, type KeyboardEvent, type ChangeEvent } from 'react';

interface MultiSelectorProps {
  name: string;
  label: string;
  placeholder?: string;
  options?: string[];
  defaultValue?: string[];
  error?: string;
}

export const MultiSelector = ({
  name,
  label,
  placeholder = 'Type and press Enter...',
  options = [],
  defaultValue = [],
  error,
}: MultiSelectorProps) => {
  const [selected, setSelected] = useState<string[]>(defaultValue);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const datalistId = `${name}-datalist`;

  const addItem = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !selected.includes(trimmed)) {
      setSelected([...selected, trimmed]);
    }
    setInputValue('');
    inputRef.current?.focus();
  };

  const removeItem = (value: string) => {
    setSelected(selected.filter((item) => item !== value));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem(inputValue);
    }
    if (e.key === 'Backspace' && !inputValue && selected.length > 0) {
      removeItem(selected[selected.length - 1]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  // Filter out already selected options
  const availableOptions = options.filter((opt) => !selected.includes(opt));

  return (
    <fieldset className="fieldset">
      <legend className="fieldset-legend">{label}</legend>

      {/* Hidden input for form submission */}
      <input type="hidden" name={name} value={JSON.stringify(selected)} />

      {/* Text input */}
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        list={datalistId}
        className="input input-bordered w-full"
      />

      {/* Datalist for autocomplete */}
      <datalist id={datalistId}>
        {availableOptions.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>

      {/* Selected badges */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {selected.map((item) => (
            <span key={item} className="badge badge-primary gap-1">
              {item}
              <button
                type="button"
                className="btn btn-ghost btn-xs p-0 h-auto min-h-0"
                onClick={() => removeItem(item)}
                aria-label={`Remove ${item}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3 w-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </span>
          ))}
        </div>
      )}

      {error && <p className="label text-error">{error}</p>}
    </fieldset>
  );
};

export default MultiSelector;
