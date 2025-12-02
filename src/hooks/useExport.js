import { useState, useCallback } from 'react';
import ExportService from '../services/exportService.js'; // Добавьте .js

export const useExport = () => {
    const [exporting, setExporting] = useState(false);
    const [exportFormat, setExportFormat] = useState('html');

    const exportAnalysisReport = useCallback(async (code, errors, format = 'html', filename = null, analysisResults = null) => {
        if (!code.trim()) {
            throw new Error('Code cannot be empty for export');
        }

        setExporting(true);
        try {
            let result;

            switch (format.toLowerCase()) {
                case 'html':
                    result = await ExportService.exportHTMLReport(code, errors, filename);
                    break;

                case 'text':
                    result = await ExportService.exportTextReport(code, errors, filename);
                    break;

                case 'json':
                    result = await ExportService.exportJSONData(code, errors, analysisResults, filename);
                    break;

                case 'multi':
                    result = await ExportService.exportMultiFormat(code, errors, analysisResults, filename);
                    break;

                default:
                    throw new Error(`Unsupported export format: ${format}`);
            }

            return result;
        } finally {
            setExporting(false);
        }
    }, []);

    const exportCodeOnly = useCallback(async (code, filename = null) => {
        if (!code.trim()) {
            throw new Error('Code cannot be empty for export');
        }

        setExporting(true);
        try {
            const blob = new Blob([code], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename || `code-${Date.now()}.txt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            return {
                success: true,
                filename: filename || 'code.txt'
            };
        } finally {
            setExporting(false);
        }
    }, []);

    return {
        exporting,
        exportFormat,
        setExportFormat,
        exportAnalysisReport,
        exportCodeOnly
    };
};