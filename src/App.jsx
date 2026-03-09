import React, { useState, useEffect } from 'react';
import './App.css';
import CircleOfFifths from './components/CircleOfFifths';
import TuningSelector from './components/TuningSelector';
import EducationalDrawer from './components/EducationalDrawer';
import { generateTuningOffsets } from './services/tuningEngine';

function App() {
  const [tuning, setTuning] = useState('equal');
  const [rootNote, setRootNote] = useState('C');
  const [wolfInterval, setWolfInterval] = useState('G#-Eb');
  const [midiStatus, setMidiStatus] = useState('disconnected');

  // New States for Phase 2 Saving Feature
  const [saveDestination, setSaveDestination] = useState(6); // 6 = User 1, 7 = User 2
  const [saveName, setSaveName] = useState('My Scale');

  const offsets = generateTuningOffsets(tuning, rootNote, wolfInterval);

  // Auto-generate a suggested name when tuning changes
  useEffect(() => {
    let suggested = tuning === 'equal' ? 'Equal Temp' : tuning;
    if (tuning === 'pythagorean') suggested = `Pythag ${rootNote}`;
    if (tuning === '1/3_comma') suggested = `1/3 Mean ${rootNote}`;
    if (tuning === '1/4_comma') suggested = `1/4 Mean ${rootNote}`;
    if (tuning === '1/6_comma') suggested = `1/6 Mean ${rootNote}`;
    if (tuning === 'werckmeister_iii') suggested = `Werck III ${rootNote}`;
    if (tuning === 'vallotti') suggested = `Vallotti ${rootNote}`;
    if (tuning === 'kirnberger_iii') suggested = `Kirnbgr 3 ${rootNote}`;
    if (tuning === 'lehman_bach') suggested = `Bach WTC ${rootNote}`;

    // Korg SV-2 names are usually short. Respect character limits.
    setSaveName(suggested.substring(0, 16));
  }, [tuning, rootNote]);

  return (
    <div className="app-container">
      <header className="hardware-header">
        <h1>Korg SV-2 Historical Tuner</h1>
        <div className={`status-light ${midiStatus === 'connected' ? 'on' : 'off'}`}></div>
      </header>

      <main className="main-panel">
        <div className="controls-section hardware-bezel">
          <TuningSelector
            tuning={tuning} setTuning={setTuning}
            rootNote={rootNote} setRootNote={setRootNote}
            wolfInterval={wolfInterval} setWolfInterval={setWolfInterval}
          />

          {/* Phase 4: Save Controls Re-Flow */}
          <div className="save-controls-container" style={{ marginTop: '1.2rem', paddingTop: '1.2rem', borderTop: '1px solid #333' }}>

            <div className="control-group" style={{ marginBottom: 0 }}>
              <label>Memory Slot</label>
              <div className="pill-btn-group">
                <button
                  className={`pill-btn ${saveDestination === 6 ? 'active' : ''}`}
                  onClick={() => setSaveDestination(6)}
                >
                  User 1
                </button>
                <button
                  className={`pill-btn ${saveDestination === 7 ? 'active' : ''}`}
                  onClick={() => setSaveDestination(7)}
                >
                  User 2
                </button>
              </div>
            </div>

            <div className="control-group save-row" style={{ marginTop: 0 }}>
              <div className="save-row-input">
                <label htmlFor="saveName">Scale Name</label>
                <input
                  type="text"
                  id="saveName"
                  className="hardware-input"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  maxLength={16}
                />
              </div>
              <div className="save-row-btn">
                <button className="hardware-btn save-btn" style={{ margin: 0, padding: '0.6rem 1.5rem', minHeight: '38px', height: '100%' }}>Save</button>
              </div>
            </div>

          </div>

        </div>

        <div className="visualization-section hardware-bezel">
          <CircleOfFifths
            offsets={offsets}
            rootNote={rootNote}
            wolfInterval={wolfInterval}
            setRootNote={setRootNote}
            tuning={tuning}
          />
        </div>
      </main>

      <EducationalDrawer tuning={tuning} />
    </div>
  );
}

export default App;
