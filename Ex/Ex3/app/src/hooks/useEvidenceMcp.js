import { useEffect } from 'react';
import { queryEvidenceClips } from '../data/evidenceClips';

export const EVIDENCE_TOOL_NAME = 'searchEvidenceClips';

export function useEvidenceMcp(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    if (typeof navigator === 'undefined' || !('modelContext' in navigator)) {
      return undefined;
    }

    const modelContext = navigator.modelContext;
    if (!modelContext || typeof modelContext.registerTool !== 'function') {
      return undefined;
    }

    modelContext.registerTool({
      name: EVIDENCE_TOOL_NAME,
      description: 'Query synthetic FPS telemetry and handcam clips by player name',
      parameters: {
        type: 'object',
        properties: {
          player: {
            type: 'string',
            description: 'Optional player tag filter such as Himass or TanVuu',
          },
        },
      },
      readOnlyHint: true,
      execute: async ({ player } = {}) => {
        const matches = queryEvidenceClips(player);
        return {
          count: matches.length,
          clips: matches,
        };
      },
    });

    return () => {
      if (typeof modelContext.unregisterTool === 'function') {
        modelContext.unregisterTool(EVIDENCE_TOOL_NAME);
      }
    };
  }, [enabled]);
}
