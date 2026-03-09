import React from 'react';
import { rootFifthsMap, getNoteNameFromFifths } from '../services/tuningEngine';

export default function CircleOfFifths({ offsets, rootNote, wolfInterval, setRootNote, tuning }) {
    const radius = 110;
    const cx = 150;
    const cy = 150;

    const isDisabled = tuning === 'equal';

    const handleNodeClick = (note) => {
        if (isDisabled) return;

        if (note === rootNote && setRootNote) {
            // Double click: toggle to enharmonic equivalent if available
            const fifths = rootFifthsMap[note];
            if (fifths !== undefined && fifths !== 0) {
                // Determine direction to flip (flat -> sharp, or sharp -> flat)
                const newFifths = fifths < 0 ? fifths + 12 : fifths - 12;
                const newNoteName = getNoteNameFromFifths(newFifths);
                if (newNoteName && newNoteName !== '?') {
                    setRootNote(newNoteName);
                    return;
                }
            }
        }

        if (setRootNote) setRootNote(note);
    };

    // Generate the 12 enharmonically correct notes for the current active chain
    const rootPos = rootFifthsMap[rootNote] || 0;
    let wolfShift = parseInt(wolfInterval, 10);
    if (isNaN(wolfShift)) {
        if (wolfInterval === 'C#-G#') wolfShift = -1;
        else wolfShift = 0;
    }
    const chainBottom = rootPos - 3 + wolfShift;

    // Create an array of 12 slots corresponding to 12 o'clock, 1 o'clock, etc.
    const renderedNotes = new Array(12).fill('');
    for (let i = 0; i < 12; i++) {
        const absoluteFifths = chainBottom + i;
        const noteName = getNoteNameFromFifths(absoluteFifths);
        // Map absolute fifths to circle slot (0 = C/Top, 1 = G, ..., 11 = F)
        const slot = ((absoluteFifths % 12) + 12) % 12;
        renderedNotes[slot] = noteName;
    }

    return (
        <div className={`circle-wrapper ${isDisabled ? 'disabled' : ''}`} data-testid="circle-of-fifths">
            <h2 className="panel-title">Circle of Fifths</h2>
            <div className="svg-container">
                <svg viewBox="0 0 300 300">
                    <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#333" strokeWidth="3" />
                    {renderedNotes.map((note, index) => {
                        if (!note) return null; // Safety catch
                        const angle = (index * 30 - 90) * (Math.PI / 180);
                        const x = cx + radius * Math.cos(angle);
                        const y = cy + radius * Math.sin(angle);
                        const isRoot = note === rootNote;

                        return (
                            <g
                                key={index}
                                className={`circle-node ${isDisabled ? '' : 'clickable'}`}
                                data-testid={`node-${index}`}
                                onClick={() => handleNodeClick(note)}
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
