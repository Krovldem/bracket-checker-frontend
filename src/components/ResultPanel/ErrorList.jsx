import React from 'react';

const ErrorList = ({ errors, onErrorClick }) => {
    const getErrorIcon = (message) => {
        if (message.includes('Unclosed')) return 'fas fa-lock-open';
        if (message.includes('Mismatched')) return 'fas fa-exchange-alt';
        if (message.includes('Unexpected')) return 'fas fa-exclamation-circle';
        if (message.includes('Expected')) return 'fas fa-search';
        return 'fas fa-exclamation-triangle';
    };

    const getErrorType = (message) => {
        if (message.includes('special comment')) return 'Special Comment';
        if (message.includes('round bracket')) return 'Parenthesis';
        if (message.includes('square bracket')) return 'Bracket';
        if (message.includes('curly bracket')) return 'Brace';
        return 'Syntax';
    };

    return (
        <div className="errors-list">
            <h4>
                Errors ({errors.length}):
            </h4>
            {errors.map((error, index) => (
                <div
                    key={index}
                    className="error-item"
                    onClick={() => onErrorClick(error)}
                    title={`Click to navigate to line ${error.line}, position ${error.position}`}
                >
                    <span className="error-badge">
                        <i className="fas fa-map-marker-alt"></i>
                        Line {error.line}, Pos {error.position}
                    </span>
                    <span className="error-type">
                        <i className={getErrorIcon(error.message)}></i>
                        {getErrorType(error.message)}
                    </span>
                    <span className="error-message">
                        {error.message}
                    </span>
                    <i className="fas fa-arrow-right jump-icon"></i>
                </div>
            ))}
            <div className="error-hint">
                <i className="fas fa-mouse-pointer"></i>
                Click on any error to jump to its location in the code
            </div>
        </div>
    );
};

export default ErrorList;