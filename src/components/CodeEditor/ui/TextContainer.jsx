import React, { forwardRef, useEffect } from 'react';

const TextContainer = forwardRef(({
                                      children,
                                      errorHighlighterRef,
                                      cursorManager,
                                      onTextClick
                                  }, ref) => {

    const cursorIndicatorRef = React.useRef(null);

    useEffect(() => {
        if (cursorManager && cursorIndicatorRef.current) {
            cursorManager.setCursorIndicatorRef(cursorIndicatorRef.current);
        }
    }, [cursorManager]);

    return (
        <div
            className="text-container"
            ref={ref}
            onClick={onTextClick}
            style={{
                cursor: 'text',
                pointerEvents: 'none' // Клики проходят через контейнер
            }}
        >
            {children}

            <div
                ref={cursorIndicatorRef}
                className="cursor-indicator"
                style={{
                    position: 'absolute',
                    left: '0px',
                    top: '0px',
                    width: '2px',
                    height: '1.6em',
                    backgroundColor: '#ffffff',
                    zIndex: 15,
                    pointerEvents: 'none',
                    display: 'none',
                    transition: 'left 0.05s ease, top 0.05s ease'
                }}
            />
        </div>
    );
});

export default TextContainer;