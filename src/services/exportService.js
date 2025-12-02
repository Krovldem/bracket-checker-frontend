export class ExportService {
    static async exportHTMLReport(code, errors, filename = null) {
        try {
            const timestamp = new Date().toLocaleString();
            const errorCount = errors?.length || 0;
            const hasErrors = errorCount > 0;

            const errorsByLine = this.groupErrorsByLine(errors);

            const highlightedCode = this.generateHighlightedHTML(code, errorsByLine);

            const htmlContent = this.generateFullHTMLReport({
                code: highlightedCode,
                errors,
                timestamp,
                errorCount,
                hasErrors,
                filename
            });

            this.downloadFile(htmlContent, 'text/html',
                filename ? `${filename}-report.html` : `syntax-report-${Date.now()}.html`);

            return {
                success: true,
                type: 'html',
                filename: filename || 'syntax-report.html'
            };
        } catch (error) {
            console.error('HTML export error:', error);
            throw new Error(`Failed to export HTML report: ${error.message}`);
        }
    }

    static async exportTextReport(code, errors, filename = null) {
        try {
            const timestamp = new Date().toLocaleString();
            const lines = code.split('\n');
            let textContent = `=== SYNTAX ANALYSIS REPORT ===\n`;
            textContent += `Generated: ${timestamp}\n`;
            textContent += `Total errors found: ${errors?.length || 0}\n\n`;
            textContent += `CODE WITH ERROR ANNOTATIONS:\n${'='.repeat(50)}\n\n`;

            lines.forEach((line, index) => {
                const lineNum = index + 1;
                const lineErrors = errors?.filter(err => err.line === lineNum) || [];

                textContent += `${lineNum.toString().padStart(4, ' ')}: ${line}\n`;

                lineErrors.forEach(error => {
                    const pointer = ' '.repeat(6 + (error.position || 1)) + '^';
                    textContent += `${pointer} ${error.message}\n`;
                });

                if (lineErrors.length > 0) {
                    textContent += '\n';
                }
            });

            textContent += `\n${'='.repeat(50)}\n`;
            textContent += `SUMMARY:\n`;
            textContent += `- Total lines: ${lines.length}\n`;
            textContent += `- Total errors: ${errors?.length || 0}\n`;

            if (errors && errors.length > 0) {
                const errorTypes = {};
                errors.forEach(error => {
                    const type = error.type || 'syntax';
                    errorTypes[type] = (errorTypes[type] || 0) + 1;
                });

                textContent += `- Error types:\n`;
                Object.entries(errorTypes).forEach(([type, count]) => {
                    textContent += `  * ${type}: ${count}\n`;
                });
            }

            this.downloadFile(textContent, 'text/plain',
                filename ? `${filename}-report.txt` : `syntax-report-${Date.now()}.txt`);

            return {
                success: true,
                type: 'text',
                filename: filename || 'syntax-report.txt'
            };
        } catch (error) {
            console.error('Text export error:', error);
            throw new Error(`Failed to export text report: ${error.message}`);
        }
    }

    static async exportJSONData(code, errors, analysisResults = null, filename = null) {
        try {
            const exportData = {
                metadata: {
                    exportDate: new Date().toISOString(),
                    tool: 'Syntax Analyzer',
                    version: '1.0.0'
                },
                code: {
                    content: code,
                    lineCount: code.split('\n').length,
                    characterCount: code.length
                },
                analysis: {
                    timestamp: new Date().toISOString(),
                    errorCount: errors?.length || 0,
                    success: !errors || errors.length === 0,
                    errors: errors || [],
                    results: analysisResults
                },
                statistics: this.generateStatistics(code, errors)
            };

            const jsonContent = JSON.stringify(exportData, null, 2);

            this.downloadFile(jsonContent, 'application/json',
                filename ? `${filename}-analysis.json` : `analysis-data-${Date.now()}.json`);

            return {
                success: true,
                type: 'json',
                filename: filename || 'analysis-data.json'
            };
        } catch (error) {
            console.error('JSON export error:', error);
            throw new Error(`Failed to export JSON data: ${error.message}`);
        }
    }

    static async exportMultiFormat(code, errors, analysisResults = null, filename = null) {
        try {
            const htmlResult = await this.exportHTMLReport(code, errors, filename);
            const textResult = await this.exportTextReport(code, errors, filename);
            const jsonResult = await this.exportJSONData(code, errors, analysisResults, filename);

            return {
                success: true,
                formats: [htmlResult, textResult, jsonResult],
                message: 'Exported in multiple formats successfully'
            };
        } catch (error) {
            console.error('Multi-format export error:', error);
            throw new Error(`Failed to export in multiple formats: ${error.message}`);
        }
    }

    static groupErrorsByLine(errors) {
        const grouped = {};
        if (errors && Array.isArray(errors)) {
            errors.forEach(error => {
                if (error && error.line) {
                    const line = error.line;
                    if (!grouped[line]) grouped[line] = [];
                    grouped[line].push(error);
                }
            });
        }
        return grouped;
    }

    static generateHighlightedHTML(code, errorsByLine) {
        const lines = code.split('\n');
        let html = '';

        lines.forEach((line, index) => {
            const lineNum = index + 1;
            const lineErrors = errorsByLine[lineNum] || [];

            if (lineErrors.length > 0) {
                html += `<div class="error-line" data-line="${lineNum}">`;
                html += `<span class="line-number error">${lineNum}</span>`;

                let charIndex = 0;
                while (charIndex < line.length) {
                    const position = charIndex + 1;
                    const error = lineErrors.find(err =>
                        err.position === position ||
                        (err.position <= position && position <= (err.position + (err.length || 1) - 1))
                    );

                    if (error) {
                        const errorLength = error.length || 1;
                        const errorText = line.substring(charIndex, charIndex + errorLength);
                        const escapedText = this.escapeHtml(errorText);
                        html += `<span class="error-char" title="${error.message}">${escapedText}</span>`;
                        charIndex += errorLength;
                    } else {
                        html += `<span class="normal-char">${this.escapeHtml(line[charIndex])}</span>`;
                        charIndex++;
                    }
                }

                html += `<div class="error-messages">`;
                lineErrors.forEach(error => {
                    html += `<div class="error-message">
                        <span class="error-icon">⚠</span>
                        Line ${error.line}, Pos ${error.position}: ${error.message}
                    </div>`;
                });
                html += `</div></div>`;
            } else {
                html += `<div class="normal-line" data-line="${lineNum}">
                    <span class="line-number">${lineNum}</span>
                    <span class="line-content">${this.escapeHtml(line)}</span>
                </div>`;
            }
        });

        return html;
    }

    static generateFullHTMLReport(data) {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Syntax Analysis Report - ${data.filename || 'Untitled'}</title>
    <style>
        /* Стили отчета */
        :root {
            --primary-color: #667eea;
            --error-color: #ef4444;
            --warning-color: #f59e0b;
            --success-color: #10b981;
            --text-color: #374151;
            --bg-color: #f9fafb;
            --code-bg: #1f2937;
        }
        
        body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            line-height: 1.6;
            color: var(--text-color);
            margin: 0;
            padding: 20px;
            background: var(--bg-color);
        }
        
        .report-container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        
        .report-header {
            background: linear-gradient(135deg, var(--primary-color), #764ba2);
            color: white;
            padding: 30px;
        }
        
        .report-header h1 {
            margin: 0 0 10px 0;
            font-size: 28px;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        
        .report-meta {
            display: flex;
            justify-content: space-between;
            background: #f1f3f9;
            padding: 15px 30px;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .summary {
            padding: 25px 30px;
            margin: 20px;
            border-radius: 10px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
        }
        
        .summary-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        
        .stat-item {
            text-align: center;
            padding: 20px;
            border-radius: 8px;
            background: white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .stat-item.error {
            border-left: 4px solid var(--error-color);
        }
        
        .stat-item.warning {
            border-left: 4px solid var(--warning-color);
        }
        
        .stat-item.success {
            border-left: 4px solid var(--success-color);
        }
        
        .code-section {
            margin: 20px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            overflow: hidden;
        }
        
        .code-header {
            background: var(--code-bg);
            color: white;
            padding: 15px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .code-container {
            background: #f8fafc;
            font-family: 'JetBrains Mono', 'Fira Code', monospace;
            font-size: 14px;
            line-height: 1.6;
            overflow-x: auto;
            padding: 20px;
        }
        
        .error-line {
            background: #fff5f5;
            border-left: 4px solid var(--error-color);
            margin: 2px 0;
            padding: 8px 12px;
            border-radius: 0 4px 4px 0;
        }
        
        .normal-line {
            padding: 8px 12px;
            border-left: 4px solid transparent;
        }
        
        .line-number {
            display: inline-block;
            width: 50px;
            text-align: right;
            margin-right: 20px;
            color: #6b7280;
            user-select: none;
        }
        
        .error-line .line-number {
            color: var(--error-color);
            font-weight: bold;
        }
        
        .error-char {
            background: rgba(239, 68, 68, 0.1);
            color: #dc2626;
            font-weight: bold;
            padding: 1px 2px;
            border-radius: 2px;
            border-bottom: 2px solid var(--error-color);
        }
        
        .error-messages {
            margin-top: 8px;
            padding-left: 70px;
            font-size: 13px;
        }
        
        .error-message {
            background: white;
            padding: 6px 10px;
            margin: 4px 0;
            border-radius: 4px;
            border-left: 3px solid var(--error-color);
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .error-icon {
            color: var(--error-color);
            font-weight: bold;
        }
        
        .error-list {
            margin: 20px;
        }
        
        .error-list table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .error-list th {
            background: #f3f4f6;
            padding: 12px;
            text-align: left;
            font-weight: 600;
        }
        
        .error-list td {
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .footer {
            text-align: center;
            padding: 20px;
            color: #6b7280;
            font-size: 14px;
            border-top: 1px solid #e5e7eb;
            margin-top: 30px;
        }
        
        @media print {
            body {
                padding: 0;
                background: white;
            }
            
            .report-container {
                box-shadow: none;
                border-radius: 0;
            }
            
            .no-print {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="report-container">
        <div class="report-header">
            <h1>📊 Syntax Analysis Report</h1>
            <p>Generated by Syntax Analyzer • ${data.timestamp}</p>
        </div>
        
        <div class="report-meta">
            <div>
                <strong>File:</strong> ${data.filename || 'Untitled'}
            </div>
            <div>
                <strong>Generated:</strong> ${data.timestamp}
            </div>
        </div>
        
        <div class="summary">
            <h2>Analysis Summary</h2>
            <div class="summary-stats">
                <div class="stat-item ${data.hasErrors ? 'error' : 'success'}">
                    <div style="font-size: 24px; font-weight: bold; margin-bottom: 8px;">
                        ${data.errorCount}
                    </div>
                    <div>${data.hasErrors ? 'Errors Found' : 'No Errors'}</div>
                </div>
                <div class="stat-item">
                    <div style="font-size: 24px; font-weight: bold; margin-bottom: 8px;">
                        ${data.code?.split('\\n').length || 0}
                    </div>
                    <div>Total Lines</div>
                </div>
                <div class="stat-item">
                    <div style="font-size: 24px; font-weight: bold; margin-bottom: 8px;">
                        ${data.code?.length || 0}
                    </div>
                    <div>Total Characters</div>
                </div>
            </div>
        </div>
        
        <div class="code-section">
            <div class="code-header">
                <h3 style="margin: 0;">Code Analysis</h3>
                <span style="font-size: 14px;">${data.hasErrors ? 'Errors highlighted below' : 'No errors detected'}</span>
            </div>
            <div class="code-container">
                ${data.code}
            </div>
        </div>
        
        ${data.errors && data.errors.length > 0 ? `
        <div class="error-list">
            <h3 style="margin: 20px;">Detailed Error List</h3>
            <table>
                <thead>
                    <tr>
                        <th>Line</th>
                        <th>Position</th>
                        <th>Type</th>
                        <th>Message</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.errors.map(error => `
                    <tr>
                        <td>${error.line}</td>
                        <td>${error.position || 1}</td>
                        <td><span style="padding: 2px 8px; background: #fef3c7; border-radius: 12px; font-size: 12px;">
                            ${error.type || 'syntax'}
                        </span></td>
                        <td>${error.message}</td>
                    </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        ` : ''}
        
        <div class="footer">
            <p>Report generated by Syntax Analyzer • ${new Date().getFullYear()}</p>
            <p class="no-print">
                <button onclick="window.print()" style="
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 14px;
                ">🖨️ Print Report</button>
            </p>
        </div>
    </div>
</body>
</html>`;
    }

    static generateStatistics(code, errors) {
        const lines = code.split('\n');
        return {
            totalLines: lines.length,
            totalCharacters: code.length,
            errorCount: errors?.length || 0,
            errorTypes: errors ? this.groupErrorsByType(errors) : {},
            linesWithErrors: errors ? [...new Set(errors.map(e => e.line))].length : 0,
            errorDensity: lines.length > 0 ? ((errors?.length || 0) / lines.length * 100).toFixed(2) + '%' : '0%'
        };
    }

    static groupErrorsByType(errors) {
        const types = {};
        errors.forEach(error => {
            const type = error.type || 'unknown';
            types[type] = (types[type] || 0) + 1;
        });
        return types;
    }

    static escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    static downloadFile(content, mimeType, filename) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}

export default ExportService;