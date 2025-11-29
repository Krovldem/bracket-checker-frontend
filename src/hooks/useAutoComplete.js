import { useState, useCallback } from 'react';

export const useAutoComplete = ({ code, onCodeChange, textareaRef }) => {
    const [suggestions, setSuggestions] = useState([]);
    const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });

    const updateCursorPosition = useCallback(() => {
        if (!textareaRef.current) return;

        const text = textareaRef.current.value;
        const cursorPos = textareaRef.current.selectionStart;

        const textUntilCursor = text.substring(0, cursorPos);
        const linesUntilCursor = textUntilCursor.split('\n');
        const line = linesUntilCursor.length;
        const column = linesUntilCursor[linesUntilCursor.length - 1].length + 1;

        setCursorPosition({ line, column });
        updateSuggestions(textUntilCursor);
    }, [textareaRef]);

    const updateSuggestions = useCallback((textUntilCursor) => {
        const words = textUntilCursor.split(/\s+/);
        const currentWord = words[words.length - 1] || '';

        const keywordSuggestions = [
            'function', 'const', 'let', 'var', 'if', 'else', 'return',
            'for', 'while', 'do', 'switch', 'case', 'default', 'break',
            'continue', 'import', 'export', 'from', 'class', 'extends',
            'constructor', 'super', 'this', 'new', 'typeof', 'instanceof',
            'true', 'false', 'null', 'undefined', 'NaN', 'Infinity'
        ];

        const bracketSuggestions = ['()', '[]', '{}', '(*)'];

        const filtered = [
            ...keywordSuggestions.filter(kw => kw.startsWith(currentWord)),
            ...bracketSuggestions.filter(br => br.startsWith(currentWord))
        ].slice(0, 5);

        setSuggestions(currentWord.length > 0 ? filtered : []);
    }, []);

    const handleCodeChange = useCallback((e) => {
        const value = e.target.value;
        const selectionStart = e.target.selectionStart;
        const isAddition = value.length > code.length;
        const lastChar = value[selectionStart - 1];

        if (isAddition) {
            const bracketPairs = {
                '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '*': ''
            };

            if (lastChar === '(' && value[selectionStart] !== '*') {
                const nextChar = value[selectionStart];
                if (nextChar !== ')') {
                    const newValue = value.slice(0, selectionStart) + value.slice(selectionStart);
                    onCodeChange(newValue);
                    return;
                }
            }

            if (bracketPairs[lastChar] && lastChar !== '*') {
                const newValue = value.slice(0, selectionStart) + bracketPairs[lastChar] + value.slice(selectionStart);
                onCodeChange(newValue);
                setTimeout(() => {
                    textareaRef.current.setSelectionRange(selectionStart, selectionStart);
                }, 0);
                return;
            }

            if (lastChar === '(') {
                const newValue = value.slice(0, selectionStart) + '*' + value.slice(selectionStart);
                onCodeChange(newValue);
                setTimeout(() => {
                    textareaRef.current.setSelectionRange(selectionStart, selectionStart);
                }, 0);
                return;
            }
        }

        onCodeChange(value);
        updateCursorPosition();
    }, [code, onCodeChange, textareaRef, updateCursorPosition]);

    const insertSuggestion = useCallback((suggestion) => {
        if (!textareaRef.current) return;

        const text = textareaRef.current.value;
        const cursorPos = textareaRef.current.selectionStart;
        const textUntilCursor = text.substring(0, cursorPos);
        const words = textUntilCursor.split(/\s+/);
        const currentWord = words[words.length - 1] || '';

        const newText = textUntilCursor.slice(0, -currentWord.length) + suggestion + text.substring(cursorPos);
        onCodeChange(newText);
        setSuggestions([]);

        setTimeout(() => {
            const newCursorPos = cursorPos - currentWord.length + suggestion.length;
            textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
            textareaRef.current.focus();
        }, 0);
    }, [onCodeChange, textareaRef]);

    return {
        suggestions,
        cursorPosition,
        handleCodeChange,
        insertSuggestion,
        updateCursorPosition
    };
};