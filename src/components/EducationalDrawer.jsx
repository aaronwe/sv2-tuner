import React from 'react';

export default function EducationalDrawer({ tuning }) {
    const content = {
        'equal': {
            title: 'Equal Temperament',
            history: 'The modern standard. Every semitone is exactly 100 cents. All keys are equally out of tune, allowing unrestricted modulation.',
            vibe: 'Neutral, modern, democratic.',
            usage: 'Pop, jazz, modern classical. Use whenever complex modulation to distant keys is required.'
        },
        'pythagorean': {
            title: 'Pythagorean Tuning',
            history: 'Based on pure 3:2 perfect fifths. The resulting major thirds are extremely sharp (Ditone).',
            vibe: 'Bright, hollow, medieval, tense.',
            usage: 'Early music (Medieval, Ars Nova), modal music. Great for emphasizing open fifths.'
        },
        '1/4_comma': {
            title: 'Quarter-comma Meantone',
            history: 'Sacrifices the perfect fifth to create stunningly pure major thirds. The standard tuning of the Renaissance and early Baroque.',
            vibe: 'Warm, resonant, grounded, sweet.',
            usage: 'Renaissance vocal music, early Baroque keyboard works (Frescobaldi, Froberger). Stay close to the tonal center.'
        },
        '1/6_comma': {
            title: '1/6-comma Meantone',
            history: 'A milder meantone that was proposed as a compromise to allow slightly more modulation while retaining very sweet thirds.',
            vibe: 'Smooth, balanced, colorful.',
            usage: 'Late Baroque, general use for historical repertoire when 1/4 comma is too restrictive.'
        },
        'werckmeister_iii': {
            title: 'Werckmeister III',
            history: 'A famous well temperament. It tempers only four fifths (by 1/4 comma), leaving the rest pure. This gives each key a unique "color".',
            vibe: 'Nuanced, characterful, expressive.',
            usage: 'J.S. Bach (The Well-Tempered Clavier), Buxtehude. Keys with fewer accidentals are purer, distant keys are more restless.'
        }
    };

    const data = content[tuning] || content['equal'];

    return (
        <div className="educational-content text-gold">
            <h2 className="panel-title">{data.title}</h2>
            <div className="info-block">
                <h3>History & Theory</h3>
                <p>{data.history}</p>
            </div>
            <div className="info-block">
                <h3>Sonic Character</h3>
                <p>{data.vibe}</p>
            </div>
            <div className="info-block">
                <h3>Practical Usage</h3>
                <p>{data.usage}</p>
            </div>
        </div>
    );
}
