import React from 'react';

export default function TuningSelector({ tuning, setTuning, rootNote, setRootNote, wolfInterval, setWolfInterval }) {
    const tunings = [
        { id: 'equal', name: 'Equal Temperament' },
        { id: 'pythagorean', name: 'Pythagorean' },
        { id: '1/4_comma', name: 'Quarter-comma Meantone' },
        { id: '1/6_comma', name: '1/6-comma Meantone' },
        { id: 'werckmeister_iii', name: 'Werckmeister III' }
    ];

    return (
        <div className="tuning-selector">
            <h2 className="panel-title">Tuning Controls</h2>

            <div className="control-group">
                <label htmlFor="tuning">Temperament</label>
                <select id="tuning" value={tuning} onChange={(e) => setTuning(e.target.value)}>
                    {tunings.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
            </div>

            <div className="flex-row-2">
                <div className="control-group">
                    <label htmlFor="root">Tonal Center</label>
                    <select id="root" value={rootNote} onChange={(e) => setRootNote(e.target.value)} disabled={tuning === 'equal'}>
                        {['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'].map(n =>
                            <option key={n} value={n}>{n}</option>
                        )}
                    </select>
                </div>

                <div className="control-group">
                    <label htmlFor="wolf">Wolf Interval / Break</label>
                    <select id="wolf" value={wolfInterval} onChange={(e) => setWolfInterval(e.target.value)} disabled={tuning === 'equal'}>
                        <option value="G#-Eb">G# - Eb</option>
                        <option value="C#-G#">C# - G#</option>
                        <option value="D#-Bb">D# - Bb</option>
                    </select>
                </div>
            </div>

            <button className="hardware-btn send-btn">Apply to SV-2</button>
        </div>
    );
}
