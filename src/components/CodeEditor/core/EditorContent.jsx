import React, { useRef, useEffect, useCallback } from 'react';
import LineNumbers from '../ui/LineNumbers';
import TextContainer from '../ui/TextContainer';
import SuggestionsPanel from '../ui/SuggestionsPanel';
import ErrorHighlighter from '../features/ErrorHighlighter';

const EditorContent = ({
                           code,
                           errors,
                           isFocused,
                           textareaRef,
                           cursorManager,
                           scrollManager,
                           onCodeChange,
                           onTextareaFocus,
                           onTextareaBlur,
                           suggestions,
                           onSuggestionClick,
                           lineNumbersRef: externalLineNumbersRef,
                           editorContentRef: externalEditorContentRef,
                           textContainerRef: externalTextContainerRef
                       }) => {
    const internalLineNumbersRef = useRef(null);
    const internalEditorContentRef = useRef(null);
    const internalTextContainerRef = useRef(null);
    const errorHighlighterRef = useRef(null);

    const lineNumbersRef = externalLineNumbersRef || internalLineNumbersRef;
    const editorContentRef = externalEditorContentRef || internalEditorContentRef;
    const textContainerRef = externalTextContainerRef || internalTextContainerRef;

    // Установка рефов в менеджеры
    useEffect(() => {
        if (scrollManager && lineNumbersRef.current && editorContentRef.current && textareaRef.current) {
            scrollManager.setRefs(lineNumbersRef, editorContentRef, textareaRef);
        }
    }, [scrollManager, textareaRef, lineNumbersRef, editorContentRef]);

    // Синхронизация при изменении кода
    useEffect(() => {
        if (scrollManager) {
            requestAnimationFrame(() => {
                scrollManager.syncScroll('editor');
            });
        }
    }, [code, scrollManager]);

    const handleCursorEvents = useCallback(() => {
        if (cursorManager) {
            cursorManager.handleCursorEvents();
        }
    }, [cursorManager]);

    const handleTextClick = useCallback((e) => {
        if (cursorManager) {
            cursorManager.handleTextClick(e, textContainerRef);
        }
    }, [cursorManager]);

    return (
        <div className="editor-wrapper">
            <div className="code-area">
                <LineNumbers
                    ref={lineNumbersRef}
                    lines={code.split('\n')}
                    cursorPosition={cursorManager?.cursorPosition}
                />

                <div className="editor-content-wrapper" ref={editorContentRef}>
                    <textarea
                        ref={textareaRef}
                        value={code}
                        onChange={onCodeChange}
                        onSelect={handleCursorEvents}
                        onClick={handleCursorEvents}
                        onKeyUp={handleCursorEvents}
                        onFocus={onTextareaFocus}
                        onBlur={onTextareaBlur}
                        placeholder="Enter your code here... (Ctrl+F to search)"
                        className="code-input-overlay"
                        spellCheck={false}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                    />

                    <TextContainer
                        ref={textContainerRef}
                        errorHighlighterRef={errorHighlighterRef}
                        cursorManager={cursorManager}
                        onTextClick={handleTextClick}
                    >
                        <ErrorHighlighter
                            ref={errorHighlighterRef}
                            code={code}
                            errors={errors}
                            isFocused={isFocused}
                        />
                    </TextContainer>
                </div>

                <SuggestionsPanel
                    suggestions={suggestions}
                    onSuggestionClick={onSuggestionClick}
                />
            </div>
        </div>
    );
};

export default EditorContent;