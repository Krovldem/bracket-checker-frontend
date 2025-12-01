import React, {useRef} from 'react';

const ControlPanel = ({onCheck, onClear, onFileUpload, loading, code}) => {
    const fileInputRef = useRef(null);

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            onFileUpload(file);
        }
        event.target.value = '';
    };

    return (
        <div className="control-panel">
            <div className="action-buttons">
                <button
                    onClick={() => code.trim() && onCheck()}
                    disabled={loading || !code.trim()}
                    className="btn-check"
                >
                    {loading ? (<>
                        <span className="spinner"></span>
                        <i className="fas fa-spinner"></i>
                        loading
                    </>) : (<>
                        <i className={'fas fa-code'}></i>Check
                    </>)}
                </button>
                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="btn-upload"
                >
                    <i className="fas fa-upload"></i>
                    Upload File
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".txt,.js,.pas,.pp,.p,.c,.cpp,.java,.cs,.py,.html,.css,.xml,.json"
                    style={{display: 'none'}}
                />
                <button onClick={onClear} disabled={loading} className="btn-clear">
                    <i className="fas fa-broom"></i>
                    Clear
                </button>
            </div>
        </div>
    );
};

export default ControlPanel;