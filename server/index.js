import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    return send(response, 200, db.prepare(`SELECT bookings.*, rooms.name AS roomName FROM bookings JOIN rooms ON rooms.id = bookings.room_id WHERE owner = ? ORDER BY date, start_time`).all(url.searchParams.get('owner') || 'Nam'));
  }
  if (request.method === 'PATCH' && /^\/api\/bookings\/\d+$/.test(url.pathname)) {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {status} = JSON.parse(raw);
    if (status !== 'cancelled') return send(response, 400, {error: 'Trạng thái không hợp lệ'});
    const result = db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status != 'cancelled'").run(Number(url.pathname.split('/').pop()));
    return send(response, result.changes ? 200 : 404, {ok: Boolean(result.changes)});
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {roomId, owner, title, date, startTime, endTime} = JSON.parse(raw);
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
