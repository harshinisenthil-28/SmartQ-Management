import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  required = false,
  disabled = false,
  icon: Icon = null,
  helperText = '',
  min,
  max,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <div className="input-with-icon">
        {Icon && <Icon size={16} className="input-icon-left" />}
        <input
          id={name}
          name={name}
          type={inputType}
          value={value ?? ''}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          className={`form-input ${Icon ? 'with-left-icon' : ''} ${error ? 'has-error' : ''}`}
          style={isPassword ? { paddingRight: '2.5rem' } : undefined}
        />
        {isPassword && (
          <button
            type="button"
            className="input-action-right"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error ? (
        <span className="form-error">{error}</span>
      ) : (
        helperText && <span className="text-xs text-slate">{helperText}</span>
      )}
    </div>
  );
}
