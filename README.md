# KORG SV-2 TUNER

A web-based historical tuning and temperament engine for the Korg SV-2 digital piano.

## Overview
The Korg SV-2 is an incredible stage piano, but assigning custom tunings via the official editor can be a tedious process of manually calculating and inputting cents offsets for every single key.

**KORG SV-2 TUNER** solves this by providing a one-click Web MIDI interface that instantly computes and transmits perfct mathematically-modeled historical tunings directly to your instrument.

## Features
*   **Web MIDI Integration:** Send tuning configurations instantly to your SV-2 over USB.
*   **Dynamic Visualizer:** An interactive Circle of Fifths that visualizes the commas, pure intervals, and wolf tones of your selected tuning.
*   **15-Key Enharmonic Engine:** True transposition across all 15 theoretical key signatures (`Cb` to `C#`). The engine understands the "enharmonic diesis"—meaning `Bb` and `A#` will correctly generate different physical offsets on your keyboard in meantone tunings.
*   **Auto-Wolf Optimization:** If you want to play a flat-VII chord (e.g., Bb major in the key of C) in a meantone temperament, standard wolf placement will destroy the chord. The `Auto` setting dynamically floats the wolf interval to the correct mathematical spot relative to your Tonal Center, ensuring your primary chords are always harmonically pure.

## Included Temperaments
*   **Equal Temperament**
*   **Pythagorean Tuning** (Pure 3:2 fifths)
*   **Meantone Temperaments:** 1/3-comma, 1/4-comma, and 1/6-comma (Pure or highly optimized major thirds)
*   **Well Temperaments:** Werckmeister III (1691), Vallotti (18th c.), Kirnberger III (1779), and Bach WTC (Lehman 2005)

## Local Development
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Run `npm run dev` to start the Vite development server.
4. Open the application in a Web MIDI-compatible browser (e.g., Google Chrome).
5. Ensure your SV-2 is connected via USB and powered on.

*Note: The frontend tests can be executed via `npm test`.*

## License
This project is licensed under the MIT License - see the `LICENSE` file for details.

## Credits
*   **Direction & Concept:** Aaron Weiss
*   **Code Author:** Antigravity (AI System generated via Google Deepmind)
