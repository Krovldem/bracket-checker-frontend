import React, { useRef, forwardRef, useImperativeHandle, useEffect, useState } from 'react';
import { useAutoComplete } from '../../hooks/useAutoComplete';
import { useSearch } from '../../hooks/useSearch';
import SearchPanel from './SearchPanel';
import SuggestionsPanel from './SuggestionsPanel';
import ErrorOverlay from './ErrorOverlay';
import { StatusBar } from '../UI';

const CodeEditor = forwardRef(({ code, onCodeChange, errors = [], analysisType }, ref) => {
    const textareaRef = useRef(null);
    const editorContainerRef = useRef(null);
    const lineNumbersRef = useRef(null);
    const errorOverlayRef = useRef(null);

    const [isFocused, setIsFocused] = useState(false);

    const {
        suggestions,
        cursorPosition,
        handleCodeChange,
        insertSuggestion,
        updateCursorPosition
    } = useAutoComplete({ code, onCodeChange, textareaRef });

    const {
        showSearch,
        searchTerm,
        replaceTerm,
        setShowSearch,
        setSearchTerm,
        setReplaceTerm,
        handleSearch,
        handleReplaceAll
    } = useSearch({ code, onCodeChange });

    // ДОБАВЛЕНО: Определение lines здесь
    const lines = code.split('\n');

    // Синхронизация скролла
    useEffect(() => {
        const syncScroll = () => {
            if (lineNumbersRef.current && errorOverlayRef.current && textareaRef.current) {
                const scrollTop = textareaRef.current.scrollTop;
                const scrollLeft = textareaRef.current.scrollLeft;

                lineNumbersRef.current.scrollTop = scrollTop;
                errorOverlayRef.current.scrollTop = scrollTop;
                errorOverlayRef.current.scrollLeft = scrollLeft;
            }
        };

        const textarea = textareaRef.current;
        if (textarea) {
            textarea.addEventListener('scroll', syncScroll);
            return () => textarea.removeEventListener('scroll', syncScroll);
        }
    }, []);

    useImperativeHandle(ref, () => ({
        focus: () => {
            textareaRef.current?.focus();
            setIsFocused(true);
        },
        scrollToError: (line, position) => {
            if (!textareaRef.current) return;

            const lineHeight = 24;
            const targetLine = Math.max(0, line - 3);
            const scrollTop = targetLine * lineHeight;

            textareaRef.current.scrollTop = scrollTop;

            try {
                const lines = code.split('\n');
                let totalChars = 0;
                for (let i = 0; i < line - 1; i++) {
                    totalChars += lines[i]?.length || 0;
                    totalChars += 1;
                }
                const targetPosition = totalChars + Math.max(0, position - 1);
                textareaRef.current.setSelectionRange(targetPosition, targetPosition);
                textareaRef.current.focus();
                setIsFocused(true);
            } catch (error) {
                console.warn('Could not set text selection:', error);
            }
        },
        getEditorElement: () => editorContainerRef.current,
        showSearchPanel: () => setShowSearch(true)
    }));

    const handleTextareaFocus = () => setIsFocused(true);
    const handleTextareaBlur = () => setIsFocused(false);

    const handleLoadExample = () => {
        const examples = {
            brackets: `// Example code with various brackets - WITH ERRORS
function example() {
    const array = [1, 2, 3];
    if (array.length > 0) {
        return { result: array[0] };
    }
    return null;
}

/* Multi-line comment with {brackets} */
// Special comments: (* example *)

// Примеры с ошибками скобок:
function problematicFunction() {
    const obj = { key: "value";  // Ошибка: отсутствует }
    const arr = [1, 2, 3;        // Ошибка: отсутствует ]
    
    if (true) {
        console.log("Hello";      // Ошибка: отсутствует )
    }
    
    // Неправильные специальные комментарии:
    (* This comment is not closed properly
    
    return null;
}

// Еще ошибки:
const nested = {
    level1: {
        level2: [1, 2, 3         // Ошибка: отсутствует ] и }
    }
};`,
            pascal: `// Pascal-like code example - WITH STRUCTURAL ERRORS
program ExampleProgram;

procedure CalculateSum;
var
    i, sum: integer;
begin
    sum := 0;
    for i := 1 to 10 do
    begin
        sum := sum + i;
    end;
    writeln('Sum: ', sum);
end;

function FindMax(arr: array of integer): integer;
var
    i, max: integer;
begin
    max := arr[0];
    for i := 1 to High(arr) do
    begin
        if arr[i] > max then
            max := arr[i];
    end;
    FindMax := max;
end;

// Примеры с ошибками структур:
procedure ProblematicProcedure;
begin
    repeat
        writeln('Hello World');
        // Ошибка: отсутствует until
    
    case userChoice of
        1: begin
            writeln('Option 1 selected');
            // Ошибка: отсутствует end для begin
        2: begin
            writeln('Option 2 selected');
        end;
        // Ошибка: отсутствует end для case
    
    record Point
        x: integer;
        y: integer;
        // Ошибка: отсутствует end для record
end;

// Еще ошибки:
procedure AnotherProblem;
begin
    if condition then
    begin
        writeln('Condition is true');
    // Ошибка: отсутствует end для begin
end;`
        };

        const example = examples[analysisType] || examples.brackets;
        onCodeChange(example);
        setTimeout(() => textareaRef.current?.focus(), 0);
    };

    return (
        <div className="editor-container" ref={editorContainerRef}>
            <div className="editor-header">
                <h3>
                    <i className="fas fa-code"></i>
                    Code Editor
                </h3>
                <div className="editor-controls">
                    <button
                        onClick={() => setShowSearch(!showSearch)}
                        className="btn-control"
                        title="Search (Ctrl+F)"
                    >
                        <i className="fas fa-search"></i>
                    </button>
                    <button
                        onClick={handleLoadExample}
                        className="btn-example"
                        type="button"
                        title={`Load ${analysisType === 'brackets' ? 'Brackets' : 'Pascal'} Example`}
                    >
                        <i className="fas fa-rocket"></i>
                        Load {analysisType === 'brackets' ? 'Brackets' : 'Pascal'} Example
                    </button>
                </div>
            </div>

            <SearchPanel
                show={showSearch}
                searchTerm={searchTerm}
                replaceTerm={replaceTerm}
                onSearchTermChange={setSearchTerm}
                onReplaceTermChange={setReplaceTerm}
                onSearch={handleSearch}
                onReplaceAll={handleReplaceAll}
                onClose={() => setShowSearch(false)}
            />

            <div className="editor-wrapper">
                <div className="code-area">
                    <div className="line-numbers" ref={lineNumbersRef}>
                        {lines.map((_, index) => (
                            <div
                                key={index}
                                className={`line-number ${
                                    index + 1 === cursorPosition.line ? 'current-line' : ''
                                }`}
                            >
                                {index + 1}
                            </div>
                        ))}
                    </div>

                    <textarea
                        ref={textareaRef}
                        value={code}
                        onChange={handleCodeChange}
                        onSelect={updateCursorPosition}
                        onClick={updateCursorPosition}
                        onKeyUp={updateCursorPosition}
                        onFocus={handleTextareaFocus}
                        onBlur={handleTextareaBlur}
                        placeholder={`Enter your ${analysisType === 'brackets' ? 'JavaScript' : 'Pascal'} code here... (Ctrl+F to search)`}
                        className="code-input"
                        spellCheck={false}
                    />

                    <ErrorOverlay
                        ref={errorOverlayRef}
                        code={code}
                        errors={errors}
                        isFocused={isFocused}
                    />

                    <SuggestionsPanel
                        suggestions={suggestions}
                        onSuggestionClick={insertSuggestion}
                    />
                </div>
            </div>

            <StatusBar
                line={cursorPosition.line}
                column={cursorPosition.column}
                totalLines={lines.length}
            />
        </div>
    );
});

export default CodeEditor;