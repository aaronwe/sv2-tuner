import React, { useState, useRef, useEffect } from 'react';
import './MidiLogger.css';

export default function MidiLogger({ logs, onClear }) {
    const [showHexOnly, setShowHexOnly] = useState(true);
    const endOfLogRef = useRef(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (endOfLogRef.current) {
            endOfLogRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    return (
        <div className="midi-logger-container">
            <div className="logger-header" style={{ cursor: 'default' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <h2 className="panel-title" style={{ margin: 0, border: 'none', padding: 0, boxShadow: 'none' }}>
                        MIDI Monitor
                    </h2>
                    <label className="hex-toggle">
                        <input 
                            type="checkbox" 
                            checked={showHexOnly} 
                            onChange={(e) => setShowHexOnly(e.target.checked)}
                        />
                        Raw Hex
                    </label>
                </div>
                <div className="logger-controls">
                    <button className="hardware-btn clear-btn" onClick={onClear}>Clear</button>
                </div>
            </div>

            <div className="logger-body">
                {logs.length === 0 ? (
                    <div className="empty-log">No MIDI messages yet...</div>
                ) : (
                    <ul className="log-list">
                        {logs.map((log, index) => {
                            const hexString = Array.from(log.data)
                                .map(b => b.toString(16).padStart(2, '0').toUpperCase())
                                .join(' ');
                            
                            return (
                                <li key={index} className={`log-entry ${log.direction}`}>
                                    <span className="log-time">{log.timestamp.toLocaleTimeString()}</span>
                                    <span className="log-dir">{log.direction === 'out' ? 'TX' : 'RX'}</span>
                                    <span className="log-data">
                                        {showHexOnly ? hexString : `${log.summary ? log.summary + ': ' : ''}[${hexString}]`}
                                    </span>
                                </li>
                            );
                        })}
                        <div ref={endOfLogRef} />
                    </ul>
                )}
            </div>
        </div>
    );
}
