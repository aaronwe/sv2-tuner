import { describe, it, expect } from 'vitest';
import {
    encode28Bit,
    generateNoteSelectionSysex,
    generateTuningValueSysex
} from './korgSysex';

describe('Korg SysEx Generator', () => {
    it('Positive cent offsets convert to correct 28-bit 2\'s complement arrays', () => {
        // 50 cents
        const result = encode28Bit(50);
        expect(result).toEqual([0x32, 0x00, 0x00, 0x00]);
    });

    it('Negative cent offsets convert to correct 28-bit 2\'s complement arrays', () => {
        // -50 cents
        // 28-bit max is 2^28 = 268435456. In 28-bit, -50 is 2^28 - 50 = 268435406
        // 268435406 in hex is 0xFF FF CE
        // LSB_L: CE & 0x7f = 0x4E
        // MSB_L: (FFCE >> 7) & 0x7f = 0x7F
        // LSB_M: (FFCE >> 14) & 0x7f = 0x7F
        // MSB_M: (FFCE >> 21) & 0x7f = 0x7F
        const result = encode28Bit(-50);
        expect(result).toEqual([0x4e, 0x7f, 0x7f, 0x7f]);
    });

    it('Generate the correct full SysEx message for Note Selection (Group 2, Addr 1)', () => {
        // Middle C is MIDI note 60 = 0x3C
        // F0 42 30 60 00 60 02 01 00 {DATA} F7
        const result = generateNoteSelectionSysex(60);
        expect(result).toEqual([
            0xF0, 0x42, 0x30, 0x60, 0x00,
            0x60, 0x02, 0x01, 0x00,
            0x3c, 0x00, 0x00, 0x00,
            0xF7
        ]);
    });

    it('Generate the correct full SysEx message for Tuning Value (Group 2, Addr 2)', () => {
        // Tuning value: -20 cents
        // -20 = 2^28 - 20 = 268435436 = 0xFF FF EC
        // LSB_L: EC & 0x7F = 0x6C
        // MSB_L: 7F
        // LSB_M: 7F
        // MSB_M: 7F
        const result = generateTuningValueSysex(-20);
        expect(result).toEqual([
            0xF0, 0x42, 0x30, 0x60, 0x00,
            0x60, 0x02, 0x02, 0x00,
            0x6c, 0x7f, 0x7f, 0x7f,
            0xF7
        ]);
    });
});
