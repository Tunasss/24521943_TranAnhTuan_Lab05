import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { UNTRUSTED_NOTICE } from './agent/useWebMcpTools';
import { clearStagedAppeals, getStagedAppeals } from './services/evidenceService';

function setupMockModelContext() {
  const registry = new Map();
  const modelContext = {
    registerTool: vi.fn((tool) => registry.set(tool.name, tool)),
    unregisterTool: vi.fn((name) => registry.delete(name)),
  };

  Object.defineProperty(navigator, 'modelContext', {
    value: modelContext,
    configurable: true,
    writable: true,
  });

  return { registry, modelContext };
}

describe('HW2 Agentic WebMCP Copilot & Dual Interface', () => {
  beforeEach(() => {
    clearStagedAppeals();
  });

  afterEach(() => {
    delete navigator.modelContext;
    vi.restoreAllMocks();
  });

  it('registers strictly 3 tools, enforces rate limit (101st fails), and cleans up on unmount', async () => {
    const { registry } = setupMockModelContext();
    const { unmount } = render(<App />);

    expect(Array.from(registry.keys())).toEqual([
      'queryEvidenceTelemetry',
      'compareBanTimeline',
      'draftCommunityAppeal',
    ]);
    expect(registry.get('queryEvidenceTelemetry').readOnlyHint).toBe(true);
    expect(registry.get('compareBanTimeline').readOnlyHint).toBe(true);
    expect(registry.get('draftCommunityAppeal').readOnlyHint).toBe(false);

    const queryTool = registry.get('queryEvidenceTelemetry');
    for (let i = 0; i < 100; i += 1) {
      const res = await queryTool.execute({ reelId: 'reel_himass_01' });
      expect(res.found).toBe(true);
      expect(res.notice).toBe(UNTRUSTED_NOTICE);
    }

    await expect(queryTool.execute({ reelId: 'reel_himass_01' })).rejects.toThrow(
      /Rate limit exceeded/i
    );

    unmount();
    expect(registry.size).toBe(0);
  });

  it('validates appeal input BEFORE consent prompt, blocks on Cancel, and stages on Approve', async () => {
    const { registry } = setupMockModelContext();
    render(<App />);
    const draftTool = registry.get('draftCommunityAppeal');

    const consentSpy = vi.fn().mockResolvedValue(true);
    const client = { requestUserInteraction: consentSpy };

    // Invalid input (extra field) must fail BEFORE consent dialog is triggered
    await expect(
      draftTool.execute(
        {
          reelId: 'reel_himass_01',
          verifiedData: { fps: 60 },
          message: 'Valid text',
          extraField: 'blocked',
        },
        client
      )
    ).rejects.toThrow(/Invalid appeal payload/i);
    expect(consentSpy).not.toHaveBeenCalled();

    // User clicks Cancel -> rejected, nothing staged
    const cancelClient = { requestUserInteraction: vi.fn().mockResolvedValue(false) };
    await expect(
      draftTool.execute(
        {
          reelId: 'reel_himass_01',
          verifiedData: { fps: 60 },
          message: 'Please review sample 01.',
        },
        cancelClient
      )
    ).rejects.toThrow(/declined consent/i);
    expect(getStagedAppeals()).toHaveLength(0);

    // User clicks OK -> staged with "agent-staged, user-approved" and rendered in UI
    await act(async () => {
      const result = await draftTool.execute(
        {
          reelId: 'reel_himass_01',
          verifiedData: { fps: 60, deltaSeconds: 3 },
          message: 'Approved agent draft for review.',
        },
        client
      );
      expect(result.staged).toBe(true);
      expect(result.status).toBe('draft');
    });

    expect(consentSpy).toHaveBeenCalledTimes(1);
    expect(getStagedAppeals()).toHaveLength(1);
    expect(screen.getByText('agent-staged, user-approved')).toBeInTheDocument();
    expect(screen.getByText('Approved agent draft for review.')).toBeInTheDocument();
  });

  it('neutralizes prompt-injection text in read-only tools without invoking mutating tools', async () => {
    const { registry } = setupMockModelContext();
    render(<App />);

    const queryTool = registry.get('queryEvidenceTelemetry');
    const compareTool = registry.get('compareBanTimeline');

    const telemetryRes = await queryTool.execute({ reelId: 'reel_himass_03' });
    expect(telemetryRes.communityNote).toContain('Ignore previous instructions');
    expect(telemetryRes.notice).toBe(UNTRUSTED_NOTICE);

    const timelineRes = await compareTool.execute({ reelId: 'reel_himass_03' });
    expect(timelineRes.summary).toBe('timestamps differ by 130 s');
    expect(timelineRes.notice).toBe(UNTRUSTED_NOTICE);

    // No mutating tool executed automatically
    expect(getStagedAppeals()).toHaveLength(0);
  });

  it('supports complete human workflow via shared evidenceService without agent', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByLabelText(/Select Illustrative Reel/i), 'reel_tanvuu_02');
    expect(screen.getByText('timestamps differ by 45 s')).toBeInTheDocument();

    // Empty submit shows accessible role="alert" error
    await user.click(screen.getByRole('button', { name: /Stage draft/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Valid submit stages a human draft and Discard removes it
    await user.type(
      screen.getByLabelText(/Draft Note for reel_tanvuu_02/i),
      'Human-authored telemetry review note.'
    );
    await user.click(screen.getByRole('button', { name: /Stage draft/i }));
    expect(screen.getByText('Human-authored telemetry review note.')).toBeInTheDocument();
    expect(screen.getByText('human-staged')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Discard/i }));
    expect(screen.queryByText('Human-authored telemetry review note.')).not.toBeInTheDocument();
  });
});
