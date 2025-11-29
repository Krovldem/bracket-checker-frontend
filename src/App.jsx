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
    const editorRef = useRef();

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

    const handleCheckBrackets = async () => {
        setLoading(true);
        try {
            const data = await bracketAPI.checkCode(code);
            setResult(data);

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
            setResult({
                success: false,
                errors: [{ line: 1, position: 1, message: error.message }]
            });
        }
        setLoading(false);
    };

    const handleClear = () => {
        setCode('');
        setResult(null);
    };

    const handleCodeChange = (newCode) => {
        setCode(newCode);
        if (result) {
            setResult(null);
        }
    };

    const handleErrorClick = (line, position, message) => {
        console.log(`Navigating to error: line ${line}, position ${position} - ${message}`);

        if (editorRef.current) {
            editorRef.current.scrollToError(line, position);
            const editorContainer = editorRef.current.getEditorElement();
            if (editorContainer) {
                editorContainer.style.animation = 'highlightEditor 2s ease';
                setTimeout(() => {
                    editorContainer.style.animation = '';
                }, 2000);
            }
        }
    };

    return (
        <div className="App">
            <div className="container">
                <header className="header">
                    <h1>
                        <i className="fas fa-brackets-curly"></i>
                        Bracket Syntax Checker
                    </h1>
                    <p>Validate bracket syntax in your code with real-time feedback</p>
                    <div className={`backend-status ${backendStatus}`}>
                        {backendStatus === 'connected' ? 'Connected' :
                            backendStatus === 'disconnected' ? 'Disconnected' : 'Checking...'}
                    </div>
                </header>

                <CodeEditor
                    ref={editorRef}
                    code={code}
                    onCodeChange={handleCodeChange}
                    errors={result && !result.success ? result.errors : []}
                />

                <ControlPanel
                    onCheck={handleCheckBrackets}
                    onClear={handleClear}
                    loading={loading}
                    code={code}
                />

                <ResultPanel
                    result={result}
                    onErrorClick={handleErrorClick}
                />

                <footer className="info-panel">
                    <div className="supported-features">
                        <h4>
                            <i className="fas fa-star"></i>
                            Supported Syntax:
                        </h4>
                        <ul>
                            <li>Round brackets: <code>( )</code></li>
                            <li>Square brackets: <code>[ ]</code></li>
                            <li>Curly brackets: <code>{`{ }`}</code></li>
                            <li>Special comments: <code>(* *)</code></li>
                            <li>Real-time error highlighting</li>
                            <li>Multi-language support</li>
                        </ul>
                    </div>
                </footer>
            </div>
        </div>
    );
}

export default App;