import React from 'react';

const ElectronOrbit = ({
    size = 400,
    color = '#6366f1',
    orbits = 3,
    style = {},
    className = ''
}) => {
    const half = size / 2;
    const orbitConfigs = [
        { rx: half * 0.9, ry: half * 0.35, rotation: -30, duration: '8s', delay: '0s' },
        { rx: half * 0.85, ry: half * 0.3, rotation: 60, duration: '10s', delay: '-3s' },
        { rx: half * 0.75, ry: half * 0.25, rotation: 150, duration: '12s', delay: '-6s' },
    ].slice(0, orbits);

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
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                style={{ overflow: 'visible' }}
            >
                <defs>
                    {orbitConfigs.map((_, i) => (
                        <radialGradient key={`grad-${i}`} id={`electron-glow-${i}`}>
                            <stop offset="0%" stopColor={color} stopOpacity="1" />
                            <stop offset="100%" stopColor={color} stopOpacity="0" />
                        </radialGradient>
                    ))}
                </defs>

                {/* Nucleus glow */}
                <circle
                    cx={half}
                    cy={half}
                    r={6}
                    fill={color}
                    style={{
                        filter: `drop-shadow(0 0 10px ${color}) drop-shadow(0 0 20px ${color}50)`,
                    }}
                />

                {orbitConfigs.map((orbit, i) => {
                    const pathId = `orbit-path-${i}`;
                    return (
                        <g key={i} transform={`rotate(${orbit.rotation} ${half} ${half})`}>
                            {/* Orbit ring */}
                            <ellipse
                                cx={half}
                                cy={half}
                                rx={orbit.rx}
                                ry={orbit.ry}
                                fill="none"
                                stroke={color}
                                strokeWidth="0.5"
                                strokeOpacity="0.15"
                                strokeDasharray="4 6"
                            />

                            {/* Hidden path for motion */}
                            <ellipse
                                id={pathId}
                                cx={half}
                                cy={half}
                                rx={orbit.rx}
                                ry={orbit.ry}
                                fill="none"
                                stroke="none"
                            />

                            {/* Electron particle */}
                            <circle r="4" fill={color} style={{
                                filter: `drop-shadow(0 0 8px ${color})`,
                            }}>
                                <animateMotion
                                    dur={orbit.duration}
                                    repeatCount="indefinite"
                                    begin={orbit.delay}
                                >
                                    <mpath href={`#${pathId}`} />
                                </animateMotion>
                            </circle>

                            {/* Trailing glow particle (slightly behind) */}
                            <circle r="2" fill={color} opacity="0.4" style={{
                                filter: `drop-shadow(0 0 4px ${color})`,
                            }}>
                                <animateMotion
                                    dur={orbit.duration}
                                    repeatCount="indefinite"
                                    begin={`calc(${orbit.delay} + 0.3s)`}
                                    keyPoints="0.02;1.02"
                                    keyTimes="0;1"
                                >
                                    <mpath href={`#${pathId}`} />
                                </animateMotion>
                            </circle>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};

export default ElectronOrbit;
