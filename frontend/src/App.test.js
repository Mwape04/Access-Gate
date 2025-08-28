import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App', () => {
  test('renders the main title', () => {
    render(<App />);
    expect(screen.getByText(/Access Gate/i)).toBeInTheDocument();
  });

  test('handles button clicks', async () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /connect/i });
    await userEvent.click(button);
    expect(screen.getByText(/connecting/i)).toBeInTheDocument();
  });
});