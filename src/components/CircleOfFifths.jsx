import React from 'react';

export default function CircleOfFifths({ offsets, rootNote, wolfInterval, setRootNote, tuning }) {
    // Array in circle of fifths order
    const notes = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'Eb', 'Bb', 'F'];
    const radius = 110;
    const cx = 150;
    const cy = 150;

    const isDisabled = tuning === 'equal';

    return (
        <div className={`circle-wrapper ${isDisabled ? 'disabled' : ''}`} data-testid="circle-of-fifths">
            <h2 className="panel-title">Circle of Fifths</h2>
            <div className="svg-container">
                <svg viewBox="0 0 300 300">
                    <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#333" strokeWidth="3" />
                    {notes.map((note, index) => {
                        const angle = (index * 30 - 90) * (Math.PI / 180);
                        const x = cx + radius * Math.cos(angle);
                        const y = cy + radius * Math.sin(angle);
                        const isRoot = note === rootNote;

                        return (
                            <g
                                key={note}
                                className={`circle-node ${isDisabled ? '' : 'clickable'}`}
                                data-testid={`node-${note}`}
                                onClick={() => !isDisabled && setRootNote && setRootNote(note)}
                            >
                                <circle cx={x} cy={y} r="22" className={`node-bg ${isRoot && !isDisabled ? 'root-node' : ''}`} />
                                <text x={x} y={y + 5} textAnchor="middle" className={`node-text ${isRoot && !isDisabled ? 'root-text' : ''}`}>
                                    {note}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>
        </div>
    );
}
