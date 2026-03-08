import React, { useState } from 'react';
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

  // Currently just generating offsets for visualization (not sending to SV-2 yet in this iteration)
  const offsets = generateTuningOffsets(tuning, rootNote, wolfInterval);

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

      <aside className="drawer-container hardware-bezel">
        <EducationalDrawer tuning={tuning} />
      </aside>
    </div>
  );
}

export default App;
