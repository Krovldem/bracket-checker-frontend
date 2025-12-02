import React from 'react';

const SearchPanel = ({
                         show,
                         searchTerm,
                         replaceTerm,
                         onSearchTermChange,
                         onReplaceTermChange,
                         onSearch,
                         onReplaceAll,
                         onClose
                     }) => {
    if (!show) return null;

    return (
        <div className="search-panel">
            <div className="search-inputs">
                <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => onSearchTermChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                    autoFocus
                />
                <input
                    type="text"
                    placeholder="Replace with..."
                    value={replaceTerm}
                    onChange={(e) => onReplaceTermChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onReplaceAll()}
                />
            </div>
            <div className="search-buttons">
                <button onClick={onSearch} className="btn-search">
                    <i className="fas fa-search"></i> Find
                </button>
                <button onClick={onReplaceAll} className="btn-replace">
                    <i className="fas fa-exchange-alt"></i> Replace All
                </button>
                <button onClick={onClose} className="btn-close">
                    <i className="fas fa-times"></i>
                </button>
            </div>
        </div>
    );
};

export default SearchPanel;