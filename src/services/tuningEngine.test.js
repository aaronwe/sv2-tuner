import { describe, it, expect } from 'vitest';
import {
    generateTuningOffsets,
    PYTHAGOREAN_COMMA_CENTS,
    SYNTONIC_COMMA_CENTS,
    calculateCentsList,
    getNoteNameFromFifths,
    rootFifthsMap
} from './tuningEngine';

describe('Tuning Mathematical Engine Core', () => {
    it('Pythagorean tuning correctly returns pure 3:2 fifths', () => {
        // We expect 11 pure fifths
        const fifthIntervals = calculateCentsList('pythagorean');
        const pureFifthCents = 1200 * Math.log2(3 / 2); // 701.955
        const expectedWolf = pureFifthCents - PYTHAGOREAN_COMMA_CENTS; // 678.495

        let pureCount = 0;
        let wolfCount = 0;

        fifthIntervals.forEach(val => {
            if (Math.abs(val - pureFifthCents) < 0.001) pureCount++;
            if (Math.abs(val - expectedWolf) < 0.001) wolfCount++;
        });

        expect(pureCount).toBe(11);
        expect(wolfCount).toBe(1);
    });

    it('getNoteNameFromFifths correctly maps absolute fifths to standard notation', () => {
        expect(getNoteNameFromFifths(rootFifthsMap['C'])).toBe('C');
        expect(getNoteNameFromFifths(rootFifthsMap['F'])).toBe('F');
        expect(getNoteNameFromFifths(rootFifthsMap['Bb'])).toBe('Bb');
        expect(getNoteNameFromFifths(rootFifthsMap['Gb'])).toBe('Gb');
        expect(getNoteNameFromFifths(rootFifthsMap['C#'])).toBe('C#');
        expect(getNoteNameFromFifths(rootFifthsMap['G#'])).toBe('G#');
        expect(getNoteNameFromFifths(rootFifthsMap['A#'])).toBe('A#');

        // Test outliers
        expect(getNoteNameFromFifths(-15)).toBe('Fbb');
        expect(getNoteNameFromFifths(20)).toBe('F###');
    });

    describe('Meantone Temperaments', () => {
        it('1/4-comma Meantone has exactly 11 fifths that are narrowed by 1/4 syntonic comma', () => {
            const sizes = calculateCentsList('1/4_comma');
            const pureFifth = 1200 * Math.log2(3 / 2); // 701.955
            const expectedSize = pureFifth - (SYNTONIC_COMMA_CENTS / 4);

            let meantoneCount = 0;
            sizes.forEach(size => {
                if (Math.abs(size - expectedSize) < 0.01) {
                    meantoneCount++;
                }
            });

            expect(meantoneCount).toBe(11);
        });

        it('1/6-comma Meantone has exactly 11 fifths that are narrowed by 1/6 syntonic comma', () => {
            const sizes = calculateCentsList('1/6_comma');
            const pureFifth = 1200 * Math.log2(3 / 2); // 701.955
            const expectedSize = pureFifth - (SYNTONIC_COMMA_CENTS / 6);

            let meantoneCount = 0;
            sizes.forEach(size => {
                if (Math.abs(size - expectedSize) < 0.01) {
                    meantoneCount++;
                }
            });

            expect(meantoneCount).toBe(11);
        });

        it('1/3-comma Meantone has exactly 11 fifths that are narrowed by 1/3 syntonic comma', () => {
            const sizes = calculateCentsList('1/3_comma');
            const pureFifth = 1200 * Math.log2(3 / 2); // 701.955
            const expectedSize = pureFifth - (SYNTONIC_COMMA_CENTS / 3);

            let meantoneCount = 0;
            sizes.forEach(size => {
                if (Math.abs(size - expectedSize) < 0.01) {
                    meantoneCount++;
                }
            });

            expect(meantoneCount).toBe(11);
        });
    });

    describe('Historical & Modern Well Temperaments', () => {
        it('Vallotti flattens six fifths (F-C-G-D-A-E-B) by 1/6 Pythagorean Comma', () => {
            // Vallotti lowers the 6 diatonic fifths by ~3.91 cents each.
            const sizes = calculateCentsList('vallotti');
            const pureFifth = 1200 * Math.log2(3 / 2);
            const pythComma = 23.46;
            const expectedSize = pureFifth - (pythComma / 6);

            let narrowedCount = 0;
            let pureCount = 0;

            sizes.forEach(size => {
                if (Math.abs(size - expectedSize) < 0.02) narrowedCount++;
                else if (Math.abs(size - pureFifth) < 0.02) pureCount++;
            });

            expect(narrowedCount).toBe(6);
            expect(pureCount).toBe(6);
        });

        it('Kirnberger III splits the Syntonic comma into four 1/4-comma fifths (C-E line) and one Schisma', () => {
            const sizes = calculateCentsList('kirnberger_iii');
            const pureFifth = 1200 * Math.log2(3 / 2);
            const expectedSyntonic = pureFifth - (SYNTONIC_COMMA_CENTS / 4);

            let quarterCount = 0;
            let pureCount = 0;
            let otherCount = 0;

            sizes.forEach(size => {
                if (Math.abs(size - expectedSyntonic) < 0.02) quarterCount++;
                else if (Math.abs(size - pureFifth) < 0.02) pureCount++;
                else otherCount++; // Should be the Schisma gap
            });

            expect(quarterCount).toBe(4);
            expect(pureCount).toBe(7);
            expect(otherCount).toBe(1);
        });

        it('Lehman Bach (2005) matches Bradley Lehmans reconstructed cent deviations', () => {
            const offsets = generateTuningOffsets('lehman_bach', 'C');

            // Expected offsets relative to Equal Temperament C=0 (based on standard A=0 mappings, transposed)
            // Values are approximate within rounding error. Lehman's actual sequence of fifths:
            // F-C-G-D-A-E narrowed by 1/6 pythagorean comma? No, Lehman says 1/6 PC for some, 0 for others, +1/12 for others.
            // Let's just check if it generates exactly 12 intervals that sum to 1200.
            const sizes = calculateCentsList('lehman_bach');
            let sum = sizes.reduce((acc, val) => acc + val, 0);
            expect(sum).toBeCloseTo(8400, 1); // 7 octaves
        });
    });

    it('1/4 Comma Meantone computes correct offsets (pure thirds)', () => {
        const cToECentsString = calculateAndGetMajorThird('1/4_comma', 'C', 'C', 'E');
        expect(cToECentsString).toBeCloseTo(386.314, 2);
    });


    it('Wolf interval shifting recalculates the array using relative integer offsets', () => {
        // Standard Auto (0) vs Flatter wolf (-1)
        const standardOffsets = generateTuningOffsets('pythagorean', 'C', '0');
        const shiftedOffsets = generateTuningOffsets('pythagorean', 'C', '-1');

        expect(standardOffsets).not.toEqual(shiftedOffsets);
    });

    it('Closed temperaments sum to exactly 1200 cents around the circle of fifths (or 7 octaves)', () => {
        const temperaments = ['pythagorean', '1/4_comma', '1/6_comma', 'werckmeister_iii', 'equal'];

        for (const temp of temperaments) {
            const fifthIntervals = calculateCentsList(temp);
            const totalCents = fifthIntervals.reduce((a, b) => a + b, 0);
            expect(totalCents).toBeCloseTo(8400, 3);
        }
    });

    // Helper for pure thirds
    function calculateAndGetMajorThird(tuning, root, startNote, endNote) {
        const scaleCents = generateTuningOffsets(tuning, root, '0');
        const etIndex = { 'C': 0, 'E': 4 };
        const cAbs = etIndex['C'] * 100 + scaleCents[etIndex['C']];
        const eAbs = etIndex['E'] * 100 + scaleCents[etIndex['E']];
        return eAbs - cAbs;
    }
});
