import { useRef } from 'react';
import './landing.css';

const FeatureCard = ({ icon: Icon, title, description, color, delay = 0 }) => {
    const ref = useRef(null);

    const move = e => {
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        ref.current.style.setProperty('--gx', `${e.clientX - r.left}px`);
        ref.current.style.setProperty('--gy', `${e.clientY - r.top}px`);
    };

    return (
        <div ref={ref} className="lp-fcard lp-reveal" onMouseMove={move}
            style={{ transitionDelay: `${delay}s` }}>
            {/* Corner glow */}
            <div className="lp-fcard__glow" style={{
                width: 200, height: 200, top: -40, right: -40,
                background: color,
            }} />

            <div className="lp-fcard__icon" style={{ background: `${color}10`, border: `1px solid ${color}18` }}>
                <div className="lp-fcard__icon" style={{ margin: 0, background: 'transparent', borderColor: `${color}20` }}>
                    <Icon size={24} color={color} />
                </div>
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
    );
};

export default FeatureCard;
