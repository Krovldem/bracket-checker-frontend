import React from 'react';

const ResultPanel = ({ result, onErrorClick }) => {
    if (!result) return null;

    const handleErrorClick = (error) => {
        if (onErrorClick) {
            onErrorClick(error.line, error.position, error.message);
        }
    };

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
        <div className={`result-panel ${result.success ? 'success' : 'error'}`}>
            <div className="result-header">
                <h3>
                    {result.success ? (
                        <>
                            <i className="fas fa-check-circle"></i>
                            All brackets are properly balanced!
                        </>
                    ) : (
                        <>
                            <i className="fas fa-exclamation-triangle"></i>
                            Found bracket errors:
                        </>
                    )}
                </h3>
                {result.success && (
                    <div className="success-details">
                        <i className="fas fa-thumbs-up"></i>
                        Your code has correct bracket structure!
                    </div>
                )}
            </div>

            {!result.success && result.errors && result.errors.length > 0 && (
                <div className="errors-list">
                    <h4>
                        <i className="fas fa-list"></i>
                        Errors ({result.errors.length}):
                    </h4>
                    {result.errors.map((error, index) => (
                        <div
                            key={index}
                            className="error-item"
                            onClick={() => handleErrorClick(error)}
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
            )}
        </div>
    );
};

export default ResultPanel;