export const MIN_MINUTES = 15;
export const DEFAULT_MAX_MINUTES = 120;
export const TRAINING_MAX_MINUTES = 240;

const ROOM_MAX_MINUTES = {
  'Phòng Mai': TRAINING_MAX_MINUTES,
};

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Trả về giới hạn thời lượng tối đa (tính bằng phút) theo tên phòng.
 */
export function getMaxMinutes(roomName) {
  return ROOM_MAX_MINUTES[roomName] ?? DEFAULT_MAX_MINUTES;
}

/**
 * Kiểm tra thời lượng lịch họp có nằm trong khoảng cho phép của phòng hay không.
 */
export function checkDuration(startTime, endTime, roomName) {
  const length = toMinutes(endTime) - toMinutes(startTime);
  if (length < MIN_MINUTES) return 'Mỗi lịch cần dài ít nhất 15 phút';
  const maxMinutes = getMaxMinutes(roomName);
  if (length > maxMinutes) {
    return maxMinutes === TRAINING_MAX_MINUTES
      ? 'Phòng Mai dài tối đa 4 giờ'
      : 'Mỗi lịch dài tối đa 2 giờ';
  }
  return null;
}
