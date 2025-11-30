// components/ResultPanel/ErrorList.jsx
import React from 'react';

const ErrorList = ({ errors, onErrorClick }) => {
    const getErrorIcon = (error) => {
        const message = error.message?.toLowerCase() || '';
        const type = error.type?.toLowerCase() || '';

        if (type.includes('special_comment') || message.includes('special comment')) {
            return 'fas fa-comment';
        }
        if (type.includes('structure') || message.includes('begin') || message.includes('end') || message.includes('case') || message.includes('repeat') || message.includes('until') || message.includes('record')) {
            return 'fas fa-sitemap';
        }
        if (message.includes('curly') || message.includes('{') || message.includes('}')) {
            return 'fas fa-braces';
        }
        if (message.includes('square') || message.includes('[') || message.includes(']')) {
            return 'fas fa-brackets';
        }
        if (message.includes('parenthesis') || message.includes('(') || message.includes(')')) {
            return 'fas fa-parentheses';
        }
        if (message.includes('unexpected')) {
            return 'fas fa-exclamation-circle';
        }
        if (message.includes('unclosed')) {
            return 'fas fa-lock-open';
        }
        if (message.includes('mismatch')) {
            return 'fas fa-exchange-alt';
        }
        return 'fas fa-exclamation-triangle';
    };

    const getErrorType = (error) => {
        const message = error.message?.toLowerCase() || '';
        const type = error.type?.toLowerCase() || '';

        if (type.includes('special_comment') || message.includes('special comment')) {
            return 'Special Comment';
        }
        if (type.includes('structure') || message.includes('begin') || message.includes('end') || message.includes('case') || message.includes('repeat') || message.includes('until') || message.includes('record')) {
            return 'Structure';
        }
        if (message.includes('curly') || message.includes('{') || message.includes('}')) {
            return 'Curly Bracket';
        }
        if (message.includes('square') || message.includes('[') || message.includes(']')) {
            return 'Square Bracket';
        }
        if (message.includes('parenthesis') || message.includes('(') || message.includes(')')) {
            return 'Parenthesis';
        }
        return 'Syntax';
    };

    const getErrorBadgeColor = (error) => {
        const message = error.message?.toLowerCase() || '';
        const type = error.type?.toLowerCase() || '';

        if (type.includes('special_comment') || message.includes('special comment')) {
            return 'error-badge special-comment-badge';
        }
        if (type.includes('structure') || message.includes('begin') || message.includes('end') || message.includes('case') || message.includes('repeat') || message.includes('until') || message.includes('record')) {
            return 'error-badge structure-badge';
        }
        return 'error-badge';
    };

    return (
        <div className="errors-list">
            <h4>
                <i className="fas fa-list"></i>
                Errors ({errors.length}):
            </h4>
            {errors.map((error, index) => (
                <div
                    key={index}
                    className="error-item"
                    onClick={() => onErrorClick(error)}
                    title={`Click to navigate to line ${error.line}, position ${error.position}`}
                >
                    <span className={getErrorBadgeColor(error)}>
                        <i className="fas fa-map-marker-alt"></i>
                        Line {error.line}, Pos {error.position}
                    </span>
                    <span className="error-type">
                        <i className={getErrorIcon(error)}></i>
                        {getErrorType(error)}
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