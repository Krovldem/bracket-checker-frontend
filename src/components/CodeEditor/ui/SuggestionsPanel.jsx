import React from 'react';

const SuggestionsPanel = ({ suggestions, onSuggestionClick }) => {
    if (!suggestions.length) return null;

    return (
        <div className="suggestions-panel">
            {suggestions.map((suggestion, index) => (
                <div
                    key={index}
                    className="suggestion-item"
                    onClick={() => onSuggestionClick(suggestion)}
                >
                    <i className="fas fa-magic"></i>
                    {suggestion}
                </div>
            ))}
        </div>
    );
};

export default SuggestionsPanel;