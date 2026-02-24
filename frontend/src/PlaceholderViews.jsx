import React, { useState } from 'react';
import Mermaid from './Mermaid';

// Common Card Component for Placeholders
const FeatureCard = ({ title, description, placeholder, buttonText, onAction, loading, result }) => {
    const [inputValue, setInputValue] = useState("");

    const handleClick = () => {
        if (onAction) onAction(inputValue);
    };

    return (
        <div className="dashboard-feature-container">
            <header className="feature-header">
                <h2>{title}</h2>
                <p>{description}</p>
            </header>

            <div className="feature-card">
                <div className="input-group">
                    <textarea
                        className="modern-textarea"
                        placeholder={placeholder}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                    />
                </div>
                <div className="action-row">
                    <button
                        className="btn-primary-action"
                        onClick={handleClick}
                        disabled={loading}
                    >
                        {loading ? 'Generating...' : buttonText}
                    </button>
                </div>

                {/* Result Area */}
                <div className="result-placeholder">
                    {result ? (
                        <div className="result-content fade-in">
                            {result}
                        </div>
                    ) : (
                        <span>Output will appear here...</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export const AiChatView = () => {
    const [messages, setMessages] = useState([
        { role: 'ai', text: 'Hello! I am your AI assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState("");
    const [image, setImage] = useState(null); // New State
    const [isTyping, setIsTyping] = useState(false);
    const fileInputRef = React.useRef(null); // Ref

    // Handle File Select
    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSend = async () => {
        if (!input.trim() && !image) return;

        const userMsg = { role: 'user', text: input, image: image }; // Include Image
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        const currentImage = image; // Capture for API
        setImage(null); // Clear after send
        setIsTyping(true);

        try {
            const response = await fetch('http://localhost:5000/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: input, image: currentImage, mode: 'AI_CHAT' })
            });
            const data = await response.json();
            const aiMsg = { role: 'ai', text: data.result || "I didn't quite get that." };
            setMessages(prev => [...prev, aiMsg]);
        } catch (err) {
            setMessages(prev => [...prev, { role: 'ai', text: "Error connecting to AI server." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="chat-container-modern fade-in">
            <div className="chat-header-modern">
                <h2>AI Chat</h2>
            </div>

            <div className="chat-message-area">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`message-row ${msg.role}`}>
                        <div className={`message-bubble ${msg.role}`}>
                            {msg.image && (
                                <img src={msg.image} alt="Upload" className="chat-image-preview" />
                            )}
                            {msg.text && <div className="message-text">{msg.text}</div>}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="message-row ai">
                        <div className="message-bubble ai typing-indicator">...</div>
                    </div>
                )}
            </div>

            <div className="chat-input-bar">
                {/* Hidden File Input */}
                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                />

                {/* Plus Button */}
                <button className="btn-upload" onClick={() => fileInputRef.current.click()}>
                    +
                </button>

                {/* Preview Thumbnail */}
                {image && (
                    <div className="input-preview">
                        <img src={image} alt="Preview" />
                        <button className="btn-remove-preview" onClick={() => setImage(null)}>×</button>
                    </div>
                )}

                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your message here..."
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                />
                <button className="btn-chat-send" onClick={handleSend}>
                    <span className="send-icon">➤</span>
                </button>
            </div>
        </div>
    );
};

export const TextToFlowchartView = () => (
    <FeatureCard
        title="Text to Flowchart"
        description="Describe a process in plain English and get a visual flowchart."
        placeholder="e.g. A user logs in. If password is correct, go to dashboard. Else, show error."
        buttonText="Generate Flowchart"
    />
);

export const TextToGraphView = () => {
    const [inputValue, setInputValue] = useState("");
    const [graph, setGraph] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleGenerate = async () => {
        if (!inputValue.trim()) return;

        setLoading(true);
        setError(null);
        setGraph(null);

        try {
            const response = await fetch('http://localhost:5000/generate-graph', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: inputValue })
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Failed to generate graph');

            setGraph(data.graph);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setInputValue("");
        setGraph(null);
        setError(null);
    };

    return (
        <div className="split-workspace fade-in">
            {/* Left Input Panel */}
            <div className="input-panel">
                <header className="panel-header">
                    <h2>Text → Graph</h2>
                    <p>Convert concepts into knowledge maps</p>
                </header>

                <div className="input-wrapper">
                    <textarea
                        className="canvas-textarea"
                        placeholder="Describe your concept here... (e.g. 'Photosynthesis involves Sunlight, Water, and CO2...')"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                    />
                </div>

                <div className="panel-actions">
                    <button
                        className="btn-primary-action"
                        onClick={handleGenerate}
                        disabled={loading}
                    >
                        {loading ? 'Generating...' : 'Generate Graph'}
                    </button>
                    <button
                        className="btn-secondary-action"
                        onClick={handleClear}
                        disabled={loading}
                    >
                        Clear
                    </button>
                </div>
            </div>

            {/* Right Graph Canvas */}
            <div className="graph-panel">
                {error && (
                    <div className="error-overlay">
                        <span>{error}</span>
                    </div>
                )}

                {graph ? (
                    <div className="graph-canvas-content fade-in">
                        <Mermaid chart={graph} theme="base" />
                    </div>
                ) : (
                    <div className="canvas-placeholder">
                        <div className="placeholder-icon">🎨</div>
                        <h3>Graph Canvas</h3>
                        <p>Your visualization will appear here</p>
                    </div>
                )}
            </div>
        </div>
    );
};
