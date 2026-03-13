# KORG SV-2 TUNER

A web-based historical tuning and temperament engine for the Korg SV-2 digital piano, [hosted on GitHub Pages](https://aaronwe.github.io/sv2-tuner/).

## Overview
The Korg SV-2 is an incredible stage piano, but assigning custom tunings via the official editor can be a tedious process of manually calculating and inputting cents offsets for every single key.

**KORG SV-2 TUNER** solves this by providing a one-click Web MIDI interface that instantly computes and transmits mathematically-modeled historical tunings directly to your instrument.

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

## I don't have an SV-2. Will this work on my keyboard?
Who knows! This uses the SV-2's specific MIDI SysEx messages to transmit tuning data. Other keyboards may require different messages. If you have a MIDI spec sheet for your keyboard, a coding agent should be able to read it and generate the appropriate SysEx messages. Feel free to open a pull request. If there's enough interest, building a v2 with support for multiple keyboards could be a fun project.

## License
This project is licensed under the MIT License - see the `LICENSE` file for details.

## Credits
*   **Direction & Concept:** Aaron Weiss
*   **Code Author:** Antigravity (AI System generated via Google Deepmind)
