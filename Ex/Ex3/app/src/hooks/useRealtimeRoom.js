import Pusher from 'pusher-js';
import { useEffect, useRef } from 'react';
import { useChatDispatch } from '../context/chatContext';

export const CHAT_EVENT_NAME = 'chat-message';

export function useRealtimeRoom(roomId, options = {}) {
  const dispatch = useChatDispatch();
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    const pusherKey = optionsRef.current.pusherKey ?? import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster =
      optionsRef.current.pusherCluster ?? import.meta.env.VITE_PUSHER_CLUSTER;
    const PusherCtor = optionsRef.current.PusherClient ?? Pusher;

    if (!roomId || !pusherKey) {
      dispatch({
        type: 'SET_STATUS',
        payload: 'Pusher offline (set VITE_PUSHER_KEY in app/.env for live socket)',
      });
      return undefined;
    }

    const channelName = `room-${roomId}`;
    const pusher = new PusherCtor(pusherKey, {
      cluster: pusherCluster || 'ap1',
    });

    const channel = pusher.subscribe(channelName);
    channel.bind(CHAT_EVENT_NAME, (data) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data });
    });

    dispatch({
      type: 'SET_STATUS',
      payload: `Subscribed to ${channelName}`,
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]);
}
