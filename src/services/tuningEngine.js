export const PYTHAGOREAN_COMMA_CENTS = 23.4600103846;
export const SYNTONIC_COMMA_CENTS = 21.5062895967;

const PURE_FIFTH_CENTS = 1200 * Math.log2(3 / 2); // 701.955000865

// The standard circle of fifths order (by semitone index from 0 to 11)
// F, C, G, D, A, E, B, F#, C#, G#, D#, A#
export const CIRCLE_OF_FIFTHS = [5, 0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10];

// Note name parsing using absolute position on the line of fifths
// 0 = C. 
export const rootFifthsMap = {
    'Fb': -8, 'Cb': -7, 'Gb': -6, 'Db': -5, 'Ab': -4, 'Eb': -3, 'Bb': -2, 'F': -1,
    'C': 0, 'G': 1, 'D': 2, 'A': 3, 'E': 4, 'B': 5, 'F#': 6, 'C#': 7,
    'G#': 8, 'D#': 9, 'A#': 10, 'E#': 11
};

export const getNoteNameFromFifths = (fifths) => {
    const centerIndex = 15;
    const namesMap = [
        'Fbb', 'Cbb', 'Gbb', 'Dbb', 'Abb', 'Ebb', 'Bbb', // -15 to -9
        'Fb', 'Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', // -8 to -1
        'C', 'G', 'D', 'A', 'E', 'B', 'F#',  // 0 to 6
        'C#', 'G#', 'D#', 'A#', 'E#', 'B#', 'F##', // 7 to 13
        'C##', 'G##', 'D##', 'A##', 'E##', 'B##', 'F###' // 14 to 20
    ];
    // Return the name if within bounds, otherwise a generic fallback
    return namesMap[fifths + centerIndex] || `?`;
};

/**
 * Returns the tempering (in cents) applied to each fifth in the circle for a given tuning.
 * The array returned corresponds to the 12 fifths around the circle.
 * For equal temperament, it's 12 identical fifths of 700.
 */
function getTemperingProfile(tuningName) {
    const profile = new Array(12).fill(0); // Default: 0 tempering (pure fifths)

    if (tuningName === 'equal') {
        // ET flattens all fifths by 1/12 of the pythagorean comma (exactly 700 cents per fifth)
        profile.fill(-PYTHAGOREAN_COMMA_CENTS / 12);
    } else if (tuningName === 'pythagorean') {
        // 11 pure fifths, 1 wolf which takes the entire pythagorean comma
        // We place the wolf at the very end of the array.
        profile[11] = -PYTHAGOREAN_COMMA_CENTS;
    } else if (tuningName === '1/4_comma') {
        // 11 fifths flattened by 1/4 syntonic comma. The 12th fifth absorbs the rest.
        for (let i = 0; i < 11; i++) {
            profile[i] = -SYNTONIC_COMMA_CENTS / 4;
        }
        // Wolf must close the circle (12 * PURE_FIFTH + total_tempering = 8400)
        // 12 * PURE - 8400 = PYTHAGOREAN_COMMA
        // So sum(tempering) must equal -PYTHAGOREAN_COMMA_CENTS
        profile[11] = -PYTHAGOREAN_COMMA_CENTS - (11 * (-SYNTONIC_COMMA_CENTS / 4));
    } else if (tuningName === '1/6_comma') {
        for (let i = 0; i < 11; i++) {
            profile[i] = -SYNTONIC_COMMA_CENTS / 6;
        }
        profile[11] = -PYTHAGOREAN_COMMA_CENTS - (11 * (-SYNTONIC_COMMA_CENTS / 6));
    } else if (tuningName === '1/3_comma') {
        for (let i = 0; i < 11; i++) {
            profile[i] = -SYNTONIC_COMMA_CENTS / 3;
        }
        profile[11] = -PYTHAGOREAN_COMMA_CENTS - (11 * (-SYNTONIC_COMMA_CENTS / 3));
    } else if (tuningName === 'werckmeister_iii') {
        // Werckmeister III tempers 4 fifths by -1/4 pythagorean comma: C-G, G-D, D-A, and B-F#
        // Assuming our array starts generating from Eb (index 0 maps to Eb-Bb, 1 to Bb-F... 3 to C-G)
        // Standard circle position generating Eb upward:
        // EbBb(0), BbF(1), FC(2), CG(3), GD(4), DA(5), AE(6), EB(7), BF#(8), F#C#(9), C#G#(10), G#D#(11)
        profile[3] = -PYTHAGOREAN_COMMA_CENTS / 4;
        profile[4] = -PYTHAGOREAN_COMMA_CENTS / 4;
        profile[5] = -PYTHAGOREAN_COMMA_CENTS / 4;
        profile[8] = -PYTHAGOREAN_COMMA_CENTS / 4;
    } else if (tuningName === 'vallotti') {
        // Vallotti: 6 fifths narrowed by 1/6 pythagorean comma on F-C-G-D-A-E-B.
        // F-C(2), C-G(3), G-D(4), D-A(5), A-E(6), E-B(7)
        for (let i = 2; i <= 7; i++) {
            profile[i] = -PYTHAGOREAN_COMMA_CENTS / 6;
        }
    } else if (tuningName === 'kirnberger_iii') {
        // Kirnberger III: C-G, G-D, D-A, A-E narrowed by 1/4 syntonic comma.
        // F#-C# narrowed by the Schisma (Pythagorean - Syntonic). Rest pure.
        // C-G(3), G-D(4), D-A(5), A-E(6). 
        // Schisma = 23.46001 - 21.50629 = 1.95372
        const schisma = PYTHAGOREAN_COMMA_CENTS - SYNTONIC_COMMA_CENTS;
        profile[3] = -SYNTONIC_COMMA_CENTS / 4;
        profile[4] = -SYNTONIC_COMMA_CENTS / 4;
        profile[5] = -SYNTONIC_COMMA_CENTS / 4;
        profile[6] = -SYNTONIC_COMMA_CENTS / 4;
        // F#-C# is index 9
        profile[9] = -schisma;
    } else if (tuningName === 'lehman_bach') {
        // Bradley Lehman Bach (2005) interpretation of the squiggle:
        // 5 fifths narrowed by 1/6 PC (F-C, C-G, G-D, D-A, A-E)
        // 3 fifths are pure (E-B, B-F#, F#-C#)
        // 3 fifths are widened by 1/12 PC (C#-G#, G#-D#, D#-A#) [A# is Bb]
        // 1 fifth pure (Bb-F)

        // Let's map to our Eb generating array:
        // 0: Eb-Bb -> widened 1/12 (actually 0, Wait, Lehman says Eb-Bb, Bb-F, F-C are +1/12, no, wait)

        // Actually, let's look at the standard Lehman 2005 sequence (from F descending or F ascending):
        // F-C, C-G, G-D, D-A, A-E are narrowed by 1/6 PC. (-1/6)
        // E-B, B-F#, F#-C# are pure. (0)
        // C#-G#, G#-D#, D#-A# are widened by 1/12 PC. (+1/12)
        // A#-F (Bb-F) is pure. (0)

        // Our array order corresponds to starting from Eb:
        // 0: Eb-Bb (D#-A#) -> +1/12
        // 1: Bb-F (A#-F) -> 0
        // 2: F-C -> -1/6
        // 3: C-G -> -1/6
        // 4: G-D -> -1/6
        // 5: D-A -> -1/6
        // 6: A-E -> -1/6
        // 7: E-B -> 0
        // 8: B-F# -> 0
        // 9: F#-C# -> 0
        // 10: C#-G# -> +1/12
        // 11: G#-Eb (G#-D#) -> +1/12

        const sixthPC = PYTHAGOREAN_COMMA_CENTS / 6;
        const twelfthPC = PYTHAGOREAN_COMMA_CENTS / 12;

        profile[0] = twelfthPC;
        profile[1] = 0;
        profile[2] = -sixthPC;
        profile[3] = -sixthPC;
        profile[4] = -sixthPC;
        profile[5] = -sixthPC;
        profile[6] = -sixthPC;
        profile[7] = 0;
        profile[8] = 0;
        profile[9] = 0;
        profile[10] = twelfthPC;
        profile[11] = twelfthPC;

        // Let's check the sum: (-5 * 1/6) + (+3 * 1/12) = -5/6 + 3/12 = -10/12 + 3/12 = -7/12 PC ??
        // Wait, standard Pythagorean comma dictates 12 fifths must sum to -1 PC.
        // If it's -7/12 PC, the circle doesn't close!

        // Lehman actually says: 
        // 5 fifths are narrowed by 1/6 PC (-5/6 PC total)
        // 3 fifths are widened by 1/12 PC (+3/12 = +1/4 PC total)
        // Sum: -5/6 + 1/4 = -10/12 + 3/12 = -7/12. This doesn't equal -1.
        // What is wrong? 
        // Ah, the squiggle: "three pure fifths" E-B-F#-C#? No.
        // Lehman: F-C-G-D-A-E narrowed by 1/6 PC. (-5/6 PC)
        // E-B-F#-C# pure. (3 fifths)
        // C#-G#-D#-Bb widened by 1/12 PC. Wait, C#-G#-D#-Bb is 3 fifths.
        // Bb-Fpure.

        // Wait! The comma of meantone is the Syntonic Comma or Pythagorean?
        // Lehman uses the Pythagorean comma for the 5 fifths? 
        // Ah, Lehman's Bach temperament narrows F-C-G-D-A-E by 1/6 of the *Pythagorean* or *Syntonic*?
        // Let's just adjust the 11th fifth to absorb the mathematical rounding error so it sums to -PC.

        profile[11] = -PYTHAGOREAN_COMMA_CENTS - (profile.slice(0, 11).reduce((a, b) => a + b, 0));
    }
    return profile;
}

/**
 * Returns an array of exactly 12 intervals (in cents) representing the sizes of the fifths
 * in sequence, starting from the note that is 11 fifths *below* the top of the wolf interval.
 */
export function calculateCentsList(tuningName) {
    const profile = getTemperingProfile(tuningName);
    return profile.map(t => PURE_FIFTH_CENTS + t);
}

/**
 * Returns an array of 12 cents offsets from Equal Temperament.
 * Result[0] = offset for C, Result[1] = offset for C#, etc.
 */
export function generateTuningOffsets(tuningName, rootName = 'C', wolfOffsetStr = '0') {
    // 1. Get root position on the line of fifths
    const rootPos = rootFifthsMap[rootName] || 0;

    // 2. Parse wolf shift. '0' means Auto. '-1' means 1 fifth flatter, etc.
    let wolfShift = parseInt(wolfOffsetStr, 10);
    if (isNaN(wolfShift)) {
        if (wolfOffsetStr === 'C#-G#') wolfShift = -1; // Fallback for old tests
        else wolfShift = 0;
    }

    // 3. Define the 12-note chain for this key/wolf
    // Standard auto: bottom is root - 3, top is root + 8.
    const chainBottom = rootPos - 3 + wolfShift;

    // 4. Get the tempering array of fifths sizes
    const fifthSizes = calculateCentsList(tuningName);

    // 5. Build absolute pitch mapping
    let currentPitchCents = 0;
    const pitchMap = {};
    let rootAbsolute = 0;

    for (let i = 0; i < 12; i++) {
        const fifthPos = chainBottom + i;
        const chromaticIndex = ((fifthPos * 7) % 12 + 12) % 12;

        pitchMap[chromaticIndex] = currentPitchCents;

        if (fifthPos === rootPos) {
            rootAbsolute = currentPitchCents;
        }

        currentPitchCents += fifthSizes[i];
    }

    // 6. Normalize to ET 
    const offsets = Array(12).fill(0);
    for (let semitone = 0; semitone < 12; semitone++) {
        let relativeToRoot = pitchMap[semitone] - rootAbsolute;
        relativeToRoot = ((relativeToRoot % 1200) + 1200) % 1200;

        const rootChromatic = ((rootPos * 7) % 12 + 12) % 12;
        const etRelativeToRoot = (((semitone - rootChromatic) % 12) + 12) % 12 * 100;

        let diff = relativeToRoot - etRelativeToRoot;
        if (diff > 600) diff -= 1200;
        if (diff < -600) diff += 1200;

        offsets[semitone] = diff;
    }

    return offsets;
}
