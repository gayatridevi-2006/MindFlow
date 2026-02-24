import React, { useState } from 'react';
import Code2Logic from './Code2Logic'; // The existing app
import { AiChatView, TextToFlowchartView, TextToGraphView } from './PlaceholderViews';

const Dashboard = () => {
    // Default to 'dashboard' view
    const [activeTab, setActiveTab] = useState('dashboard');

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <div className="dashboard-home fade-in">
                        <header className="dashboard-header">
                            <h1>Dashboard</h1>
                            <p>Select a tool to get started</p>
                        </header>

                        <div className="dashboard-grid">
                            <div className="feature-card-item" onClick={() => setActiveTab('ai-chat')}>
                                <div className="card-icon">💬</div>
                                <h3>AI Chat</h3>
                                <p>Chat with our advanced AI assistant</p>
                            </div>

                            <div className="feature-card-item" onClick={() => setActiveTab('text-flow')}>
                                <div className="card-icon">🔄</div>
                                <h3>Text → Flowchart</h3>
                                <p>Convert text descriptions to flowcharts</p>
                            </div>

                            <div className="feature-card-item" onClick={() => setActiveTab('text-graph')}>
                                <div className="card-icon">🕸️</div>
                                <h3>Text → Graph</h3>
                                <p>Visualize relationships as graphs</p>
                            </div>

                            <div className="feature-card-item" onClick={() => setActiveTab('code-algo')}>
                                <div className="card-icon">📝</div>
                                <h3>Code → Algorithm</h3>
                                <p>Generate algorithms from code</p>
                            </div>
                        </div>
                    </div>
                );
            case 'ai-chat': return <AiChatView />;
            case 'text-flow': return <TextToFlowchartView />;
            case 'text-graph': return <TextToGraphView />;
            case 'code-algo': return <Code2Logic />;
            default: return <Code2Logic />;
        }
    };

    return (
        <div className="dashboard-layout">
            {/* LEFT SIDEBAR */}
            <aside className="main-sidebar light-sidebar">
                <div className="sidebar-brand">
                    <span className="brand-icon">⚡</span>
                    <h1>MindFlow</h1>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <span className="icon">🏠</span> Dashboard
                    </button>

                    <div className="nav-divider"></div>

                    <button
                        className={`nav-item ${activeTab === 'ai-chat' ? 'active' : ''}`}
                        onClick={() => setActiveTab('ai-chat')}
                    >
                        <span className="icon">💬</span> AI Chat
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'text-flow' ? 'active' : ''}`}
                        onClick={() => setActiveTab('text-flow')}
                    >
                        <span className="icon">🔄</span> Text → Flowchart
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'text-graph' ? 'active' : ''}`}
                        onClick={() => setActiveTab('text-graph')}
                    >
                        <span className="icon">🕸️</span> Text → Graph
                    </button>

                    <button
                        className={`nav-item ${activeTab === 'code-algo' ? 'active' : ''}`}
                        onClick={() => setActiveTab('code-algo')}
                    >
                        <span className="icon">📝</span> Code → Algorithm
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-profile">
                        <div className="avatar">U</div>
                        <div className="user-info">
                            <span className="name">User</span>
                            <span className="status">Pro Plan</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="dashboard-content">
                {renderContent()}
            </main>
        </div>
    );
};

export default Dashboard;
