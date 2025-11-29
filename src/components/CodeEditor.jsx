import React, { useRef, forwardRef, useImperativeHandle } from 'react';

const CodeEditor = forwardRef(({ code, onCodeChange, errors = [] }, ref) => {
    const exampleCode = `// Example code with various brackets
function example() {
    const array = [1, 2, 3];
    if (array.length > 0) {
        return { result: array[0] };
    }
    return null;
}

/* Multi-line comment with {brackets} */
// Special comments: (* example *)`;

    const textareaRef = useRef(null);
    const editorContainerRef = useRef(null);
    const lines = code.split('\n');

    useImperativeHandle(ref, () => ({
        focus: () => {
            textareaRef.current?.focus();
        },
        scrollToError: (line, position) => {
            scrollToPosition(line, position);
        },
        getEditorElement: () => {
            return editorContainerRef.current;
        }
    }));

    const scrollToPosition = (lineNumber, position) => {
        if (!textareaRef.current || !editorContainerRef.current) return;

        textareaRef.current.focus();
        const lineHeight = 24;
        const targetLine = Math.max(0, lineNumber - 2);
        const scrollTop = targetLine * lineHeight;
        textareaRef.current.scrollTop = scrollTop;

        try {
            const lines = code.split('\n');
            let totalChars = 0;

            for (let i = 0; i < lineNumber - 1; i++) {
                totalChars += lines[i].length + 1;
            }

            const targetPosition = totalChars + (position - 1);
            textareaRef.current.setSelectionRange(targetPosition, targetPosition + 1);
        } catch (error) {
            console.warn('Could not set text selection:', error);
        }

        setTimeout(() => {
            if (editorContainerRef.current) {
                const editorRect = editorContainerRef.current.getBoundingClientRect();
                const absoluteEditorTop = editorRect.top + window.pageYOffset;
                const middleOfScreen = window.innerHeight / 2;

                window.scrollTo({
                    top: absoluteEditorTop - middleOfScreen + 100,
                    behavior: 'smooth'
                });
            }
        }, 100);
    };

    const handleLoadExample = () => {
        onCodeChange(exampleCode);
        setTimeout(() => {
            if (textareaRef.current) {
                textareaRef.current.focus();
            }
        }, 0);
    };

    const handleCodeChange = (e) => {
        onCodeChange(e.target.value);
    };

    // Функция для группировки ошибок специальных комментариев
    const getErrorSpans = (line, lineErrors) => {
        const chars = line.split('');
        const errorSpans = [];
        let i = 0;

        while (i < chars.length) {
            const position = i + 1;
            const error = lineErrors.find(err => err.position === position);

            if (error && error.message.includes('special comment')) {
                // Проверяем, является ли это открывающим (*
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
                // Проверяем, является ли это закрывающим *)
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
                // Одиночный символ в специальном комментарии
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
            // Обычная ошибка (не специальный комментарий)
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
            // Нет ошибки для этого символа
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

    return (
        <div className="editor-container" ref={editorContainerRef}>
            <div className="editor-header">
                <h3>
                    <i className="fas fa-code"></i>
                    Code Editor
                </h3>
                <button
                    onClick={handleLoadExample}
                    className="btn-example"
                    type="button"
                >
                    <i className="fas fa-rocket"></i>
                    Load Example
                </button>
            </div>

            <div className="editor-wrapper">
                <div className="code-area">
                    <div className="line-numbers">
                        {lines.map((_, index) => (
                            <div key={index} className="line-number">
                                {index + 1}
                            </div>
                        ))}
                    </div>

                    <textarea
                        ref={textareaRef}
                        value={code}
                        onChange={handleCodeChange}
                        placeholder="Enter your code here..."
                        className="code-input"
                        rows={20}
                        spellCheck={false}
                    />

                    {errors.length > 0 && (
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
                    )}
                </div>
            </div>
        </div>
    );
});

export default CodeEditor;