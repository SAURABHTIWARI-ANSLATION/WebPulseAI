import React from 'react';

const GradientGlow = ({
    color = '#6366f1',
    width = '600px',
    height = '600px',
    top = '50%',
    left = '50%',
    opacity = 0.4,
    blur = '120px',
    animation = 'animate-blob'
}) => {
    return (
        <div
            className={animation}
            style={{
                position: 'absolute',
                top,
                left,
                width,
                height,
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(circle at center, ${color} 0%, transparent 70%)`,
                filter: `blur(${blur})`,
                opacity,
                zIndex: 0,
                pointerEvents: 'none',
                borderRadius: '50%'
            }}
        />
    );
};

export default GradientGlow;
