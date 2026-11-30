import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { AudioEngine } from './audio/AudioEngine';
import { RadioProvider } from './state/RadioContext';
import { createAppStore } from './state/store';
import { memoryStore } from './storage/persistence';

function setup() {
  const store = createAppStore(memoryStore());
  render(
    <RadioProvider store={store} audio={new AudioEngine()}>
      <App />
    </RadioProvider>,
  );
  return { store, user: userEvent.setup({ delay: null }) };
}

async function tuneTo(user: ReturnType<typeof userEvent.setup>, f: string) {
  await user.type(screen.getByLabelText(/direct entry/i), f);
  await user.click(screen.getByRole('button', { name: 'GO' }));
}

describe('The Last Radio UI (integration)', () => {
  it('shows standby, then locks, logs and decodes the first clue', async () => {
    const { user, store } = setup();
    expect(screen.getByText('STANDBY')).toBeInTheDocument();
    expect(screen.getByText(/receiver off/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /power on/i }));
    expect(screen.getByText(/no signal/i)).toBeInTheDocument();

    await tuneTo(user, '7.125');
    expect(await screen.findByText(/LOCK LNTN/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /station lantern/i })).toBeInTheDocument();
    await waitFor(() => expect(Object.keys(store.getState().discovered)).toContain('t-lantern'));

    // 11.430 is veiled before decoding.
    await tuneTo(user, '11.43');
    expect(await screen.findByText(/buried carrier/i)).toBeInTheDocument();

    await tuneTo(user, '7.125');
    await user.click(await screen.findByRole('button', { name: /open decoder/i }));
    const bench = screen.getByRole('region', { name: /decoder workbench/i });

    // Wrong answer first.
    await user.type(within(bench).getByLabelText(/your decode/i), 'NOPE');
    await user.click(within(bench).getByRole('button', { name: /transmit/i }));
    expect(await within(bench).findByRole('alert')).toHaveTextContent(/not quite/i);

    // Use the pad for the first letter to exercise it, then type the full answer.
    await user.click(within(bench).getByRole('button', { name: 'Dot' }));
    await user.click(within(bench).getByRole('button', { name: 'Dash' }));
    expect(within(bench).getByTestId('pad-decoded')).toHaveTextContent('= A');

    const input = within(bench).getByLabelText(/your decode/i);
    await user.clear(input);
    await user.type(input, 'light 11.430');
    await user.click(within(bench).getByRole('button', { name: /transmit/i }));
    expect(await within(bench).findByText(/DECODED: LIGHT 11.430/)).toBeInTheDocument();
    expect(store.getState().solved).toContain('t-lantern');

    // Follow the lead.
    await user.click(within(bench).getByRole('button', { name: /tune to the lead/i }));
    expect(await screen.findByText(/LOCK SKR/)).toBeInTheDocument();
    await waitFor(() => expect(store.getState().discovered['t-skerrow']).toBeDefined());

    // Archive lists both discoveries.
    await user.click(screen.getByRole('tab', { name: /archive/i }));
    const list = screen.getByRole('list', { name: /discovered transmissions/i });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
  }, 30000);

  it('rejects out-of-range direct entry', async () => {
    const { user } = setup();
    await tuneTo(user, '45');
    expect(screen.getByRole('alert')).toHaveTextContent(/0 to 30/);
  });
});

