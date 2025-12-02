import React from 'react';

const StatusBar = ({ line, column, totalLines }) => {
    return (
        <div className="status-bar">
            <span>Line: {line}, Column: {column}</span>
            <span>Total: {totalLines} lines</span>
        </div>
    );
};

export default StatusBar;