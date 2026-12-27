import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomePage } from '../../HomePage';
import { getRecent, saveRecent, suggestTool, takePaste } from '@/lib/handoff';

const show = () => render(<MemoryRouter><HomePage /></MemoryRouter>);

describe('HomePage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('opens on a paste box with every tool', () => {
    show();
    expect(screen.getByLabelText(/Paste something messy/)).toBeInTheDocument();
    for (const name of ['Beautify', 'Format', 'Tabulate', 'Reader', 'Code Beautifier']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getByText(/TheCodeGalaxy/)).toBeInTheDocument();
  });

  it('marks the best fit and hands the text over', () => {
    show();
    fireEvent.change(screen.getByLabelText(/Paste something messy/), { target: { value: '{"a":1}' } });
    expect(screen.getByText('Best fit').closest('button')).toHaveTextContent('Format');
    fireEvent.click(screen.getByText('Best fit'));
    expect(takePaste()).toBe('{"a":1}');
  });

  it('guesses the tool from the text', () => {
    expect(suggestTool('a,b,c\n1,2,3')).toBe('/tabulate');
    expect(suggestTool('const x = 1;\nfunction y() {}')).toBe('/code-beautifier');
    expect(suggestTool('call mom, then buy milk')).toBe('/beautify');
  });

  it('keeps the last five results and clears them', () => {
    for (let i = 1; i <= 7; i++) saveRecent('Beautify', `result ${i}`);
    saveRecent('Beautify', 'result 7');
    expect(getRecent().map((r) => r.text)).toEqual([7, 6, 5, 4, 3].map((i) => `result ${i}`));
    show();
    fireEvent.click(screen.getByText('Clear'));
    expect(getRecent()).toEqual([]);
  });
});
