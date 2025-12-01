import React, {forwardRef, useEffect, useImperativeHandle, useRef, useState} from 'react';
import {useAutoComplete, useSearch} from '../../hooks';
import SearchPanel from './SearchPanel';
import SuggestionsPanel from './SuggestionsPanel';
import ErrorOverlay from './ErrorOverlay';
import {StatusBar} from '../UI';
import {examples} from "../../assets/examples.js";

const CodeEditor = forwardRef(
    ({code, onCodeChange, errors = []}, ref
    ) => {
        const textareaRef = useRef(null);
        const editorContainerRef = useRef(null);
        const lineNumbersRef = useRef(null);
        const errorOverlayRef = useRef(null);

        const [isFocused, setIsFocused] = useState(false);

        const {
            suggestions, cursorPosition, handleCodeChange, insertSuggestion, updateCursorPosition
        } = useAutoComplete({code, onCodeChange, textareaRef});

        const {
            showSearch,
            searchTerm,
            replaceTerm,
            setShowSearch,
            setSearchTerm,
            setReplaceTerm,
            handleSearch,
            handleReplaceAll
        } = useSearch({code, onCodeChange});
        const lines = code.split('\n');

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
            }, scrollToError: (line, position) => {
                if (!textareaRef.current) return;

                const lineHeight = 24;
                const targetLine = Math.max(0, line - 3);
                textareaRef.current.scrollTop = targetLine * lineHeight;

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
            }, getEditorElement: () => editorContainerRef.current,
        }));

        const handleTextareaFocus = () => setIsFocused(true);
        const handleTextareaBlur = () => setIsFocused(false);

        const handleLoadExample = () => {

            const example = examples.pascal;
            onCodeChange(example);
            setTimeout(() => textareaRef.current?.focus(), 0);
        };

        return (<div className="editor-container" ref={editorContainerRef}>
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
                        title={`Load example`}
                    >
                        <i className="fas fa-rocket"></i>
                        Load example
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
                        {lines.map((_, index) => (<div
                            key={index}
                            className={`line-number ${index + 1 === cursorPosition.line ? 'current-line' : ''}`}
                        >
                            {index + 1}
                        </div>))}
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
                        placeholder={`Enter your code here... (Ctrl+F to search)`}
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
        </div>);
    });

export default CodeEditor;