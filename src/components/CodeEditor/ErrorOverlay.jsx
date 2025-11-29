import React from 'react';
import { getErrorSpans } from '../../utils/errorHighlighter';

const ErrorOverlay = ({ lines, errors }) => {
    if (!errors.length) return null;

    return (
        <div className="error-overlay">
            {lines.map((line, lineIndex) => {
                const lineNumber = lineIndex + 1;
                const lineErrors = errors.filter(error => error.line === lineNumber);

                return (
                    <div key={lineIndex} className="error-line">
                        {getErrorSpans(line, lineErrors)}
                        {line === '' && '\u00A0'}
                    </div>
                );
            })}
        </div>
    );
};

export default ErrorOverlay;