// components/CodeEditor/ErrorHighlighter.js
import React, { forwardRef, useMemo } from 'react';

const ErrorHighlighter = forwardRef(({ code, errors, isFocused }, ref) => {
    const lines = code.split('\n');

    // Группируем ошибки по строкам
    const errorsByLine = useMemo(() => {
        const grouped = {};
        errors.forEach(error => {
            if (error && error.line) {
                const line = error.line;
                if (!grouped[line]) grouped[line] = [];
                grouped[line].push(error);
            }
        });
        return grouped;
    }, [errors]);

    // Определяем стиль ошибки
    const getErrorStyle = (error) => {
        if (!error) return 'error-char';

        const message = error.message?.toLowerCase() || '';
        const type = error.type?.toLowerCase() || '';

        if (type.includes('special_comment') || message.includes('special comment')) {
            return 'error-char special-comment';
        }
        if (type.includes('structure')) {
            return 'error-char structure';
        }
        if (message.includes('curly') || message.includes('{') || message.includes('}')) {
            return 'error-char curly';
        }
        if (message.includes('square') || message.includes('[') || message.includes(']')) {
            return 'error-char square';
        }
        if (message.includes('parenthesis') || message.includes('(') || message.includes(')')) {
            return 'error-char parenthesis';
        }

        return 'error-char default';
    };

    // Проверяем, нужно ли рендерить как пару символов
    const shouldRenderAsPair = (line, index, error) => {
        const message = error.message?.toLowerCase() || '';
        if (message.includes('special comment') || message.includes('(*') || message.includes('*)')) {
            return (line[index] === '(' && index + 1 < line.length && line[index + 1] === '*') ||
                (line[index] === '*' && index + 1 < line.length && line[index + 1] === ')');
        }
        return false;
    };

    // Получаем парные символы
    const getPairCharacters = (line, index) => {
        if (line[index] === '(' && index + 1 < line.length && line[index + 1] === '*') {
            return '(*';
        }
        if (line[index] === '*' && index + 1 < line.length && line[index + 1] === ')') {
            return '*)';
        }
        return line[index];
    };

    // Функция для рендеринга строки с ошибками
    const renderLine = (line, lineIndex) => {
        const lineNumber = lineIndex + 1;
        const lineErrors = errorsByLine[lineNumber] || [];

        if (lineErrors.length === 0) {
            return (
                <div key={lineIndex} className="error-line">
                    {line.split('').map((char, charIndex) => (
                        <span key={charIndex} className="char-normal">
                            {char}
                        </span>
                    ))}
                    {line === '' && <span className="char-normal">&nbsp;</span>}
                </div>
            );
        }

        const chars = [];
        let i = 0;

        while (i < line.length) {
            const position = i + 1;
            const error = lineErrors.find(err => err.position === position);

            if (error) {
                const errorStyle = getErrorStyle(error);

                // Обработка парных символов
                if (shouldRenderAsPair(line, i, error)) {
                    const pairChars = getPairCharacters(line, i);
                    chars.push(
                        <span
                            key={i}
                            className={`${errorStyle} pair`}
                            data-tooltip={error.message}
                            title={error.message}
                        >
                            {pairChars}
                        </span>
                    );
                    i += pairChars.length;
                } else {
                    // Одиночный символ с ошибкой
                    chars.push(
                        <span
                            key={i}
                            className={errorStyle}
                            data-tooltip={error.message}
                            title={error.message}
                        >
                            {line[i]}
                        </span>
                    );
                    i++;
                }
            } else {
                // Обычный символ без ошибки
                chars.push(
                    <span key={i} className="char-normal">
                        {line[i]}
                    </span>
                );
                i++;
            }
        }

        return (
            <div key={lineIndex} className="error-line">
                {chars}
                {line === '' && <span className="char-normal">&nbsp;</span>}
            </div>
        );
    };

    if (!errors || errors.length === 0) {
        return (
            <div ref={ref} className="error-highlighter">
                {lines.map((line, index) => (
                    <div key={index} className="error-line">
                        {line.split('').map((char, charIndex) => (
                            <span key={charIndex} className="char-normal">
                                {char}
                            </span>
                        ))}
                        {line === '' && <span className="char-normal">&nbsp;</span>}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div
            ref={ref}
            className={`error-highlighter ${isFocused ? 'focused' : ''}`}
        >
            {lines.map((line, index) => renderLine(line, index))}
        </div>
    );
});

export default ErrorHighlighter;