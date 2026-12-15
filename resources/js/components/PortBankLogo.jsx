import React from 'react';

export default function PortBankLogo({ light = true }) {
    return (
        <div className={`bwm-brand ${light ? 'bwm-brand--light' : 'bwm-brand--dark'}`}>
            <svg
                className="bwm-brand__icon"
                viewBox="0 0 40 40"
                width="36"
                height="36"
                aria-hidden="true"
            >
                <rect
                    x="2"
                    y="2"
                    width="36"
                    height="36"
                    rx="8"
                    fill={light ? 'rgba(255,255,255,0.16)' : '#CC092F'}
                />
                <path
                    d="M11 25c2.2-6 7.5-9.5 14.5-9.5 1.8 0 3.3.3 4.5.8-3.8 1.2-6.8 3.9-8.3 8.7H11z"
                    fill="#FFFFFF"
                />
                <circle cx="20" cy="13.5" r="2.6" fill="#FFFFFF" />
                <path
                    d="M14 27.5h13.5"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                />
            </svg>
            <div className="bwm-brand__text">
                <span className="bwm-brand__title">PortBank</span>
                <span className="bwm-brand__subtitle">Web Manager</span>
            </div>
        </div>
    );
}
