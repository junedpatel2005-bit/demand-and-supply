import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

vi.mock('../RoadmapCanvas', () => ({
  RoadmapCanvas: ({
    onSelectMilestone,
  }: {
    onSelectMilestone: (id: string | null) => void;
  }) => (
    <div data-testid="mock-3d-canvas">
      <button
        type="button"
        onClick={() => {
          onSelectMilestone('m-04-inventory-feeds');
        }}
      >
        Pick M-04
      </button>
    </div>
  ),
}));

describe('Demand & Supply 3D Roadmap App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders guide by default, readiness preview, and full step details when selected', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Demand & Supply', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('3 of 12 done')).toBeInTheDocument();
    expect(screen.getByText('Sign-Up Open')).toBeInTheDocument();
    expect(
      screen.getByLabelText('How this 3D roadmap works'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText('Pick M-04'));

    const inspector = screen.getByLabelText('Details for Live Stock Updates');
    expect(inspector).toBeInTheDocument();
    expect(within(inspector).getByText('Why this step matters')).toBeInTheDocument();
    expect(within(inspector).getByText('How it works')).toBeInTheDocument();
    expect(within(inspector).getByText('What is included')).toBeInTheDocument();
    expect(within(inspector).getByText('Watch out for')).toBeInTheDocument();

    fireEvent.click(within(inspector).getByRole('button', { name: 'Done' }));
    expect(screen.getByText('4 of 12 done')).toBeInTheDocument();
    expect(screen.getByText('Live Stock Sync')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(screen.getByText('3 of 12 done')).toBeInTheDocument();
  });

  it('allows adding a custom task and saving personal notes on a step', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Pick M-04'));
    const inspector = screen.getByLabelText('Details for Live Stock Updates');

    const taskInput = within(inspector).getByLabelText('Add custom task');
    fireEvent.change(taskInput, { target: { value: 'Check warehouse barcode scanner' } });
    fireEvent.submit(taskInput.closest('form') as HTMLFormElement);

    expect(
      within(inspector).getByText('Check warehouse barcode scanner'),
    ).toBeInTheDocument();

    const notesArea = within(inspector).getByLabelText('Your notes for this step');
    fireEvent.change(notesArea, { target: { value: 'Confirm CSV template with team' } });
    expect(notesArea).toHaveValue('Confirm CSV template with team');

    fireEvent.click(
      within(inspector).getByLabelText('Remove task Check warehouse barcode scanner'),
    );
    expect(
      within(inspector).queryByText('Check warehouse barcode scanner'),
    ).not.toBeInTheDocument();
  });

  it('filters milestones via the sidebar search box and auto-runs steps 1 by 1 with details', () => {
    render(<App />);

    const searchInput = screen.getByLabelText('Search roadmap milestones');
    fireEvent.change(searchInput, { target: { value: 'Safe Payments' } });

    expect(screen.getByText('Safe Payments & Tracking')).toBeInTheDocument();
    expect(screen.queryByText('Product List & Database')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /Play all steps 1 by 1/i }));

    expect(
      screen.getByLabelText('Details for Product List & Database'),
    ).toBeInTheDocument();
    expect(screen.getByText('Auto-playing step 1 of 12')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3500);
    });

    expect(
      screen.getByLabelText('Details for User Login & Roles'),
    ).toBeInTheDocument();
    expect(screen.getByText('Auto-playing step 2 of 12')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Pause auto tour/i }));
    expect(screen.queryByText(/Auto-playing step/i)).not.toBeInTheDocument();
  });
});
