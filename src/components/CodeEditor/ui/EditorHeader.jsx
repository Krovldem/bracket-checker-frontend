import React from 'react';
import FileManager from './FileManager';

const EditorHeader = ({
                          onSearchToggle,
                          onLoadExample,
                          onFileLoad,
                          onSaveResults,
                          onSaveCode,
                          onExportForAnalysis,
                          currentFile,
                          analysisResults,
                          code
                      }) => {
    return (
        <div className="editor-header">
            <div className="header-left">

                <FileManager
                    onFileLoad={onFileLoad}
                    onSaveResults={onSaveResults}
                    onSaveCode={onSaveCode}
                    onExportForAnalysis={onExportForAnalysis}
                    currentFile={currentFile}
                    analysisResults={analysisResults}
                    code={code}
                />
            </div>

            <div className="header-right">
                <div className="editor-controls">
                    <button
                        onClick={onSearchToggle}
                        className="btn-control"
                        title="Поиск и замена (Ctrl+F)"
                    >
                        <span className="btn-icon">🔍</span>
                        Поиск
                    </button>

                    <button
                        onClick={onLoadExample}
                        className="btn-example"
                    >
                        <span className="btn-icon">📝</span>
                        Загрузить пример
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditorHeader;