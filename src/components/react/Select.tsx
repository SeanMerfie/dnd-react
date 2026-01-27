interface SelectProps {
    id: string;
    name: string;
    label: string;
    placeholder: string;
    defaultValue: string;
    error?: string;
    options: Array<{ value: string; label: string }>;
}

const Select = (props: SelectProps) => {
    return (
        <fieldset className="fieldset">
            <legend className="fieldset-legend">{props.label}</legend>
            <select id={props.id} name={props.name} defaultValue={props.defaultValue} className="select w-full">
                <option value="none" disabled={true}>{props.placeholder}</option>
                {props.options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
            {props.error && <span className="label form-error">{props.error}</span>}
        </fieldset>
    )
};


export default Select;