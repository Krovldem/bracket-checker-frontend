import React, { forwardRef, useEffect } from 'react';

const LineNumbers = forwardRef(({ lines, cursorPosition }, ref) => {
    const containerRef = React.useRef(null);

    // Объединяем внешний и внутренний ref
    const setRefs = (element) => {
        containerRef.current = element;
        if (typeof ref === 'function') {
            ref(element);
        } else if (ref) {
            ref.current = element;
        }
    };

    // Гарантируем, что высота контейнера соответствует количеству строк
    useEffect(() => {
        if (containerRef.current && lines.length > 0) {
            const lineHeight = 1.6; // em
            const fontSize = 14; // px
            const totalHeight = lines.length * lineHeight * fontSize;
            containerRef.current.style.minHeight = `${totalHeight}px`;
        }
    }, [lines.length]);

    return (
        <div
            className="line-numbers"
            ref={setRefs}
            style={{
                overflowY: 'auto',
                overflowX: 'hidden',
                pointerEvents: 'auto',
                userSelect: 'none'
            }}
        >
            {lines.map((_, index) => (
                <div
                    key={index}
                    className={`line-number ${index + 1 === cursorPosition?.line ? 'current-line' : ''}`}
                    style={{
                        height: '1.6em',
                        lineHeight: '1.6em',
                        minHeight: '1.6em',
                        boxSizing: 'border-box'
                    }}
                >
                    {index + 1}
                </div>
            ))}
        </div>
    );
});

export default LineNumbers;