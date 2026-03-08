/**
 * Encode an integer into Korg's 28-bit 2's complement format split into 4 7-bit bytes.
 * @param {number} value
 * @returns {number[]} Array of 4 hex bytes: [DATA_LSB_L, DATA_MSB_L, DATA_LSB_M, DATA_MSB_M]
 */
export function encode28Bit(value) {
    // Round to nearest integer just in case a float is passed
    let intValue = Math.round(value);

    // Handle negative values with 28-bit 2's complement
    if (intValue < 0) {
        // 1 << 28 is 268435456
        intValue = 268435456 + intValue;
    }

    const lsb_l = intValue & 0x7F;
    const msb_l = (intValue >> 7) & 0x7F;
    const lsb_m = (intValue >> 14) & 0x7F;
    const msb_m = (intValue >> 21) & 0x7F;

    return [lsb_l, msb_l, lsb_m, msb_m];
}

/**
 * Generate a Change Integer Parameter SysEx message for Note Selection.
 * @param {number} midiNote 
 * @returns {number[]} Array of bytes representing the full SysEx message
 */
export function generateNoteSelectionSysex(midiNote) {
    const header = [0xF0, 0x42, 0x30, 0x60, 0x00];
    const funcCode = 0x60; // Change Integer Parameter
    const group = 0x02;
    const addrLsb = 0x01;  // Note Selection address
    const addrMsb = 0x00;

    const dataBytes = encode28Bit(midiNote);

    return [
        ...header,
        funcCode,
        group,
        addrLsb,
        addrMsb,
        ...dataBytes,
        0xF7
    ];
}

/**
 * Generate a Change Integer Parameter SysEx message for Tuning Value.
 * @param {number} centsOffset - The detune amount in cents (-99 to 99 limit per manual, though 28-bit implies more range)
 * @returns {number[]} Array of bytes representing the full SysEx message
 */
export function generateTuningValueSysex(centsOffset) {
    const header = [0xF0, 0x42, 0x30, 0x60, 0x00];
    const funcCode = 0x60; // Change Integer Parameter
    const group = 0x02;
    const addrLsb = 0x02;  // Tuning Value address
    const addrMsb = 0x00;

    const dataBytes = encode28Bit(centsOffset);

    return [
        ...header,
        funcCode,
        group,
        addrLsb,
        addrMsb,
        ...dataBytes,
        0xF7
    ];
}
