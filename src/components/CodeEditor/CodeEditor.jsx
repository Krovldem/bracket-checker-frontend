import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import { useAutoComplete } from '../../hooks/useAutoComplete';
import { useSearch } from '../../hooks/useSearch';
import SearchPanel from './SearchPanel';
import SuggestionsPanel from './SuggestionsPanel';
import ErrorOverlay from './ErrorOverlay';
import { StatusBar } from '../UI';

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

    const lines = code.split('\n');

    useImperativeHandle(ref, () => ({
        focus: () => textareaRef.current?.focus(),
        scrollToError: (line, position) => scrollToPosition(line, position),
        getEditorElement: () => editorContainerRef.current,
        showSearchPanel: () => setShowSearch(true)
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
                    >
                        <i className="fas fa-rocket"></i>
                        Load Example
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
                    <div className="line-numbers">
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
                        placeholder="Enter your code here... (Ctrl+F to search)"
                        className="code-input"
                        rows={20}
                        spellCheck={false}
                    />

                    <SuggestionsPanel
                        suggestions={suggestions}
                        onSuggestionClick={insertSuggestion}
                    />

                    <ErrorOverlay
                        lines={lines}
                        errors={errors}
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