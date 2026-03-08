/**
 * Encode an integer into Korg's 28-bit 2's complement format split into 4 7-bit bytes.
 * @param {number} value
 * @returns {number[]} Array of 4 hex bytes: [DATA_LSB_L, DATA_MSB_L, DATA_LSB_M, DATA_MSB_M]
 */
export function encode28Bit(value) {
    let intValue = Math.round(value);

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
 * Generate a Request Parameter Value message
 */
export function generateRequestParameterSysex(group, addrLsb, addrMsb = 0x00) {
    const header = [0xF0, 0x42, 0x30, 0x60, 0x00];
    const funcCode = 0x62; // Request Parameter Value

    return [
        ...header,
        funcCode,
        group,
        addrLsb,
        addrMsb,
        0xF7
    ];
}

/**
 * Generate a Change Integer Parameter SysEx message
 */
export function generateIntegerParameterSysex(group, addrLsb, addrMsb, dataValue) {
    const header = [0xF0, 0x42, 0x30, 0x60, 0x00];
    const funcCode = 0x60; // Change Integer Parameter
    const dataBytes = encode28Bit(dataValue);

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
 * Generate a Change String Parameter SysEx message
 */
export function generateStringParameterSysex(group, addrLsb, stringValue, addrMsb = 0x00) {
    const header = [0xF0, 0x42, 0x30, 0x60, 0x00];
    const funcCode = 0x60; // Change String Parameter (same func code, length payload differs)

    const length = stringValue.length;
    const lengLsb = length & 0x7F;
    const lengMsb = (length & 0x3f80) >> 7;

    const asciiBytes = [];
    for (let i = 0; i < length; i++) {
        asciiBytes.push(stringValue.charCodeAt(i));
    }

    return [
        ...header,
        funcCode,
        group,
        addrLsb,
        addrMsb,
        lengLsb,
        lengMsb,
        ...asciiBytes,
        0x00, // String terminator
        0xF7
    ];
}

/**
 * Generate a Command Message SysEx
 */
export function generateCommandSysex(group, addrLsb, addrMsb = 0x00) {
    const header = [0xF0, 0x42, 0x30, 0x60, 0x00];
    const funcCode = 0x64; // Command Message

    return [
        ...header,
        funcCode,
        group,
        addrLsb,
        addrMsb,
        0xF7
    ];
}

// ----- Aliases for easier use based on tests ----- //

export function generateNoteSelectionSysex(midiNote) {
    return generateIntegerParameterSysex(0x02, 0x01, 0x00, midiNote);
}

export function generateTuningValueSysex(centsOffset) {
    return generateIntegerParameterSysex(0x02, 0x02, 0x00, centsOffset);
}

// Write Destination: 6 = User 1, 7 = User 2
export function generateSaveDestinationSysex(destinationCode) {
    return generateIntegerParameterSysex(0x02, 0x04, 0x00, destinationCode);
}
