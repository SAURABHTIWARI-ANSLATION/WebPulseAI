import React from 'react';

const RadarEffect = ({
    size = 500,
    color = '#6366f1',
    duration = '4s',
    style = {},
    className = ''
}) => {
    const half = size / 2;

    return (
        <div
            className={className}
            style={{
                position: 'absolute',
                width: size,
                height: size,
                pointerEvents: 'none',
                ...style
            }}
        >
            {/* Concentric rings */}
            {[1, 0.75, 0.5, 0.25].map((scale, i) => (
                <div
                    key={i}
                    style={{
                        position: 'absolute',
                        top: half - (half * scale),
                        left: half - (half * scale),
                        width: size * scale,
                        height: size * scale,
                        borderRadius: '50%',
                        border: `1px solid rgba(${hexToRgb(color)}, ${0.08 + i * 0.03})`,
                    }}
                />
            ))}

            {/* Sweeping conic gradient arm */}
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    background: `conic-gradient(from 0deg, transparent 0deg, rgba(${hexToRgb(color)}, 0.25) 40deg, transparent 80deg)`,
                    animation: `radar-sweep ${duration} linear infinite`,
                    maskImage: 'radial-gradient(circle, black 30%, transparent 70%)',
                    WebkitMaskImage: 'radial-gradient(circle, black 30%, transparent 70%)',
                }}
            />

            {/* Center pulse dot */}
            <div
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: color,
                    boxShadow: `0 0 20px ${color}, 0 0 40px ${color}60`,
                    animation: 'radar-pulse 2s ease-in-out infinite',
                }}
            />

            {/* Blip dots on rings */}
            {[
                { angle: 45, ring: 0.75, delay: '0s' },
                { angle: 160, ring: 0.5, delay: '1.2s' },
                { angle: 280, ring: 0.85, delay: '2.5s' },
                { angle: 200, ring: 0.35, delay: '0.8s' },
            ].map((blip, i) => {
                const rad = (blip.angle * Math.PI) / 180;
                const r = half * blip.ring;
                const x = half + Math.cos(rad) * r;
                const y = half + Math.sin(rad) * r;
                return (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            top: y - 3,
                            left: x - 3,
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: color,
                            opacity: 0.7,
                            boxShadow: `0 0 8px ${color}`,
                            animation: `radar-blip 3s ease-in-out infinite`,
                            animationDelay: blip.delay,
                        }}
                    />
                );
            })}
        </div>
    );
};

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
        ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
        : '99, 102, 241';
}

export default RadarEffect;
