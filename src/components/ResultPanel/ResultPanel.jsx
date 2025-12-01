import React from 'react';
import ErrorList from './ErrorList';

const ResultPanel = ({result, onErrorClick, onDownloadResults}) => {
    if (!result) return null;

    const safeResult = {
        success: Boolean(result.success),
        errors: Array.isArray(result.errors) ? result.errors : []
    };

    const getSuccessMessage = () => {
        return 'Code is excellent!';
    };

    const getDetailsMessage = () => {
        return 'Your code has correct structural syntax!';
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
                            Found errors: {safeResult.errors.length}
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
                <ErrorList errors={safeResult.errors} onErrorClick={onErrorClick}/>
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