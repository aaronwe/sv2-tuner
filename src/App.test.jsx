import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App';

// Mock scrollIntoView which is not implemented in jsdom
window.HTMLElement.prototype.scrollIntoView = vi.fn();

describe('SV-2 Tuner App UI Integration', () => {
    let mockMidiAccess;

    // Mock the Web MIDI API
    const mockPort = {
        id: 'port-2', // Changed to port-2 to match the original KORG SV-2 entry
        name: 'KORG SV-2',
        manufacturer: 'KORG INC.',
        state: 'connected',
        type: 'output',
        send: vi.fn(),
    };

    beforeEach(() => {
        // Mock the Web MIDI API
        mockMidiAccess = {
            outputs: new Map([
                ['port-1', { id: 'port-1', name: 'UMC404HD', state: 'connected', send: vi.fn() }],
                [mockPort.id, mockPort] // Use the mockPort here
            ]),
            inputs: new Map([
                ['in-1', { id: 'in-1', name: 'UMC404HD', state: 'connected', onmidimessage: null }],
                ['in-2', { id: 'in-2', name: 'KORG SV-2', state: 'connected', onmidimessage: null }]
            ]),
            onstatechange: null
        };

        global.navigator.requestMIDIAccess = vi.fn().mockResolvedValue(mockMidiAccess);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });
    it('renders the application title and Tuning Selector', async () => {
        render(<App />);
        expect(screen.getByText(/KORG SV-2 TUNER/i)).toBeInTheDocument();
    });

    it('renders the Circle of Fifths visualization', async () => {
        render(<App />);
        // There should be an SVG or an element indicating the circle of fifths
        const circleViewer = screen.getByTestId('circle-of-fifths');
        expect(circleViewer).toBeInTheDocument();
    });

    it('allows the user to select a tuning and updates the state', async () => {
        await act(async () => { render(<App />); });
        
        const tuningSelect = screen.getByLabelText(/Temperament/i);
        
        await act(async () => {
             fireEvent.change(tuningSelect, { target: { value: '1/4_comma' } });
        });

        // The educational drawer or title should reflect the selected tuning
        expect(screen.getAllByText(/1\/4-comma Meantone/i).length).toBeGreaterThan(0);
    });

    it('disables rootNote and wolfInterval selectors when Equal Temperament is selected', async () => {
        await act(async () => { render(<App />); });
        
        const rootSelect = screen.getByLabelText(/Tonal Center/i);
        const wolfSelect = screen.getByLabelText(/Wolf Interval/i);

        expect(rootSelect).toBeDisabled();
        expect(wolfSelect).toBeDisabled();

        // Change to Pythagorean, they should be enabled
        const tuningSelect = screen.getByLabelText(/Temperament/i);
        await act(async () => {
            fireEvent.change(tuningSelect, { target: { value: 'pythagorean' } });
        });

        expect(rootSelect).not.toBeDisabled();
        expect(wolfSelect).not.toBeDisabled();
    });

    it('updates the root note when clicking a node on the Circle of Fifths', async () => {
        await act(async () => { render(<App />); });
        
        // First switch out of Equal temperament so we can see the root select change
        const tuningSelect = screen.getByLabelText(/Temperament/i);
        await act(async () => {
            fireEvent.change(tuningSelect, { target: { value: '1/4_comma' } });
        });

        const dNodeTexts = screen.getAllByText('D');
        const dNodeText = dNodeTexts.find(node => !node.tagName || node.tagName.toLowerCase() !== 'option');
        const dNodeGroup = dNodeText.closest('.circle-node');
        
        await act(async () => {
            fireEvent.click(dNodeGroup);
        });

        const rootSelect = screen.getByLabelText(/Tonal Center/i);
        expect(rootSelect.value).toBe('D');
    });

    it('populates the save name input based on the current tuning', async () => {
        await act(async () => { render(<App />); });
        
        const saveNameInput = screen.getByLabelText(/Scale Name/i);
        expect(saveNameInput.value).toBe('Equal Temp');

        const tuningSelect = screen.getByLabelText(/Temperament/i);
        await act(async () => {
            fireEvent.change(tuningSelect, { target: { value: 'pythagorean' } });
        });

        expect(saveNameInput.value).toBe('Pythag C'); // Default root is C
    });

    it('initializes MIDI on mount and auto-selects the SV-2 if present', async () => {
        render(<App />);
        
        // Wait for NASA/MIDI to connect and state to update
        await waitFor(() => {
            expect(global.navigator.requestMIDIAccess).toHaveBeenCalledWith({ sysex: true });
            
            // The status light should turn 'on'
            const statusLight = screen.getByTestId('status-light');
            expect(statusLight.className).toContain('on');
        });
    });

    it('shows the MIDI selector modal when the status light is clicked', async () => {
        await act(async () => { render(<App />); });

        // Wait to load ports
        await waitFor(() => expect(global.navigator.requestMIDIAccess).toHaveBeenCalled());

        const statusLight = screen.getByTestId('status-light');
        await act(async () => {
             fireEvent.click(statusLight);
        });

        // Expect the modal to show our mocked output names
        expect(screen.getByText('Select MIDI Output')).toBeInTheDocument();
        expect(screen.getByText('UMC404HD')).toBeInTheDocument();
        expect(screen.getByText('KORG SV-2')).toBeInTheDocument();
    });

    it('allows selecting a different MIDI port and closes the modal', async () => {
        await act(async () => { render(<App />); });

        await waitFor(() => expect(global.navigator.requestMIDIAccess).toHaveBeenCalled());

        // Open modal
        const statusLight = screen.getByTestId('status-light');
        await act(async () => { fireEvent.click(statusLight); });

        // Select the UMC404HD
        const alternatePort = screen.getByText('UMC404HD');
        await act(async () => { fireEvent.click(alternatePort); });

        // Modal should be gone or closed
        await waitFor(() => {
            expect(screen.queryByText('Select MIDI Output')).not.toBeInTheDocument();
        });
    });

    it('executes the save sequence without crashing', async () => {
        await act(async () => { render(<App />); });
        await waitFor(() => expect(global.navigator.requestMIDIAccess).toHaveBeenCalled());

        const saveButton = screen.getByText('Save', { selector: 'button.save-btn' });
        
        await act(async () => {
             fireEvent.click(saveButton);
        });
        
        // If it didn't crash on undefined imports, we are good.
        expect(saveButton).toBeInTheDocument();
    });
});
