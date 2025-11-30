import React, { useState, useEffect, useRef } from 'react';
import CodeEditor from './components/CodeEditor';
import ControlPanel from './components/ControlPanel';
import ResultPanel from './components/ResultPanel';
import { bracketAPI } from './services/api';
import './styles/index.css';

function App() {
    const [code, setCode] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [backendStatus, setBackendStatus] = useState('checking');
    const [analysisType, setAnalysisType] = useState('brackets');
    const editorRef = useRef();

    // Функция для очистки кода от лишних символов
    const cleanCode = (code) => {
        return code
            .replace(/\r\n/g, '\n') // Заменяем Windows \r\n на Unix \n
            .replace(/\r/g, '\n')   // Заменяем оставшиеся \r на \n
            .replace(/\n+/g, '\n')  // Убираем множественные переносы
            .trim();                // Убираем пробелы в начале и конце
    };

    useEffect(() => {
        const checkBackend = async () => {
            try {
                await bracketAPI.healthCheck();
                setBackendStatus('connected');
            } catch (error) {
                setBackendStatus('disconnected');
                console.error('Backend connection failed:', error);
            }
        };

        checkBackend();
    }, []);

    useEffect(() => {
        if (result) {
            setResult(null);
        }
    }, [code, analysisType]);

    const handleCheckBrackets = async () => {
        setLoading(true);
        try {
            const data = await bracketAPI.checkCode(code);
            setResult(data);

            console.log('Brackets Analysis Result:', data);
            if (data.errors && data.errors.length > 0) {
                console.log('Normalized errors:', data.errors);
            }

            if (data && !data.success && data.errors.length > 0) {
                setTimeout(() => {
                    const resultPanel = document.querySelector('.result-panel');
                    if (resultPanel) {
                        resultPanel.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                }, 300);
            }
        } catch (error) {
            console.error('Analysis failed:', error);
            setResult({
                success: false,
                analysisType: 'brackets',
                errors: [{
                    line: 1,
                    position: 1,
                    message: error.message,
                    type: 'connection'
                }]
            });
        }
        setLoading(false);
    };

    const handleAnalyzePascal = async () => {
        setLoading(true);
        try {
            const data = await bracketAPI.analyzePascal(code);
            setResult(data);

            console.log('Pascal Analysis Result:', data);
            if (data.errors && data.errors.length > 0) {
                console.log('Normalized errors:', data.errors);
            }

            if (data && !data.success && data.errors.length > 0) {
                setTimeout(() => {
                    const resultPanel = document.querySelector('.result-panel');
                    if (resultPanel) {
                        resultPanel.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                }, 300);
            }
        } catch (error) {
            console.error('Analysis failed:', error);
            setResult({
                success: false,
                analysisType: 'pascal',
                errors: [{
                    line: 1,
                    position: 1,
                    message: error.message,
                    type: 'connection'
                }]
            });
        }
        setLoading(false);
    };

    const handleFileUpload = async (file) => {
        setLoading(true);
        try {
            const response = await bracketAPI.uploadFile(file, analysisType);
            if (response.success) {
                const cleanedCode = cleanCode(response.content);
                setCode(cleanedCode);
                // Автоматически запускаем анализ после загрузки
                setTimeout(() => {
                    if (analysisType === 'brackets') {
                        handleCheckBrackets();
                    } else {
                        handleAnalyzePascal();
                    }
                }, 500);
            }
        } catch (error) {
            console.error('File upload failed:', error);
            setResult({
                success: false,
                analysisType: analysisType,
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

    const handleDownloadResults = async (resultData) => {
        try {
            await bracketAPI.downloadResults(code, analysisType, resultData);
        } catch (error) {
            console.error('Download failed:', error);
            alert('Error downloading results: ' + error.message);
        }
    };

    const handleClear = () => {
        setCode('');
        setResult(null);
    };

    const handleErrorClick = (error) => {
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
    };

    const getCurrentAnalysisName = () => {
        return analysisType === 'brackets' ? 'Brackets' : 'Pascal Structures';
    };

    return (
        <div className="App">
            <div className="container">
                <header className="header">
                    <h1>
                        <i className="fas fa-brackets-curly"></i>
                        Syntax Analyzer
                    </h1>
                    <p>Validate {getCurrentAnalysisName().toLowerCase()} in your code</p>
                    <div className={`backend-status ${backendStatus}`}>
                        <i className={`fas fa-${backendStatus === 'connected' ? 'check-circle' : 'exclamation-triangle'}`}></i>
                        {backendStatus === 'connected' ? 'Backend Connected' :
                            backendStatus === 'disconnected' ? 'Backend Disconnected' : 'Checking Connection...'}
                    </div>
                </header>

                <CodeEditor
                    ref={editorRef}
                    code={code}
                    onCodeChange={setCode}
                    errors={result && !result.success ? result.errors : []}
                    analysisType={analysisType}
                />

                <ControlPanel
                    onCheckBrackets={analysisType === 'brackets' ? handleCheckBrackets : handleAnalyzePascal}
                    onClear={handleClear}
                    onFileUpload={handleFileUpload}
                    loading={loading}
                    code={code}
                    analysisType={analysisType}
                    onAnalysisTypeChange={setAnalysisType}
                />

                <ResultPanel
                    result={result}
                    onErrorClick={handleErrorClick}
                    onDownloadResults={handleDownloadResults}
                    analysisType={analysisType}
                />

                <footer className="info-panel">
                    <div className="supported-features">
                        <h4>
                            <i className="fas fa-star"></i>
                            Currently Analyzing: {getCurrentAnalysisName()}
                        </h4>
                        <div className="features-grid">
                            <div className="feature-category">
                                <h5>📁 File Operations</h5>
                                <ul>
                                    <li>Upload code files (.txt, .js, .pas, etc.)</li>
                                    <li>Download analysis reports</li>
                                    <li>Automatic analysis after upload</li>
                                </ul>
                            </div>

                            {analysisType === 'brackets' ? (
                                <div className="feature-category">
                                    <h5>🔍 Bracket Analysis</h5>
                                    <ul>
                                        <li>Round brackets: <code>( )</code></li>
                                        <li>Square brackets: <code>[ ]</code></li>
                                        <li>Curly brackets: <code>{`{ }`}</code></li>
                                        <li>Special comments: <code>(* *)</code></li>
                                        <li>Nested bracket validation</li>
                                    </ul>
                                </div>
                            ) : (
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
                            )}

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