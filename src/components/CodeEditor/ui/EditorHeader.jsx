import React from 'react';

const EditorHeader = ({ onSearchToggle, onLoadExample }) => {
    return (
        <div className="editor-header">
            <div className="editor-header-left">
                <h3>
                    <i className="fas fa-code"></i>
                    Code Editor
                </h3>
            </div>
            <div className="editor-controls">
                <button
                    onClick={onSearchToggle}
                    className="btn-control"
                    title="Search (Ctrl+F)"
                >
                    <i className="fas fa-search"></i>
                    <span className="btn-text">Search</span>
                </button>
                <button
                    onClick={onLoadExample}
                    className="btn-example"
                    type="button"
                    title="Load example"
                >
                    <i className="fas fa-rocket"></i>
                    <span className="btn-text">Load example</span>
                </button>
            </div>
        </div>
    );
};

export default EditorHeader;