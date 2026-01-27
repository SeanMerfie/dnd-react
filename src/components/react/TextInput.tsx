import {useState, type ComponentPropsWithRef, type ChangeEvent} from 'react';

interface TextInputProps extends ComponentPropsWithRef<'input'> {
  label: string;
  error?: string;
  datalist?: Array<string>;
}

export const TextInput = ({label, error, datalist, maxLength, ...props}: TextInputProps) => {

  const [value, setValue] = useState<string | number | readonly string[]>(
    props.defaultValue || props.value || ''
  );

  const currentLength = value.toString().length;
  const isAtLimit = maxLength ? currentLength >= maxLength : false;
  const datalistId = datalist && (props.name || props.id) 
    ? `${props.name || props.id}-list` 
    : undefined;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  return (
    <fieldset className="fieldset">
      <legend className="fieldset-legend">{label}</legend>
      <label className={`input w-full ${isAtLimit ? 'input-error' : ''}`}>
        <input
          {...props}
          maxLength={maxLength}
          value={value}
          list={datalistId}
          onChange={handleChange}
          className="grow"
        />
        {datalist && (
          <datalist id={datalistId}>
            {datalist.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        )} 
        {maxLength && <span>{currentLength} / {maxLength}</span>}
      </label>
      <p className="label text-error">{error}</p>
    </fieldset>
  );
}