import React, { useState } from 'react';

const EducationalDrawer = ({ tuning }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const content = {
        'equal': {
            title: 'Equal Temperament',
            history: 'The modern standard. Every semitone is exactly 100 cents. No pure intervals exist except the octave, but every key sounds equally "in tune" or "out of tune".',
            vibe: 'Modern, uniform, slightly restless.',
            usage: 'Standard for all modern post-19th century music. Allows free modulation to any key without sounding dissonant.'
        },
        'pythagorean': {
            title: 'Pythagorean Tuning',
            history: 'Based on pure perfect fifths (ratio 3:2). To close the circle, one fifth must be drastically flat (the "Wolf" fifth). Thirds are sharp and complex.',
            vibe: 'Stark, bright, powerful.',
            usage: 'Medieval and early Renaissance polyphony. Excellent for music based on open fourths and fifths (organum).'
        },
        '1/4_comma': {
            title: '1/4-comma Meantone',
            history: 'The standard tuning of the Renaissance and early Baroque. It narrows fifths specifically to create pure, beatless major thirds (ratio 5:4).',
            vibe: 'Sweet, resonant, pure.',
            usage: 'Renaissance polyphony, early Baroque keyboard music (Frescobaldi). Highly restrictive—playing in distant keys hits the unbearable "Wolf" interval.'
        },
        '1/6_comma': {
            title: '1/6-comma Meantone',
            history: 'A milder meantone that was proposed as a compromise to allow slightly more modulation while retaining very sweet thirds.',
            vibe: 'Smooth, balanced, colorful.',
            usage: 'Late Baroque, general use for historical repertoire when 1/4 comma is too restrictive.'
        },
        '1/3_comma': {
            title: '1/3-comma Meantone',
            history: 'An extreme meantone temperament favored by Salinas in the 16th century. It narrows fifths drastically to produce pure minor thirds, leaving major thirds notably flat.',
            vibe: 'Dark, intense, very resonant minor chords.',
            usage: 'Specific late Renaissance vocal or organ music focusing heavily on minor tonalities where pure minor thirds are desired.'
        },
        'werckmeister_iii': {
            title: 'Werckmeister III (1691)',
            history: 'A famous well temperament. It tempers only four fifths (by 1/4 comma), leaving the rest pure. This gives each key a unique "color".',
            vibe: 'Nuanced, characterful, expressive.',
            usage: 'J.S. Bach (The Well-Tempered Clavier), Buxtehude. Keys with fewer accidentals are purer, distant keys are more restless.'
        },
        'vallotti': {
            title: 'Vallotti (18th c.)',
            history: 'Invented by Francesco Vallotti, this elegant tuning distributes 1/6 of a Pythagorean comma across the 6 diatonic "white key" fifths, leaving the black keys pure.',
            vibe: 'Symmetrical, pastoral, smooth.',
            usage: 'Extremely popular for modern ensembles playing Baroque music (Handel, Vivaldi). Sits beautifully without being as harsh as older meantones.'
        },
        'kirnberger_iii': {
            title: 'Kirnberger III (1779)',
            history: 'Johann Kirnberger (a student of Bach) theorized this tuning to create mathematically pure C major and G major triads, while keeping distant keys playable.',
            vibe: 'Starkly pure in central keys, intensely colorful in distant keys.',
            usage: 'Transitionary period from the Baroque into the Classical era. Excellent for early Mozart and Haydn.'
        },
        'lehman_bach': {
            title: 'Bach WTC (Lehman 2005)',
            history: 'In 2005, Dr. Bradley Lehman decoded the famous "decorative squiggle" on the title page of Bach\'s Well-Tempered Clavier as literal tuning instructions for the 12 fifths.',
            vibe: 'Complex, sophisticated, highly intentional "key color".',
            usage: 'The perfect modern reconstruction for Bach\'s Well-Tempered Clavier and other high-Baroque contrapuntal works.'
        }
    };

    const data = content[tuning] || content['equal'];

    return (
        <div className={`drawer-container hardware-bezel ${isCollapsed ? 'collapsed' : ''}`}>
            {/* Phase 5: Title and Toggle Inline */}
            <h2
                className="panel-title drawer-inline-title"
                onClick={() => setIsCollapsed(!isCollapsed)}
                style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
                <span>{data.title}</span>
                <span className="drawer-toggle-icon" style={{ fontSize: '0.8rem' }}>{isCollapsed ? '▼' : '▲'}</span>
            </h2>

            <div className="educational-content text-gold">
                <div className="info-block">
                    <h3>History & Theory</h3>
                    <p>{data.history}</p>
                </div>
                <div className="info-block">
                    <h3>Sonic Character</h3>
                    <p>{data.vibe}</p>
                </div>
                <div className="info-block" style={{ gridColumn: '1 / -1' }}>
                    <h3>Practical Usage</h3>
                    <p>{data.usage}</p>
                </div>
            </div>
        </div>
    );
}

export default EducationalDrawer;
