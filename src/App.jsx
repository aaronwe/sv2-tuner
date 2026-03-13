import React, { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import CircleOfFifths from './components/CircleOfFifths';
import TuningSelector from './components/TuningSelector';
import EducationalDrawer from './components/EducationalDrawer';
import MidiSelectorModal from './components/MidiSelectorModal';
import MidiLogger from './components/MidiLogger';
import { generateTuningOffsets } from './services/tuningEngine';
import { getKorgSV2OutputPortName } from './services/midi';
import { 
  generateTuningValueSysex, 
  generateSaveDestinationSysex, 
  generateStringParameterSysex, 
  generateCommandSysex,
  generateNoteSelectionSysex,
  generateRequestParameterSysex
} from './services/korgSysex';

function App() {
  const [tuning, setTuning] = useState('equal');
  const [rootNote, setRootNote] = useState('C');
  const [wolfInterval, setWolfInterval] = useState('0');
  
  // MIDI States
  const [midiStatus, setMidiStatus] = useState('disconnected');
  const [midiOutputs, setMidiOutputs] = useState([]);
  const [selectedMidiPort, setSelectedMidiPort] = useState(null);
  
  // New States for Bidirectional MIDI & Logging
  const [selectedMidiInput, setSelectedMidiInput] = useState(null);
  const [showMidiSelector, setShowMidiSelector] = useState(false);
  const [midiLogs, setMidiLogs] = useState([]);
  const midiAccessRef = useRef(null);

  // New States for Phase 2 Saving Feature
  const [saveDestination, setSaveDestination] = useState(6); // 6 = User 1, 7 = User 2
  const [saveName, setSaveName] = useState('My Scale');

  const [activeBottomTab, setActiveBottomTab] = useState('info');
  const activeTabRef = useRef('info');

  const setTab = (tab) => {
      setActiveBottomTab(tab);
      activeTabRef.current = tab;
  };

  const offsets = generateTuningOffsets(tuning, rootNote, wolfInterval);

  const addMidiLog = (direction, data, summary = '') => {
      if (activeTabRef.current !== 'midi') return;

      setMidiLogs(prev => [...prev, {
          timestamp: new Date(),
          direction,
          data: new Uint8Array(data),
          summary
      }]);
  };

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

  // Handle building the list of MIDI outputs
  const scanMidiPorts = useCallback((midiAccess) => {
    const outputs = Array.from(midiAccess.outputs.values());
    setMidiOutputs(outputs);

    // If we have selected a port, check if it's still available
    setSelectedMidiPort((currentSelected) => {
        if (currentSelected) {
            const stillExists = outputs.find(p => p.id === currentSelected.id);
            if (stillExists) {
                setMidiStatus(stillExists.state === 'connected' ? 'connected' : 'disconnected');
                return currentSelected;
            }
        }
        
        // If not selected or old selection disappeared, try to auto-select an SV-2 port
        const sv2Port = getKorgSV2OutputPortName(midiAccess);
        if (sv2Port) {
            setMidiStatus(sv2Port.state === 'connected' ? 'connected' : 'disconnected');
            return sv2Port;
        }

        // If no SV-2, but we have _some_ outputs, just grab the first one as default if we didn't have one
        if (outputs.length > 0 && !currentSelected) {
             setMidiStatus(outputs[0].state === 'connected' ? 'connected' : 'disconnected');
             return outputs[0];
        }

        setMidiStatus('disconnected');
        return null;
    });

    // Also try to grab the corresponding input port if available
    setSelectedMidiInput((currentInput) => {
        const inputs = Array.from(midiAccess.inputs.values());
        if (currentInput) {
            const stillExists = inputs.find(p => p.id === currentInput.id);
            if (stillExists) return currentInput;
        }
        
        // Match input by name if SV-2
        const sv2In = inputs.find(p => p.name.includes('SV-2') || p.name.includes('SV2'));
        if (sv2In) {
            sv2In.onmidimessage = handleMidiMessage;
            return sv2In;
        }

        return null;
    });
  }, []);

  const handleMidiMessage = (message) => {
      // Ignore active sensing (0xFE) and clock (0xF8) spam
      if (message.data[0] === 0xFE || message.data[0] === 0xF8) return;
      
      addMidiLog('in', message.data, 'SysEx Received');
  };

  // Initialize Web MIDI API
  useEffect(() => {
    if (!navigator.requestMIDIAccess) {
        console.warn('Web MIDI API is not supported in this browser.');
        setMidiStatus('error');
        return;
    }

    navigator.requestMIDIAccess({ sysex: true })
        .then((access) => {
            midiAccessRef.current = access;
            scanMidiPorts(access);

            // Listen for device connections/disconnections
            access.onstatechange = () => {
                scanMidiPorts(access);
            };
        })
        .catch((err) => {
            console.error('MIDI Access Failed', err);
            setMidiStatus('error');
        });
        
    return () => {
       if (midiAccessRef.current) {
           midiAccessRef.current.onstatechange = null;
       }
    };
  }, [scanMidiPorts]);

  const handlePortSelection = (port) => {
      setSelectedMidiPort(port);
      setMidiStatus(port.state === 'connected' ? 'connected' : 'disconnected');
      
      // Also try to link the input port by name
      if (midiAccessRef.current) {
          const inputs = Array.from(midiAccessRef.current.inputs.values());
          const matchingInput = inputs.find(p => p.name === port.name);
          if (matchingInput) {
              // clear old listener
              if (selectedMidiInput) selectedMidiInput.onmidimessage = null;
              matchingInput.onmidimessage = handleMidiMessage;
              setSelectedMidiInput(matchingInput);
          }
      }

      setShowMidiSelector(false);
  };

  const handleSaveToDevice = () => {
      if (!selectedMidiPort || selectedMidiPort.state !== 'connected') {
          alert('No active MIDI connection found. Please select an interface.');
          return;
      }

      const transmit = (sysexArray, summary) => {
          selectedMidiPort.send(sysexArray);
          addMidiLog('out', sysexArray, summary);
      };

      try {
          // The SV-2 physical keys are MIDI notes 21 through 108.
          // We must Select each note, and then write its Tuning Offset value.
          for (let midiNote = 21; midiNote <= 108; midiNote++) {
              // Calculate pitch class (0=C, 1=C#, etc.)
              // MIDI Note 24 is C1. 24 % 12 = 0.
              const pitchClass = midiNote % 12;
              const centsOffset = offsets[pitchClass] || 0; 
              
              transmit(generateNoteSelectionSysex(midiNote), `Select Note ${midiNote}`);
              transmit(generateTuningValueSysex(centsOffset), `Set Note ${midiNote}: ${centsOffset.toFixed(2)}c`);
          }

          // 3. Set Destination: User 1 or User 2 (Group 02, ID 04)
          transmit(generateSaveDestinationSysex(saveDestination), `Set Destination: User ${saveDestination === 6 ? 1 : 2}`);

          // 4. Set Name String (Group 02, ID 05)
          transmit(generateStringParameterSysex(0x02, 0x05, saveName), `Set Name: ${saveName}`);

          // 5. Send Write Command (Func 64, Group 02, ID 03)
          transmit(generateCommandSysex(0x02, 0x03), 'Execute Save Command');

      } catch (e) {
          console.error('Failed to send SysEx:', e);
          alert('Failed to send SysEx to the device.');
      }
  };

  const handleApplyToDevice = () => {
      if (!selectedMidiPort || selectedMidiPort.state !== 'connected') {
          alert('No active MIDI connection found. Please select an interface.');
          return;
      }

      const transmit = (sysexArray, summary) => {
          selectedMidiPort.send(sysexArray);
          addMidiLog('out', sysexArray, summary);
      };

      try {
          for (let midiNote = 21; midiNote <= 108; midiNote++) {
              const pitchClass = midiNote % 12;
              const centsOffset = offsets[pitchClass] || 0; 
              
              transmit(generateNoteSelectionSysex(midiNote), `Select Note ${midiNote}`);
              transmit(generateTuningValueSysex(centsOffset), `Set Note ${midiNote}: ${centsOffset.toFixed(2)}c`);
          }
      } catch (e) {
          console.error('Failed to send SysEx:', e);
          alert('Failed to send SysEx to the device.');
      }
  };

  return (
    <div className="app-container">
      <header className="hardware-header">
        <h1>KORG SV-2 TUNER</h1>
        <div 
            className={`status-light ${midiStatus === 'connected' ? 'on' : 'off'} clickable`}
            onClick={() => setShowMidiSelector(true)}
            data-testid="status-light"
            title="Click to select MIDI Output"
        ></div>
      </header>

      <main className="main-panel">
        <div className="controls-section hardware-bezel">
          <TuningSelector
            tuning={tuning} setTuning={setTuning}
            rootNote={rootNote} setRootNote={setRootNote}
            wolfInterval={wolfInterval} setWolfInterval={setWolfInterval}
          />
          <div className="control-group" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button 
                className="hardware-btn apply-btn" 
                style={{ margin: 0, padding: '0.6rem 1.5rem', minHeight: '38px', background: '#333' }}
                onClick={handleApplyToDevice}
                disabled={midiStatus !== 'connected'}
                title="Temporarily apply tuning to the keyboard's live memory without overwriting flash slots."
            >
                Apply To SV-2
            </button>
          </div>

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
              <div className="save-row-btn" style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  className="hardware-btn save-btn" 
                  style={{ margin: 0, padding: '0.6rem 1.5rem', minHeight: '38px', height: '100%' }}
                  onClick={handleSaveToDevice}
                  disabled={midiStatus !== 'connected'}
                >
                    Save
                </button>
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

      <div className="tabbed-drawer-container">
          <div className="tab-header">
              <button 
                  className={`tab-btn ${activeBottomTab === 'info' ? 'active' : ''}`}
                  onClick={() => setTab('info')}
              >
                  Scale Info
              </button>
              <button 
                  className={`tab-btn ${activeBottomTab === 'midi' ? 'active' : ''}`}
                  onClick={() => setTab('midi')}
              >
                  MIDI Monitor
              </button>
          </div>
          <div className="tab-content">
              {activeBottomTab === 'info' && <EducationalDrawer tuning={tuning} />}
              {activeBottomTab === 'midi' && <MidiLogger logs={midiLogs} onClear={() => setMidiLogs([])} />}
          </div>
      </div>
      
      <MidiSelectorModal 
        show={showMidiSelector}
        outputs={midiOutputs}
        selectedPortId={selectedMidiPort?.id}
        onSelect={handlePortSelection}
        onClose={() => setShowMidiSelector(false)}
      />
    </div>
  );
}

export default App;
