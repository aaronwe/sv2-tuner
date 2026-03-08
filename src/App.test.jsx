import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('SV-2 Tuner App UI Integration', () => {
    it('renders the application title and Tuning Selector', () => {
        render(<App />);
        expect(screen.getByText(/Korg SV-2 Historical Tuner/i)).toBeInTheDocument();
    });

    it('renders the Circle of Fifths visualization', () => {
        render(<App />);
        // There should be an SVG or an element indicating the circle of fifths
        const circleViewer = screen.getByTestId('circle-of-fifths');
        expect(circleViewer).toBeInTheDocument();
    });

    it('allows the user to select a tuning and updates the state', () => {
        render(<App />);
        const tuningSelect = screen.getByLabelText(/Temperament/i);
        fireEvent.change(tuningSelect, { target: { value: '1/4_comma' } });

        // The educational drawer or title should reflect the selected tuning
        expect(screen.getAllByText(/Quarter-comma Meantone/i).length).toBeGreaterThan(0);
    });

    it('disables rootNote and wolfInterval selectors when Equal Temperament is selected', () => {
        render(<App />); // Default is Equal Temperament
        const rootSelect = screen.getByLabelText(/Tonal Center/i);
        const wolfSelect = screen.getByLabelText(/Wolf Interval/i);

        expect(rootSelect).toBeDisabled();
        expect(wolfSelect).toBeDisabled();

        // Change to Pythagorean, they should be enabled
        const tuningSelect = screen.getByLabelText(/Temperament/i);
        fireEvent.change(tuningSelect, { target: { value: 'pythagorean' } });

        expect(rootSelect).not.toBeDisabled();
        expect(wolfSelect).not.toBeDisabled();
    });

    it('updates the root note when clicking a node on the Circle of Fifths', () => {
        render(<App />);
        // First switch out of Equal temperament so we can see the root select change
        const tuningSelect = screen.getByLabelText(/Temperament/i);
        fireEvent.change(tuningSelect, { target: { value: '1/4_comma' } });

        // Find the node for 'D' on the circle
        const dNode = screen.getByTestId('node-D');
        fireEvent.click(dNode);

        // The Root Note select should now show 'D'
        const rootSelect = screen.getByLabelText(/Tonal Center/i);
        expect(rootSelect.value).toBe('D');
    });

    it('populates the save name input based on the current tuning', () => {
        render(<App />);
        const saveNameInput = screen.getByLabelText(/Scale Name/i);
        expect(saveNameInput.value).toBe('Equal Temp');

        const tuningSelect = screen.getByLabelText(/Temperament/i);
        fireEvent.change(tuningSelect, { target: { value: 'pythagorean' } });

        expect(saveNameInput.value).toBe('Pythag C'); // Default root is C
    });
});
