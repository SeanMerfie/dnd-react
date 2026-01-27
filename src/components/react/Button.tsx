interface ButtonProps {
    type?: 'button' | 'submit' | 'reset';
    onClick?: () => void;
    disabled?: boolean;
    label: string;
    additionalClasses?: string;
}
const Button = ({ type = 'button', onClick, disabled = false, label, additionalClasses }: ButtonProps) => {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`btn ${additionalClasses || ''}`}
        >
            {label}
        </button>
    );
}

export default Button;