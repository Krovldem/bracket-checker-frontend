import React, {forwardRef, useEffect, useImperativeHandle, useRef, useState, useCallback} from 'react';
import {useAutoComplete, useSearch} from '../../../hooks';
import EditorHeader from '../ui/EditorHeader';
import SearchPanel from '../ui/SearchPanel';
import StatusBar from '../../UI/status/StatusBar';
import {examples} from "../../../assets/examples.js";
import EditorContent from './EditorContent';
import CursorManager from '../managers/CursorManager';
import ScrollManager from '../managers/ScrollManager';
import KeyboardManager from '../managers/KeyboardManager';

const CodeEditor = forwardRef(
    ({code, onCodeChange, errors = [], currentFile = null, onExportForAnalysis, onSaveCode, onFileLoad, onSaveResults, analysisResults}, ref) => {
        const editorContainerRef = useRef(null);
        const textareaRef = useRef(null);
        const editorContentRef = useRef(null);
        const lineNumbersRef = useRef(null);
        const textContainerRef = useRef(null);

        const [isFocused, setIsFocused] = useState(false);

        const { suggestions, insertSuggestion } = useAutoComplete({code, onCodeChange, textareaRef});
        const {
            showSearch, searchTerm, replaceTerm,
            setShowSearch, setSearchTerm, setReplaceTerm,
            handleSearch, handleReplaceAll
        } = useSearch({code, onCodeChange});

        const cursorManagerRef = useRef(null);
        const scrollManagerRef = useRef(null);
        const keyboardManagerRef = useRef(null);

        useEffect(() => {
            cursorManagerRef.current = new CursorManager({
                textareaRef,
                textContainerRef,
                editorContentRef
            });

            scrollManagerRef.current = new ScrollManager();
            keyboardManagerRef.current = new KeyboardManager(textareaRef, handleCodeChange);

            cursorManagerRef.current.init();
            scrollManagerRef.current.init();
            keyboardManagerRef.current.init();

            return () => {
                cursorManagerRef.current?.cleanup();
                scrollManagerRef.current?.cleanup();
                keyboardManagerRef.current?.cleanup();
            };
        }, []);

        const handleCodeChange = useCallback((e) => {
            const newCode = e.target.value;
            onCodeChange(newCode);
        }, [onCodeChange]);

        const handleTextareaFocus = useCallback(() => {
            setIsFocused(true);
            cursorManagerRef.current?.setFocus(true);
        }, []);

        const handleTextareaBlur = useCallback(() => {
            setIsFocused(false);
            cursorManagerRef.current?.setFocus(false);
        }, []);

        const handleLoadExample = useCallback(() => {
            const example = examples.pascal;
            onCodeChange(example);

            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.setSelectionRange(0, 0);
                    cursorManagerRef.current?.setFocus(true);
                }
            }, 150);
        }, [onCodeChange]);

        const handleSearchToggle = useCallback(() => {
            setShowSearch(prev => !prev);
        }, [setShowSearch]);

        const handleSuggestionClick = useCallback((suggestion) => {
            insertSuggestion(suggestion);
            setTimeout(() => {
                textareaRef.current?.focus();
            }, 50);
        }, [insertSuggestion]);

        const handleFileLoad = useCallback((content, filename) => {
            if (onFileLoad) {
                onFileLoad(content, filename);
            }
        }, [onFileLoad]);

        const handleSaveAnalysis = useCallback(() => {
            if (onSaveResults && analysisResults) {
                onSaveResults(analysisResults);
            }
        }, [onSaveResults, analysisResults]);

        useImperativeHandle(ref, () => ({
            focus: () => {
                textareaRef.current?.focus();
                setIsFocused(true);
                cursorManagerRef.current?.setFocus(true);
            },
            scrollToError: (line, position) => {
                if (!textareaRef.current) return;

                // Прокрутка
                if (scrollManagerRef.current) {
                    scrollManagerRef.current.scrollToLine(Math.max(1, line - 3));
                }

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
                    cursorManagerRef.current?.setFocus(true);
                } catch (error) {
                    console.warn('Could not set text selection:', error);
                }
            },
            selectAll: () => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.select();
                }
            },
            copy: () => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    document.execCommand('copy');
                }
            },
            paste: () => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    document.execCommand('paste');
                }
            },
            cut: () => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    document.execCommand('cut');
                }
            },
            getEditorElement: () => editorContainerRef.current,
        }));

        return (
            <div className="editor-container" ref={editorContainerRef}>
                <EditorHeader
                    onSearchToggle={handleSearchToggle}
                    onLoadExample={handleLoadExample}
                    onFileLoad={handleFileLoad}
                    onSaveResults={handleSaveAnalysis}
                    onSaveCode={onSaveCode}
                    onExportForAnalysis={onExportForAnalysis}
                    currentFile={currentFile}
                    analysisResults={analysisResults}
                    code={code}
                />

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

                <EditorContent
                    code={code}
                    errors={errors}
                    isFocused={isFocused}
                    textareaRef={textareaRef}
                    cursorManager={cursorManagerRef.current}
                    scrollManager={scrollManagerRef.current}
                    onCodeChange={handleCodeChange}
                    onTextareaFocus={handleTextareaFocus}
                    onTextareaBlur={handleTextareaBlur}
                    suggestions={suggestions}
                    onSuggestionClick={handleSuggestionClick}
                    lineNumbersRef={lineNumbersRef}
                    editorContentRef={editorContentRef}
                    textContainerRef={textContainerRef}
                />

                <StatusBar
                    line={cursorManagerRef.current?.cursorPosition?.line || 1}
                    column={cursorManagerRef.current?.cursorPosition?.column || 1}
                    totalLines={code.split('\n').length}
                />
            </div>
        );
    });

export default CodeEditor;