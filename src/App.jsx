import React, {useState, useEffect, useRef} from 'react';
import CodeEditor from './components/CodeEditor/core/index.js';
import ControlPanel from './components/ControlPanel';
import ResultPanel from './components/ResultPanel';
import {bracketAPI} from './services/api';
import './styles/index.css';

// import ErrorList from "./components/ResultPanel/ErrorList.jsx";

function App() {
    const [code, setCode] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const editorRef = useRef();

    useEffect(() => {
        if (result) {
            setResult(null);
        }
    }, [code]);

    const handleFileUpload = async (file) => {
        setLoading(true);
        try {
            const response = await bracketAPI.uploadFile(file);
            if (response.success) {
                let code = response.content;
                const cleanedCode = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n+/g, '\n').trim();
                setCode(cleanedCode);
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

    const handleCheckCodeAction = () => {
        const fetchCheck = async () => {
            const res = await fetch('http://localhost:18080/check', {
                method: 'POST',
                headers: {'Content-Type': 'text/plain',},
                body: code
            });
            if (!res.ok) {
                throw new Error(res.statusText);
            }
            return await res.json();
        }
        fetchCheck()
            .then(resp => {
                const errors = Array.from(resp);
                const mappedErrors = errors.map(e => {
                    return {
                        line: e.line,
                        position: e.col,
                        message: e.description,
                        type: 'file'
                    }
                })
                setResult({
                    success: errors.length === 0,
                    errors: mappedErrors
                })
            })
            .catch();
    }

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