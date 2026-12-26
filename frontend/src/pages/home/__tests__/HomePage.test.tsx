import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HomePage } from '../../HomePage';

function renderWithRouter() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  it('renders hero section', () => {
    renderWithRouter();
    expect(screen.getByText('Make It Pretty')).toBeInTheDocument();
    expect(screen.getByText('No Account')).toBeInTheDocument();
    expect(screen.getByText('No AI')).toBeInTheDocument();
    expect(screen.getByText('Nothing Stored')).toBeInTheDocument();
  });

  it('renders all workspace cards', () => {
    renderWithRouter();
    expect(screen.getByText('Beautify')).toBeInTheDocument();
    expect(screen.getByText('Format')).toBeInTheDocument();
    expect(screen.getByText('Tabulate')).toBeInTheDocument();
    expect(screen.getByText('Reader')).toBeInTheDocument();
    expect(screen.getByText('Code Beautifier')).toBeInTheDocument();
  });

  it('renders footer', () => {
    renderWithRouter();
    expect(screen.getByText(/TheCodeGalaxy/)).toBeInTheDocument();
  });
});
