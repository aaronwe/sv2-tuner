import { describe, it, expect, beforeAll } from 'vitest';
import * as midi from 'midi';
import { getKorgSV2OutputPortName } from './midi';

describe('SV-2 Hardware Connection Validation', () => {
    it('Enumerates system MIDI ports and finds a port containing "SV-2" (Fails if SV-2 is unplugged)', () => {
        // We are running in Node (vitest), so we use the 'midi' library to test physical connections
        const output = new midi.Output();
        const portCount = output.getPortCount();

        let sv2PortName = null;

        for (let i = 0; i < portCount; i++) {
            const portName = output.getPortName(i);
            console.log(`Found MIDI Output Port: ${portName}`);
            if (portName.includes('SV-2') || portName.includes('SV2')) {
                sv2PortName = portName;
                break;
            }
        }

        output.closePort();

        // Explicit assertion: If the SV-2 is not plugged in, this will intentionally fail.
        expect(sv2PortName, 'Korg SV-2 must be connected and turned on via USB').toBeTruthy();
    });

    it('Browser WebMIDI wrapper logic can extract "SV-2" port correctly', () => {
        // Mocking the browser's MIDI access purely to test the search string logic in midi.js
        const mockMidiAccess = {
            outputs: new Map([
                ['1', { name: 'Focusrite USB MIDI' }],
                ['2', { name: 'Korg SV-2 1 KBD/KNOB' }]
            ])
        };

        const port = getKorgSV2OutputPortName(mockMidiAccess);
        expect(port).not.toBeNull();
        expect(port.name).toContain('SV-2');
    });
});
