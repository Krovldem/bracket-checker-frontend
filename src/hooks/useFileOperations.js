import { useState, useCallback } from 'react';

export const useFileOperations = () => {
    const [currentFile, setCurrentFile] = useState(null);
    const [isExporting, setIsExporting] = useState(false);

    const handleFileUpload = useCallback(async (file, onUploadComplete) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target.result;
            setCurrentFile(file.name);
            if (onUploadComplete) {
                onUploadComplete(content, file.name);
            }
        };
        reader.readAsText(file);
    }, []);

    const handleExportFile = useCallback(async (content, filename, onExportComplete) => {
        setIsExporting(true);
        try {
            const blob = new Blob([content], { type: 'text/plain' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename || 'export.txt';
            link.click();
            window.URL.revokeObjectURL(url);

            if (onExportComplete) {
                onExportComplete();
            }
        } finally {
            setIsExporting(false);
        }
    }, []);

    return {
        currentFile,
        isExporting,
        setCurrentFile,
        handleFileUpload,
        handleExportFile
    };
};