import React from 'react';

export const getErrorSpans = (line, lineErrors) => {
    const chars = line.split('');
    const errorSpans = [];
    let i = 0;

    while (i < chars.length) {
        const position = i + 1;
        const error = lineErrors.find(err => err.position === position);

        if (error && error.message.includes('special comment')) {
            if (chars[i] === '(' && i + 1 < chars.length && chars[i + 1] === '*') {
                errorSpans.push(
                    <span
                        key={i}
                        className="error-char special-comment-pair"
                        data-tooltip={error.message}
                        data-chars="(*"
                    >
                        (*
                    </span>
                );
                i += 2;
                continue;
            }
            else if (chars[i] === '*' && i + 1 < chars.length && chars[i + 1] === ')') {
                errorSpans.push(
                    <span
                        key={i}
                        className="error-char special-comment-pair"
                        data-tooltip={error.message}
                        data-chars="*)"
                    >
                        *)
                    </span>
                );
                i += 2;
                continue;
            }
            else {
                errorSpans.push(
                    <span
                        key={i}
                        className="error-char"
                        data-tooltip={error.message}
                    >
                        {chars[i]}
                    </span>
                );
                i += 1;
            }
        }
        else if (error) {
            errorSpans.push(
                <span
                    key={i}
                    className="error-char"
                    data-tooltip={error.message}
                >
                    {chars[i]}
                </span>
            );
            i += 1;
        }
        else {
            errorSpans.push(
                <span key={i}>
                    {chars[i]}
                </span>
            );
            i += 1;
        }
    }

    return errorSpans;
};