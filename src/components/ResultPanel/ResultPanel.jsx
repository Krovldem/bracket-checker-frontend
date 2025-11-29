import React from 'react';
import ErrorList from './ErrorList';

const ResultPanel = ({ result, onErrorClick }) => {
    if (!result) return null;

    return (
        <div className={`result-panel ${result.success ? 'success' : 'error'}`}>
            <div className="result-header">
                <h3>
                    {result.success ? (
                        <>
                            <i className="fas fa-check-circle"></i>
                            All brackets are properly balanced!
                        </>
                    ) : (
                        <>
                            <i className="fas fa-exclamation-triangle"></i>
                            Found bracket errors:
                        </>
                    )}
                </h3>
                {result.success && (
                    <div className="success-details">
                        <i className="fas fa-thumbs-up"></i>
                        Your code has correct bracket structure!
                    </div>
                )}
            </div>

            {!result.success && result.errors && result.errors.length > 0 && (
                <ErrorList errors={result.errors} onErrorClick={onErrorClick} />
            )}
        </div>
    );
};

export default ResultPanel;