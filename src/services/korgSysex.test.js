import { describe, it, expect } from 'vitest';
import {
    encode28Bit,
    generateNoteSelectionSysex,
    generateTuningValueSysex,
    generateStringParameterSysex,
    generateRequestParameterSysex,
    generateCommandSysex
} from './korgSysex';

describe('Korg SysEx Generator', () => {
    it('Positive cent offsets convert to correct 28-bit 2\'s complement arrays', () => {
        // 50 cents
        const result = encode28Bit(50);
        expect(result).toEqual([0x32, 0x00, 0x00, 0x00]);
    });

    it('Negative cent offsets convert to correct 28-bit 2\'s complement arrays', () => {
        const result = encode28Bit(-50);
        expect(result).toEqual([0x4e, 0x7f, 0x7f, 0x7f]);
    });

    it('Generate the correct full SysEx message for Note Selection (Group 2, Addr 1)', () => {
        const result = generateNoteSelectionSysex(60);
        expect(result).toEqual([
            0xF0, 0x42, 0x30, 0x60, 0x00,
            0x60, 0x02, 0x01, 0x00,
            0x3c, 0x00, 0x00, 0x00,
            0xF7
        ]);
    });

    it('Generate the correct full SysEx message for Tuning Value (Group 2, Addr 2)', () => {
        const result = generateTuningValueSysex(-20);
        expect(result).toEqual([
            0xF0, 0x42, 0x30, 0x60, 0x00,
            0x60, 0x02, 0x02, 0x00,
            0x6c, 0x7f, 0x7f, 0x7f,
            0xF7
        ]);
    });

    // --- Phase 2: User Scale Save tests ---

    it('Generates Request Parameter Value message for reading User Name', () => {
        // F0 42 30 60 00 62 02 0C 00 F7 (For User 1 Name)
        const result = generateRequestParameterSysex(0x02, 0x0C);
        expect(result).toEqual([
            0xF0, 0x42, 0x30, 0x60, 0x00,
            0x62, 0x02, 0x0C, 0x00,
            0xF7
        ]);
    });

    it('Generates Change String Parameter message for writing User Scale Name', () => {
        // Write name 'My Scale' to Group 2 Address 0x05
        // F0 42 30 60 00 60 02 05 00 <length> <name_ascii...> 00 F7
        const name = 'My Scale'; // length 8
        const result = generateStringParameterSysex(0x02, 0x05, name);

        // length calculation: 8 & 0x7f = 0x08, msb = 0x00
        // ascii 'My Scale': M=0x4d, y=0x79, ' '=0x20, S=0x53, c=0x63, a=0x61, l=0x6c, e=0x65
        expect(result).toEqual([
            0xF0, 0x42, 0x30, 0x60, 0x00,
            0x60, 0x02, 0x05, 0x00,
            0x08, 0x00,
            0x4d, 0x79, 0x20, 0x53, 0x63, 0x61, 0x6c, 0x65,
            0x00, // String terminator
            0xF7
        ]);
    });

    it('Generates Command message for triggering the memory save operation', () => {
        // Command function is 0x64
        // Save operation is Group 2, Address 0x03
        const result = generateCommandSysex(0x02, 0x03);

        expect(result).toEqual([
            0xF0, 0x42, 0x30, 0x60, 0x00,
            0x64, 0x02, 0x03, 0x00,
            0xF7
        ]);
    });

});
