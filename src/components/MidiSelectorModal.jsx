import React from 'react';
import './MidiSelectorModal.css';

function MidiSelectorModal({ show, outputs, selectedPortId, onSelect, onClose }) {
  if (!show) return null;

  return (
    <div className="midi-modal-overlay" onClick={onClose} data-testid="midi-modal-overlay">
      <div className="midi-modal hardware-bezel" onClick={(e) => e.stopPropagation()}>
        <div className="midi-modal-header">
          <h2>Select MIDI Output</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close modal">×</button>
        </div>
        
        <div className="midi-modal-body">
          {outputs.length === 0 ? (
            <p className="no-devices-msg">No MIDI devices detected.</p>
          ) : (
            <ul className="midi-device-list">
              {outputs.map((port) => (
                <li
                  key={port.id}
                  className={`midi-device-item ${selectedPortId === port.id ? 'selected' : ''}`}
                  onClick={() => onSelect(port)}
                >
                  <span className="device-name">{port.name}</span>
                  {selectedPortId === port.id && <span className="selected-indicator">✓</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default MidiSelectorModal;
