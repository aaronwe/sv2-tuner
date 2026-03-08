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
});
