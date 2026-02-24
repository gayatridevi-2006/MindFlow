import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

const Mermaid = ({ chart, theme = 'base' }) => {
    const containerRef = useRef(null);

    useEffect(() => {
        // Initialize with specific theme
        mermaid.initialize({
            startOnLoad: false,
            theme: theme,
            securityLevel: 'loose',
            fontFamily: 'Outfit',
        });

        const renderChart = async () => {
            if (!chart || !containerRef.current) return;

            try {
                containerRef.current.innerHTML = ''; // Clear previous
                const id = `mermaid-${Math.floor(Math.random() * 10000)}`;

                // --- CLEANUP LOGIC ---
                let cleanChart = chart || "";

                // 1. Remove Markdown Fences
                cleanChart = cleanChart
                    .replace(/```mermaid/g, '')
                    .replace(/```graph/g, '')
                    .replace(/```/g, '');

                // 2. Remove "markdown" text if present at start
                cleanChart = cleanChart.replace(/^\s*markdown\s*/i, '');

                // 3. Trim whitespace
                cleanChart = cleanChart.trim();

                // 4. Auto-detect directive (don't force if already present)
                const hasDirective = /^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|gitGraph|journey|mindmap|timeline)/i.test(cleanChart);

                if (!hasDirective) {
                    cleanChart = 'flowchart TD\n' + cleanChart;
                }

                console.log("Rendering Mermaid Chart (" + theme + "):\n", cleanChart);

                const { svg } = await mermaid.render(id, cleanChart);
                containerRef.current.innerHTML = svg;
            } catch (err) {
                console.error("Mermaid Render Error:", err);
                containerRef.current.innerHTML = `<div style="color: #ef4444; font-family: monospace; white-space: pre-wrap; background: rgba(0,0,0,0.05); padding: 1rem; border-radius: 0.5rem; font-size: 0.8rem; border: 1px solid #fca5a5;">
Mermaid Render Error.
${err.message}
<hr style="border-color: #fca5a5; margin: 5px 0;"/>
Raw Output:
${chart}
        </div>`;
            }
        };

        renderChart();
    }, [chart, theme]);

    return (
        <div className="mermaid-container" style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
            <div ref={containerRef} style={{ width: '100%' }} />
        </div>
    );
};

export default Mermaid;
