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
        if (!error) return 'char-normal';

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

    // Функция для рендеринга строки с ошибками
    const renderLine = (line, lineIndex) => {
        const lineNumber = lineIndex + 1;
        const lineErrors = errorsByLine[lineNumber] || [];

        if (lineErrors.length === 0) {
            // Если нет ошибок в строке, просто рендерим текст
            return (
                <div key={lineIndex} className="code-line">
                    {line.split('').map((char, charIndex) => (
                        <span key={charIndex} className="char-normal">
                            {char === ' ' ? '\u00A0' : char}
                        </span>
                    ))}
                    {line === '' && <span className="char-normal">&nbsp;</span>}
                </div>
            );
        }

        const chars = [];
        let i = 0;

        // Проходим по всем символам строки
        while (i < line.length) {
            const position = i + 1;
            // Находим ошибку для текущей позиции
            const error = lineErrors.find(err =>
                err.position === position ||
                (err.position <= position && position <= (err.position + (err.length || 1) - 1))
            );

            if (error) {
                const errorStyle = getErrorStyle(error);
                const errorLength = error.length || 1;
                const errorText = line.substring(i, i + errorLength);

                // Для парных символов типа (* *)
                if (errorText.length >= 2 &&
                    ((errorText[0] === '(' && errorText[1] === '*') ||
                        (errorText[0] === '*' && errorText[1] === ')'))) {
                    chars.push(
                        <span
                            key={i}
                            className={`${errorStyle} pair`}
                            data-tooltip={`${error.message} (Line ${error.line}, Pos ${error.position})`}
                            title={error.message}
                        >
                            {errorText}
                        </span>
                    );
                    i += 2;
                } else if (errorLength > 1) {
                    // Множественные символы с ошибкой
                    chars.push(
                        <span
                            key={i}
                            className={`${errorStyle} multi-char`}
                            data-tooltip={`${error.message} (Line ${error.line}, Pos ${error.position})`}
                            title={error.message}
                        >
                            {errorText}
                        </span>
                    );
                    i += errorLength;
                } else {
                    // Одиночный символ с ошибкой
                    chars.push(
                        <span
                            key={i}
                            className={errorStyle}
                            data-tooltip={`${error.message} (Line ${error.line}, Pos ${error.position})`}
                            title={error.message}
                        >
                            {errorText === ' ' ? '\u00A0' : errorText}
                        </span>
                    );
                    i++;
                }
            } else {
                // Обычный символ без ошибки
                chars.push(
                    <span key={i} className="char-normal">
                        {line[i] === ' ' ? '\u00A0' : line[i]}
                    </span>
                );
                i++;
            }
        }

        return (
            <div key={lineIndex} className="code-line">
                {chars}
                {line === '' && <span className="char-normal">&nbsp;</span>}
            </div>
        );
    };

    return (
        <div
            ref={ref}
            className="error-highlighter"
        >
            {lines.map((line, index) => renderLine(line, index))}
        </div>
    );
});

export default ErrorHighlighter;