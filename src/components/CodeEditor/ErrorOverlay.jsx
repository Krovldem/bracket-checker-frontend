import React, { forwardRef, useMemo } from 'react';

const ErrorOverlay = forwardRef(({ code, errors, isFocused }, ref) => {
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

    // Функция для рендеринга строки с ошибками
    const renderLine = (line, lineIndex) => {
        const lineNumber = lineIndex + 1;
        const lineErrors = errorsByLine[lineNumber] || [];

        if (lineErrors.length === 0) {
            return null; // Не рендерим строку без ошибок
        }

        const errorElements = [];

        // Сортируем ошибки по позиции для правильного отображения
        const sortedErrors = [...lineErrors].sort((a, b) => (a.position || 1) - (b.position || 1));

        // Обрабатываем каждую ошибку в строке
        sortedErrors.forEach((error, errorIndex) => {
            const position = (error.position || 1) - 1; // Переводим в 0-based индекс
            const length = error.length || 1;

            // Проверяем, что позиция в пределах строки
            if (position >= 0 && position <= line.length) {
                const errorText = line.substring(position, position + length) || ' ';

                // Для парных символов проверяем специальные случаи
                if (shouldRenderAsPair(line, position, error)) {
                    const pairChars = getPairCharacters(line, position);
                    errorElements.push(
                        <span
                            key={`${lineIndex}-${errorIndex}-pair`}
                            className="error-char pair"
                            data-tooltip={`${error.message} (Line ${error.line}, Pos ${error.position})`}
                            title={error.message}
                            style={{
                                position: 'absolute',
                                left: `${position * 8.4}px`,
                                width: `${pairChars.length * 8.4}px`
                            }}
                        >
                            {pairChars}
                        </span>
                    );
                } else {
                    // Одиночный символ или группа символов с ошибкой
                    errorElements.push(
                        <span
                            key={`${lineIndex}-${errorIndex}`}
                            className={`error-char ${length > 1 ? 'multi-char' : ''}`}
                            data-tooltip={`${error.message} (Line ${error.line}, Pos ${error.position})`}
                            title={error.message}
                            style={{
                                position: 'absolute',
                                left: `${position * 8.4}px`,
                                width: `${Math.max(length, 1) * 8.4}px`
                            }}
                        >
                            {errorText}
                        </span>
                    );
                }
            } else {
                // Если позиция вне диапазона, показываем в конце строки
                errorElements.push(
                    <span
                        key={`${lineIndex}-${errorIndex}-end`}
                        className="error-char end-of-line"
                        data-tooltip={`${error.message} (Line ${error.line})`}
                        title={error.message}
                        style={{
                            position: 'absolute',
                            left: `${line.length * 8.4}px`,
                            width: '8.4px'
                        }}
                    >
                        □
                    </span>
                );
            }
        });

        return (
            <div key={lineIndex} className="error-line" style={{ position: 'relative', height: '1.6em' }}>
                {errorElements}
            </div>
        );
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

    if (!errors || errors.length === 0) {
        return null; // Не рендерим ничего если нет ошибок
    }

    return (
        <div
            ref={ref}
            className="error-overlay"
        >
            {lines.map((line, index) => renderLine(line, index))}
        </div>
    );
});

export default ErrorOverlay;