import React from 'react';

export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  as = 'input',
  ...rest
}) {
  const Element = as; // 'input' or 'textarea'
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <Element
        id={name}
        name={name}
        type={as === 'input' ? type : undefined}
        value={value}
        onChange={onChange}
        className={error ? 'input-error' : ''}
        {...rest}
      />
      {error && <span className="field-error-text">{error}</span>}
    </div>
  );
}
