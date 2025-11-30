import React, { useRef } from 'react';

const ControlPanel = ({
                          onCheckBrackets,
                          onAnalyzePascal,
                          onClear,
                          onFileUpload,
                          loading,
                          code,
                          analysisType,
                          onAnalysisTypeChange
                      }) => {
    const fileInputRef = useRef(null);

    const handleCheckBrackets = () => {
        if (code.trim()) {
            onCheckBrackets();
        }
    };

    const handleAnalyzePascal = () => {
        if (code.trim()) {
            onAnalyzePascal();
        }
    };

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            onFileUpload(file);
        }
        // Сбрасываем input чтобы можно было выбрать тот же файл снова
        event.target.value = '';
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="control-panel">
            <div className="analysis-type-selector">
                <label>
                    <input
                        type="radio"
                        value="brackets"
                        checked={analysisType === 'brackets'}
                        onChange={(e) => onAnalysisTypeChange(e.target.value)}
                    />
                    <i className="fas fa-brackets-curly"></i>
                    Brackets Only
                </label>
                <label>
                    <input
                        type="radio"
                        value="pascal"
                        checked={analysisType === 'pascal'}
                        onChange={(e) => onAnalysisTypeChange(e.target.value)}
                    />
                    <i className="fas fa-code"></i>
                    Pascal Structures
                </label>
            </div>

            <div className="action-buttons">
                <button
                    onClick={analysisType === 'brackets' ? handleCheckBrackets : handleAnalyzePascal}
                    disabled={loading || !code.trim()}
                    className="btn-check"
                >
                    {loading ? (
                        <>
                            <span className="spinner"></span>
                            <i className="fas fa-spinner"></i>
                            {analysisType === 'brackets' ? 'Checking...' : 'Analyzing...'}
                        </>
                    ) : (
                        <>
                            <i className={analysisType === 'brackets' ? 'fas fa-search' : 'fas fa-code'}></i>
                            {analysisType === 'brackets' ? 'Check Brackets' : 'Analyze Pascal'}
                        </>
                    )}
                </button>

                {/* НОВАЯ КНОПКА ЗАГРУЗКИ ФАЙЛА */}
                <button
                    onClick={handleUploadClick}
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
                    style={{ display: 'none' }}
                />

                <button
                    onClick={onClear}
                    disabled={loading}
                    className="btn-clear"
                >
                    <i className="fas fa-broom"></i>
                    Clear
                </button>
            </div>
        </div>
    );
};

export default ControlPanel;