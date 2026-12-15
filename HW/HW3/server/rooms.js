export const ROOMS = ['appeal-hub', 'hen-ho'];

export const ROOM_METADATA = [
  { id: 'appeal-hub', label: 'Community Appeal Hub' },
  { id: 'hen-ho', label: 'Hen Ho Nhung Khong Yeu' },
];

export function isValidRoom(roomId) {
  return typeof roomId === 'string' && ROOMS.includes(roomId);
}
