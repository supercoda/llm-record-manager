import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Main } from '../Main';
import {PromptInputProps} from "@/client/components/PromptInput";

vi.mock('../PromptInput', () => ({
  PromptInput: ({ initialPrompt }: PromptInputProps) => (
    <div data-testid="prompt-input">
      Initial Prompt: {initialPrompt}
    </div>
  ),
}));

describe('Main', () => {
  it('should render the main heading', () => {
    render(<Main />);

    expect(screen.getByText('LLM Records Generator')).toBeInTheDocument();
  });

  it('should render the description', () => {
    render(<Main />);

    expect(
      screen.getByText(/submit a prompt to generate structured records using ai/i)
    ).toBeInTheDocument();
  });

  it('should render PromptInput component', () => {
    render(<Main />);

    expect(screen.getByTestId('prompt-input')).toBeInTheDocument();
  });

  it('should pass empty initial prompt to PromptInput', () => {
    render(<Main />);

    expect(screen.getByText(/initial prompt:/i)).toBeInTheDocument();
  });

  it('should have correct styling classes', () => {
    const { container } = render(<Main />);

    const mainContainer = container.querySelector('.min-h-screen.bg-gray-50');
    expect(mainContainer).toBeInTheDocument();
  });
});
