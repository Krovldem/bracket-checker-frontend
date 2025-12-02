// components/UI/buttons/Button.jsx
import React from 'react';

const Button = ({
                    children,
                    onClick,
                    icon,
                    variant = 'primary',
                    disabled = false,
                    loading = false,
                    title,
                    className = '',
                    type = 'button'
                }) => {
    const baseClass = 'btn';
    const variantClass = `btn-${variant}`;
    const loadingClass = loading ? 'loading' : '';

    return (
        <button
            type={type}
            className={`${baseClass} ${variantClass} ${loadingClass} ${className}`}
            onClick={onClick}
            disabled={disabled || loading}
            title={title}
        >
            {icon && <span className="btn-icon">{icon}</span>}
            {loading && <span className="spinner"></span>}
            {children}
        </button>
    );
};

export default Button;