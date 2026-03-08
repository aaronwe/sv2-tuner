/**
 * Attempts to find the Korg SV-2 output port from a Web MIDI API MIDIAccess object.
 * @param {MIDIAccess} midiAccess - The object returned by navigator.requestMIDIAccess()
 * @returns {MIDIOutput | null} The SV-2 output port, or null if not found
 */
export function getKorgSV2OutputPortName(midiAccess) {
    if (!midiAccess || !midiAccess.outputs) return null;

    for (const port of midiAccess.outputs.values()) {
        if (port.name.includes('SV-2') || port.name.includes('SV2')) {
            return port;
        }
    }

    return null;
}
