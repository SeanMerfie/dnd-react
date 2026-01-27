import {useState, type ComponentPropsWithRef, type ChangeEvent} from 'react';

interface DateInputProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label: string;
  error: string;
}

export const DateInput = ({label, error, ...props}: DateInputProps) => {

  const [value, setValue] = useState<string>(
    (props.defaultValue as string) || (props.value as string) || ''
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  return (
    <fieldset className="fieldset">
      <legend className="fieldset-legend">{label}</legend>
      <label className="input w-full">
        <input
          {...props}
          type="date"
          value={value}
          onChange={handleChange}
          className="grow"
        />
      </label>
      <p className="label text-error">{error}</p>
    </fieldset>
  );
}
