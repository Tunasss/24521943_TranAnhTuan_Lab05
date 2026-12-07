import { useEffect, useRef } from 'react';
import { getCurrentIdToken } from '../lib/firebase';

export const SEND_SUPPORT_TOOL_NAME = 'sendSupportMessage';

const ROOM_ID_PATTERN = /^[a-z0-9-]+$/i;
const MAX_ROOM_LENGTH = 64;
const MAX_MESSAGE_LENGTH = 500;

export function validateSupportMessageInput(params) {
  const roomId = typeof params?.roomId === 'string' ? params.roomId.trim() : '';
  const rawMessage =
    typeof params?.message === 'string'
      ? params.message
      : typeof params?.messageContent === 'string'
        ? params.messageContent
        : '';
  const message = rawMessage.trim();

  if (!roomId || roomId.length > MAX_ROOM_LENGTH || !ROOM_ID_PATTERN.test(roomId)) {
    throw new Error('Invalid roomId: must be a non-empty alphanumeric slug (max 64 chars)');
  }

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    throw new Error('Invalid message: must be between 1 and 500 characters');
  }

  return { roomId, message };
}

export function useWebMcpChatTools({
  apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001',
  getToken = getCurrentIdToken,
  onMessageSent,
  enabled = true,
} = {}) {
  const configRef = useRef({ apiBaseUrl, getToken, onMessageSent });

  useEffect(() => {
    configRef.current = { apiBaseUrl, getToken, onMessageSent };
  }, [apiBaseUrl, getToken, onMessageSent]);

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
      name: SEND_SUPPORT_TOOL_NAME,
      description: 'Post a verified community appeal message to a public chat room (requires human consent)',
      parameters: {
        type: 'object',
        required: ['roomId', 'message'],
        properties: {
          roomId: {
            type: 'string',
            minLength: 1,
            maxLength: MAX_ROOM_LENGTH,
          },
          message: {
            type: 'string',
            minLength: 1,
            maxLength: MAX_MESSAGE_LENGTH,
          },
        },
      },
      readOnlyHint: false,
      execute: async (params, client) => {
        const { roomId, message } = validateSupportMessageInput(params);

        if (!client || typeof client.requestUserInteraction !== 'function') {
          throw new Error('Consent gate unavailable: client.requestUserInteraction is required');
        }

        const interactionResult = await client.requestUserInteraction({
          type: 'confirm',
          reason: `Confirm posting message to public room-${roomId}`,
          prompt: `Post public appeal to room-${roomId}: "${message}"?`,
        });

        const approved =
          typeof interactionResult === 'boolean'
            ? interactionResult
            : Boolean(interactionResult?.approved ?? interactionResult?.confirmed);

        if (!approved) {
          throw new Error('Action canceled by user');
        }

        const token = await configRef.current.getToken?.();
        const headers = { 'Content-Type': 'application/json' };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${configRef.current.apiBaseUrl}/api/messages`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            roomId,
            text: message,
            role: 'agent-assisted',
          }),
        });

        if (!response.ok) {
          const errBody = await response.json().catch(() => ({}));
          throw new Error(errBody.error || `API rejected message with HTTP ${response.status}`);
        }

        const saved = await response.json();
        configRef.current.onMessageSent?.(saved);
        return saved;
      },
    });

    return () => {
      if (typeof modelContext.unregisterTool === 'function') {
        modelContext.unregisterTool(SEND_SUPPORT_TOOL_NAME);
      }
    };
  }, [enabled]);
}
