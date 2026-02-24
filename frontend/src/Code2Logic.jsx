import React, { useState, useEffect } from 'react';
import Mermaid from './Mermaid';

function Code2Logic() {
    const [code, setCode] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Navigation & History State
    const [view, setView] = useState('input');
    const [activeTab, setActiveTab] = useState('algorithm');
    const [history, setHistory] = useState([]);

    // Load history on mount
    useEffect(() => {
        const saved = localStorage.getItem('code2logic_history');
        if (saved) {
            try {
                setHistory(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to load history", e);
            }
        }
    }, []);

    // Save history whenever it changes
    useEffect(() => {
        localStorage.setItem('code2logic_history', JSON.stringify(history));
    }, [history]);

    const handleGenerate = async () => {
        if (!code.trim()) {
            setError('Please enter some code first.');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const response = await fetch('http://localhost:5000/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code, mode: 'CODE_TO_ALGORITHM' }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to analyze code');
            }

            const parsed = parseSections(data.result);
            const newResult = {
                id: Date.now(),
                timestamp: new Date().toLocaleString(),
                code: code,
                result: parsed,
                preview: code.split('\n')[0].substring(0, 30) || 'Untitled Code'
            };

            setResult(parsed);
            setHistory(prev => [newResult, ...prev]);
            setView('result');

            // SMART TAB SWITCHING
            if (parsed.algorithm && (parsed.algorithm.includes("N/A") || parsed.algorithm.trim() === "N/A")) {
                setActiveTab('explanation');
            } else {
                setActiveTab('algorithm');
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteHistoryItem = (e, id) => {
        e.stopPropagation();
        const newHistory = history.filter(item => item.id !== id);
        setHistory(newHistory);
        localStorage.setItem('code2logic_history', JSON.stringify(newHistory));

        if (result && result.id === id) {
            handleNewChat();
        }
    };

    const loadHistoryItem = (item) => {
        setCode(item.code);
        setResult(item.result);
        setView('result');

        if (item.result.algorithm && (item.result.algorithm.includes("N/A") || item.result.algorithm.trim() === "N/A")) {
            setActiveTab('explanation');
        } else {
            setActiveTab('algorithm');
        }

        setError('');
    };

    const handleNewChat = () => {
        setCode('');
        setResult(null);
        setView('input');
        setError('');
        setActiveTab('algorithm');
    };

    const clearHistory = (e) => {
        e.stopPropagation();
        if (window.confirm("Clear all history?")) {
            setHistory([]);
            localStorage.removeItem('code2logic_history');
        }
    };

    const parseSections = (text) => {
        let algo = "No algorithm.";
        let flow = null;
        let pseudo = "No pseudo code.";
        let expl = "No explanation.";

        const normalizedText = text
            .replace(/\n\s*---ALGORITHM---\s*\n/g, '\n---ALGORITHM---\n')
            .replace(/\n\s*---FLOWCHART---\s*\n/g, '\n---FLOWCHART---\n')
            .replace(/\n\s*---PSEUDOCODE---\s*\n/g, '\n---PSEUDOCODE---\n')
            .replace(/\n\s*---EXPLANATION---\s*\n/g, '\n---EXPLANATION---\n');

        const p1 = normalizedText.split('---ALGORITHM---');
        if (p1.length > 1) {
            const remaining1 = p1[1];
            const p2 = remaining1.split('---FLOWCHART---');
            algo = p2[0].trim();

            if (p2.length > 1) {
                const remaining2 = p2[1];
                const p3 = remaining2.split('---PSEUDOCODE---');
                let flowRaw = p3[0].trim();
                flowRaw = flowRaw.replace(/```mermaid/g, '').replace(/```/g, '');
                flowRaw = flowRaw.split('---')[0];
                flow = flowRaw.trim();

                if (flow === "N/A") flow = null;

                if (p3.length > 1) {
                    const remaining3 = p3[1];
                    const p4 = remaining3.split('---EXPLANATION---');
                    pseudo = p4[0].trim();

                    if (p4.length > 1) {
                        expl = p4[1].trim();
                    }
                }
            }
        } else {
            expl = text;
            algo = "N/A";
        }

        return { algorithm: algo, flowchart: flow, pseudocode: pseudo, explanation: expl };
    };

    const handleBack = () => {
        setView('input');
    };

    return (
        <div className="app-layout">
            <div className="sidebar">
                <div className="sidebar-header">
                    <h2>History</h2>
                    <button onClick={handleNewChat} className="btn-new-chat">+ New Chat</button>
                </div>
                <div className="history-list">
                    {history.length === 0 && <div style={{ color: '#94a3b8', textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>No history yet.</div>}
                    {history.map(item => (
                        <div key={item.id} className="history-item" onClick={() => loadHistoryItem(item)}>
                            <div className="history-info">
                                <div className="history-title">{item.preview}...</div>
                                <div className="history-date">{item.timestamp}</div>
                            </div>
                            <button
                                className="btn-delete-item"
                                onClick={(e) => deleteHistoryItem(e, item.id)}
                                title="Delete this chat"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
                {history.length > 0 && (
                    <button onClick={clearHistory} className="btn-clear-history">Clear History</button>
                )}
            </div>

            {/* MAIN CONTENT */}
            <div className="main-content">
                <div className="container" style={{ maxWidth: '900px' }}>
                    <header>
                        <h1>MindFlow AI</h1>
                        <div className="subtitle">Universal AI Agent & Logic Analyzer</div>
                    </header>

                    {/* INPUT VIEW */}
                    {view === 'input' && (
                        <div className="card fade-in">
                            <h2>Ask AI or Analyze Code</h2>
                            <div style={{ marginBottom: '1rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                                Supported: Code Analysis, Debugging, General Q&A. <br />
                                <span style={{ color: '#4ade80' }}>Paste code or just ask a question.</span>
                            </div>
                            <textarea
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="// Example: Paste C++ code here... OR Ask: 'What is Recursion?'"
                                spellCheck="false"
                            />
                            <button
                                className="btn-generate"
                                onClick={handleGenerate}
                                disabled={loading}
                            >
                                {loading ? 'Thinking...' : 'Submit to AI Agent'}
                            </button>

                            {error && <div className="error-msg">{error}</div>}
                        </div>
                    )}

                    {/* RESULT VIEW */}
                    {view === 'result' && result && (
                        <div className="card fade-in">
                            <div className="result-header">
                                <h2 style={{ margin: 0, border: 'none' }}>AI Response</h2>
                                <button onClick={handleBack} className="btn-back">← Back</button>
                            </div>

                            {/* TABS */}
                            <div className="tabs">
                                {result.algorithm !== 'N/A' && (
                                    <>
                                        <button onClick={() => setActiveTab('algorithm')} className={`tab-btn ${activeTab === 'algorithm' ? 'active' : ''}`}>Algorithm</button>
                                        <button onClick={() => setActiveTab('flowchart')} className={`tab-btn ${activeTab === 'flowchart' ? 'active' : ''}`}>Flowchart</button>
                                        <button onClick={() => setActiveTab('pseudocode')} className={`tab-btn ${activeTab === 'pseudocode' ? 'active' : ''}`}>Pseudo Code</button>
                                    </>
                                )}
                                <button onClick={() => setActiveTab('explanation')} className={`tab-btn ${activeTab === 'explanation' ? 'active' : ''}`}>
                                    {result.algorithm === 'N/A' ? 'Answer' : 'Explanation'}
                                </button>
                            </div>

                            {/* CONTENT AREA */}
                            <div className="result-content-area">
                                {/* ALGORITHM - Force List View */}
                                {activeTab === 'algorithm' && result.algorithm !== 'N/A' && (
                                    <div className="result-section fade-in">
                                        <h3>Step-by-Step Algorithm</h3>
                                        {(() => {
                                            // Smart Formatter
                                            // 1. Try to find numbered steps 1. X, 2. Y
                                            const regex = /(\d+\.)\s*([^\d]+)(?=\d+\.|$)/g;
                                            // Simple text split by newline usually works if backend is good
                                            // But if backend sends paragraph, we rely on numbers.

                                            let steps = [];
                                            // First check if we have newlines
                                            const lines = result.algorithm.split('\n').map(l => l.trim()).filter(l => l);
                                            const hasNewlines = lines.length > 1;

                                            if (hasNewlines) {
                                                // Use lines
                                                steps = lines.filter(l => /^\d+\./.test(l));
                                            }

                                            // If no newline structure found, try regex match for embedded numbering
                                            if (steps.length <= 1) {
                                                const matches = result.algorithm.match(/(\d+\.\s.*?(?=\s\d+\.|$))/g);
                                                if (matches) steps = matches;
                                            }

                                            if (steps && steps.length > 0) {
                                                return (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                                        {steps.map((step, i) => (
                                                            <div key={i} style={{
                                                                background: 'rgba(255,255,255,0.05)',
                                                                padding: '1rem',
                                                                borderRadius: '0.5rem',
                                                                borderLeft: '4px solid #a855f7',
                                                                display: 'flex'
                                                            }}>
                                                                <span style={{ fontWeight: 'bold', marginRight: '0.5rem', color: '#a855f7' }}>
                                                                    {step.match(/^\d+\./) ? step.match(/^\d+\./)[0] : `${i + 1}.`}
                                                                </span>
                                                                <span>{step.replace(/^\d+\.\s*/, '')}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                );
                                            } else {
                                                // Fallback
                                                return <div className="result-content">{result.algorithm}</div>;
                                            }
                                        })()}
                                    </div>
                                )}

                                {activeTab === 'flowchart' && result.flowchart && (
                                    <div className="result-section fade-in">
                                        <h3>Visual Flowchart</h3>
                                        <Mermaid chart={result.flowchart} theme="dark" />
                                    </div>
                                )}

                                {activeTab === 'pseudocode' && result.pseudocode !== 'N/A' && (
                                    <div className="result-section fade-in">
                                        <h3>Pseudo Code</h3>
                                        <pre className="code-block">
                                            <code>{result.pseudocode}</code>
                                        </pre>
                                    </div>
                                )}

                                {activeTab === 'explanation' && (
                                    <div className="result-section fade-in">
                                        <h3>{result.algorithm === 'N/A' ? 'AI Answer' : 'Logic Explanation'}</h3>
                                        <div className="result-content">{result.explanation}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Code2Logic;
