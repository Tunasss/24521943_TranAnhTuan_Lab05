import { ROOMS } from '../context/chatReducer';

export function RoomList({ activeRoomId, onSelectRoom }) {
  return (
    <nav aria-label="Chat rooms" className="room-list-nav">
      <h2 className="room-list-title">Rooms</h2>
      <ul className="room-list">
        {ROOMS.map((room) => {
          const isActive = room.id === activeRoomId;
          return (
            <li key={room.id}>
              <button
                type="button"
                className={isActive ? 'room-btn active' : 'room-btn'}
                aria-pressed={isActive}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => onSelectRoom(room.id)}
              >
                {room.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default RoomList;
