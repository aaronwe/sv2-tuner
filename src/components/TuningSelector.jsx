import React from 'react';
import { rootFifthsMap, getNoteNameFromFifths } from '../services/tuningEngine';

export default function TuningSelector({ tuning, setTuning, rootNote, setRootNote, wolfInterval, setWolfInterval }) {
    return (
        <div className="tuning-selector">
            <h2 className="panel-title">Tuning Controls</h2>

            <div className="control-group">
                <label htmlFor="tuning">Temperament</label>
                <select id="tuning" value={tuning} onChange={(e) => setTuning(e.target.value)}>
                    <optgroup label="Equal Temperaments">
                        <option value="equal">Equal Temperament</option>
                    </optgroup>
                    <optgroup label="Pythagorean Tuning">
                        <option value="pythagorean">Pythagorean Tuning</option>
                    </optgroup>
                    <optgroup label="Meantone Temperaments">
                        <option value="1/6_comma">1/6-comma Meantone</option>
                        <option value="1/4_comma">1/4-comma Meantone</option>
                        <option value="1/3_comma">1/3-comma Meantone</option>
                    </optgroup>
                    <optgroup label="Well Temperaments">
                        <option value="werckmeister_iii">Werckmeister III (1691)</option>
                        <option value="vallotti">Vallotti (18th c.)</option>
                        <option value="kirnberger_iii">Kirnberger III (1779)</option>
                        <option value="lehman_bach">Bach WTC (Lehman 2005)</option>
                    </optgroup>
                </select>
            </div>

            <div className="flex-row-2">
                <div className="control-group">
                    <label htmlFor="root">Tonal Center</label>
                    <select id="root" value={rootNote} onChange={(e) => setRootNote(e.target.value)} disabled={tuning === 'equal'}>
                        {['Fb', 'Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#', 'E#'].map(n =>
                            <option key={n} value={n}>{n}</option>
                        )}
                    </select>
                </div>

                <div className="control-group">
                    <label htmlFor="wolf">Wolf Interval / Break</label>
                    <select
                        id="wolf"
                        value={wolfInterval}
                        onChange={(e) => setWolfInterval(e.target.value)}
                        disabled={tuning === 'equal' || ['werckmeister_iii', 'vallotti', 'kirnberger_iii', 'lehman_bach'].includes(tuning)}
                    >
                        {(() => {
                            const rootPos = rootFifthsMap[rootNote] || 0;
                            const options = [];
                            for (let shift = -5; shift <= 5; shift++) {
                                const bottomNote = getNoteNameFromFifths(rootPos - 3 + shift);
                                const topNote = getNoteNameFromFifths(rootPos + 8 + shift);
                                const label = shift === 0 ? `Auto (${topNote}-${bottomNote})` : `${shift > 0 ? '+' : ''}${shift} Fifth${Math.abs(shift) === 1 ? '' : 's'} (${topNote}-${bottomNote})`;
                                options.push(<option key={shift} value={shift.toString()}>{label}</option>);
                            }
                            return options;
                        })()}
                    </select>
                </div>
            </div>

            <button className="hardware-btn send-btn">Apply to SV-2</button>
        </div>
    );
}
