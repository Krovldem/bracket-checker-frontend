import { useState, useEffect } from 'react';

export const useSearch = ({ code, onCodeChange }) => {
    const [showSearch, setShowSearch] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [replaceTerm, setReplaceTerm] = useState('');

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                setShowSearch(true);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleSearch = () => {
        if (!searchTerm) return;
        console.log('Searching for:', searchTerm);
    };

    const handleReplaceAll = () => {
        if (!searchTerm) return;
        const regex = new RegExp(searchTerm, 'g');
        const newCode = code.replace(regex, replaceTerm);
        onCodeChange(newCode);
    };

    return {
        showSearch,
        searchTerm,
        replaceTerm,
        setShowSearch,
        setSearchTerm,
        setReplaceTerm,
        handleSearch,
        handleReplaceAll
    };
};