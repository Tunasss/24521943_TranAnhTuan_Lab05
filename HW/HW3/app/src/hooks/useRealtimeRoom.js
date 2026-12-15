import { useEffect } from 'react';
import Pusher from 'pusher-js';

let pusherFactory = (key, options) => new Pusher(key, options);

export function setPusherFactoryForTests(factory) {
  pusherFactory = factory || ((key, options) => new Pusher(key, options));
}

export function useRealtimeRoom(roomId, dispatch) {
  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER || 'ap1';

    if (!roomId || !key) {
      return undefined;
    }

    const channelName = `room-${roomId}`;
    const pusher = pusherFactory(key, { cluster, forceTLS: true });
    const channel = pusher.subscribe(channelName);

    channel.bind('chat-message', (message) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: message });
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]);
}

export default useRealtimeRoom;
