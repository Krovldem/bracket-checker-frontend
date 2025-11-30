// components/ResultPanel/ResultPanel.jsx
import React from 'react';
import ErrorList from './ErrorList';

const ResultPanel = ({ result, onErrorClick, onDownloadResults, analysisType }) => {
    if (!result) return null;

    // ЗАЩИТА ОТ UNDEFINED - гарантируем правильный формат
    const safeResult = {
        success: Boolean(result.success),
        analysisType: result.analysisType || analysisType || 'unknown',
        errors: Array.isArray(result.errors) ? result.errors : []
    };

    const getSuccessMessage = () => {
        if (analysisType === 'brackets') {
            return 'All brackets are properly balanced!';
        } else {
            return 'All Pascal structures are properly balanced!';
        }
    };

    const getDetailsMessage = () => {
        if (analysisType === 'brackets') {
            return 'Your code has correct bracket structure!';
        } else {
            return 'Your Pascal code has correct structural syntax!';
        }
    };

    const handleDownload = () => {
        onDownloadResults(safeResult);
    };

    return (
        <div className={`result-panel ${safeResult.success ? 'success' : 'error'}`}>
            <div className="result-header">
                <h3>
                    {safeResult.success ? (
                        <>
                            <i className="fas fa-check-circle"></i>
                            {getSuccessMessage()}
                        </>
                    ) : (
                        <>
                            <i className="fas fa-exclamation-triangle"></i>
                            Found {safeResult.analysisType === 'brackets' ? 'bracket' : 'structural'} errors: {safeResult.errors.length}
                        </>
                    )}
                </h3>

                <button
                    onClick={handleDownload}
                    className="btn-download"
                    disabled={!safeResult}
                >
                    <i className="fas fa-download"></i>
                    Download Report
                </button>

                {safeResult.success && (
                    <div className="success-details">
                        <i className="fas fa-thumbs-up"></i>
                        {getDetailsMessage()}
                    </div>
                )}
            </div>

            {!safeResult.success && safeResult.errors.length > 0 && (
                <ErrorList errors={safeResult.errors} onErrorClick={onErrorClick} />
            )}

            {!safeResult.success && safeResult.errors.length === 0 && (
                <div className="no-errors-message">
                    <i className="fas fa-info-circle"></i>
                    No specific errors found, but analysis failed. Check your code syntax.
                </div>
            )}
        </div>
    );
};

export default ResultPanel;