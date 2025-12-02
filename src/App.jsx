import React, {useState, useEffect, useRef, useCallback} from 'react';
import CodeEditor from './components/CodeEditor/core/index.js';
import ControlPanel from './components/ControlPanel';
import ResultPanel from './components/ResultPanel';
import {bracketAPI} from './services/api';
import { useExport } from './hooks/useExport';
import './styles/index.css';

function App() {
    const [code, setCode] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [currentFile, setCurrentFile] = useState(null);
    const editorRef = useRef();

    const {
        exporting,
        exportFormat,
        setExportFormat,
        exportAnalysisReport,
        exportCodeOnly
    } = useExport();

    const handleFileUpload = async (file) => {
        setLoading(true);
        try {
            const response = await bracketAPI.uploadFile(file);
            if (response.success) {
                const code = response.content;
                const cleanedCode = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n+/g, '\n').trim();
                setCode(cleanedCode);
                setCurrentFile(file.name);
                setTimeout(() => {
                    handleCheckCodeAction();
                }, 500);
            }
        } catch (error) {
            console.error('File upload failed:', error);
            setResult({
                success: false,
                errors: [{
                    line: 1,
                    position: 1,
                    message: 'File upload failed: ' + error.message,
                    type: 'file'
                }]
            });
        }
        setLoading(false);
    };

    const handleExportForAnalysis = useCallback(async (format = 'html') => {
        if (!code.trim()) {
            alert('Код не может быть пустым для экспорта');
            return;
        }

        try {
            setExportFormat(format);

            await exportAnalysisReport(
                code,
                result?.errors || [],
                format,
                currentFile,
                result
            );

            alert(`Отчет успешно экспортирован в формате ${format.toUpperCase()}!`);
        } catch (error) {
            console.error('Export failed:', error);
            alert(`Ошибка при экспорте: ${error.message}`);
        }
    }, [code, result, currentFile, exportAnalysisReport, setExportFormat]);

    const handleSaveCode = useCallback(async (codeToSave, filename) => {
        try {
            await exportCodeOnly(codeToSave, filename);
            alert('Код успешно сохранен!');
        } catch (error) {
            console.error('Save code failed:', error);
            alert('Ошибка при сохранении кода: ' + error.message);
        }
    }, [exportCodeOnly]);

    const handleSaveResults = useCallback(async (analysisResults) => {
        if (!analysisResults) return;

        try {
            const data = {
                analysis: analysisResults,
                code: code,
                filename: currentFile,
                timestamp: new Date().toISOString()
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${currentFile || 'analysis'}-results.json`;
            link.click();
            window.URL.revokeObjectURL(url);

            alert('Результаты анализа сохранены!');
        } catch (error) {
            console.error('Save results failed:', error);
            alert('Ошибка при сохранении результатов: ' + error.message);
        }
    }, [code, currentFile]);

    const handleFileLoad = useCallback((content, filename) => {
        setCode(content);
        setCurrentFile(filename);
    }, []);

    const handleDownloadResults = async (resultData) => {
        try {
            await bracketAPI.downloadResults(code, resultData);
        } catch (error) {
            console.error('Download failed:', error);
            alert('Error downloading results: ' + error.message);
        }
    };

    const handleClear = () => {
        setCode('');
        setResult(null);
        setCurrentFile(null);
    };

    const handleErrorClick = useCallback((error) => {
        console.log(`Navigating to error: line ${error.line}, position ${error.position} - ${error.message}`);

        if (editorRef.current) {
            editorRef.current.scrollToError(error.line, error.position);
            const editorContainer = editorRef.current.getEditorElement();
            if (editorContainer) {
                editorContainer.style.animation = 'highlightEditor 2s ease';
                setTimeout(() => {
                    editorContainer.style.animation = '';
                }, 2000);
            }
        }
    }, []);

    const handleCheckCodeAction = useCallback(() => {
        const fetchCheck = async () => {
            const res = await fetch('http://localhost:18080/check', {
                method: 'POST',
                headers: {'Content-Type': 'text/plain'},
                body: code
            });
            if (!res.ok) {
                throw new Error(res.statusText);
            }
            return await res.json();
        };

        fetchCheck()
            .then(resp => {
                const errors = Array.isArray(resp) ? resp : [];
                const mappedErrors = errors.map(e => {
                    return {
                        line: e.line,
                        position: e.col,
                        message: e.description,
                        type: 'syntax'
                    };
                });
                setResult({
                    success: errors.length === 0,
                    errors: mappedErrors
                });
            })
            .catch(error => {
                console.error('Check code error:', error);
                setResult({
                    success: false,
                    errors: [{
                        line: 1,
                        position: 1,
                        message: 'Analysis failed: ' + error.message,
                        type: 'system'
                    }]
                });
            });
    }, [code]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (code.trim() && !loading) {
                handleCheckCodeAction();
            }
        }, 1000);

        return () => clearTimeout(timeoutId);
    }, [code, loading, handleCheckCodeAction]);

    return (
        <div className="App">
            <div className="container">
                <header className="header">
                    <h1>
                        <i className="fas fa-brackets-curly"></i>
                        Syntax Analyzer
                    </h1>
                    <p>Validate your code</p>
                </header>

                <CodeEditor
                    ref={editorRef}
                    code={code}
                    onCodeChange={setCode}
                    errors={result && !result.success ? result.errors : []}
                    currentFile={currentFile}
                    onExportForAnalysis={handleExportForAnalysis}
                    onSaveCode={handleSaveCode}
                    onFileLoad={handleFileLoad}
                    onSaveResults={handleSaveResults}
                    analysisResults={result}
                    isExporting={exporting}
                />

                <ControlPanel
                    onCheck={handleCheckCodeAction}
                    onClear={handleClear}
                    onFileUpload={handleFileUpload}
                    loading={loading}
                    code={code}
                />

                <ResultPanel
                    result={result}
                    onErrorClick={handleErrorClick}
                    onDownloadResults={handleDownloadResults}
                />

                <footer className="info-panel">
                    <div className="supported-features">
                        <div className="features-grid">
                            <div className="feature-category">
                                <h5>📁 File Operations</h5>
                                <ul>
                                    <li>Upload code files (.txt, .js, .pas, etc.)</li>
                                    <li>Download analysis reports</li>
                                    <li>Export files for external analysis</li>
                                    <li>Automatic analysis after upload</li>
                                </ul>
                            </div>

                            <div className="feature-category">
                                <h5>📝 Pascal Structures</h5>
                                <ul>
                                    <li><code>begin</code> - <code>end</code> pairs</li>
                                    <li><code>case</code> - <code>end</code> statements</li>
                                    <li><code>repeat</code> - <code>until</code> loops</li>
                                    <li><code>record</code> - <code>end</code> types</li>
                                    <li>Structural syntax validation</li>
                                </ul>
                            </div>

                            <div className="feature-category">
                                <h5>🎯 Real-time Features</h5>
                                <ul>
                                    <li>Live error highlighting</li>
                                    <li>Click to navigate to errors</li>
                                    <li>Dynamic code examples</li>
                                    <li>Search and replace</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}

export default App;