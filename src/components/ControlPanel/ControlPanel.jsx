import React from 'react';

const ControlPanel = ({ onCheck, onClear, loading, code }) => {
    const handleCheck = () => {
        if (code.trim()) {
            onCheck();
        }
    };

    return (
        <div className="control-panel">
            <button
                onClick={handleCheck}
                disabled={loading || !code.trim()}
                className="btn-check"
            >
                {loading ? (
                    <>
                        <span className="spinner"></span>
                        <i className="fas fa-spinner"></i>
                        Checking...
                    </>
                ) : (
                    <>
                        <i className="fas fa-search"></i>
                        Check Brackets
                    </>
                )}
            </button>

            <button
                onClick={onClear}
                disabled={loading}
                className="btn-clear"
            >
                <i className="fas fa-broom"></i>
                Clear
            </button>
        </div>
    );
};

export default ControlPanel;