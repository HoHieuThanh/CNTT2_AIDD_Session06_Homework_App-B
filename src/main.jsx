import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

const blank = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};
const formatDate = (iso) => iso ? iso.split('-').reverse().join('/') : '';
function App() {
  const [page, setPage] = useState('book');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(blank);
  const [message, setMessage] = useState('');
  const refresh = async () => {
    const [r, b] = await Promise.all([fetch('/api/rooms'), fetch('/api/bookings?owner=Nam')]);
    setRooms(await r.json()); setBookings(await b.json());
  };
  useEffect(() => { refresh(); }, []);
  const field = (key) => ({value: form[key], onChange: (e) => setForm({...form, [key]: e.target.value})});
  const bookRoom = (id) => { setForm({...form, roomId: String(id)}); setPage('book'); };
  const submit = async (e) => {
    e.preventDefault();
    const r = await fetch('/api/bookings', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(form)});
    const result = await r.json(); setMessage(r.ok ? 'Đã đặt phòng thành công.' : result.error); if (r.ok) { setForm({...form, title: ''}); await refresh(); }
  };
  const cancel = async (booking) => {
    if (!window.confirm(`Bạn có chắc muốn hủy lịch “${booking.title}” không?`)) return;
    const r = await fetch(`/api/bookings/${booking.id}`, {method: 'PATCH', headers: {'content-type': 'application/json'}, body: JSON.stringify({status: 'cancelled'})});
    setMessage(r.ok ? 'Lịch đã được hủy.' : 'Không thể hủy lịch.'); await refresh();
  };
  return <>
    <header><div className="brand">Đặt phòng họp</div><nav aria-label="Điều hướng chính">
      {[['book', 'Đặt phòng'], ['rooms', 'Phòng họp'], ['mine', 'Lịch của tôi']].map(([id, title]) => <button key={id} className={page === id ? 'active' : ''} aria-current={page === id ? 'page' : undefined} onClick={() => {setPage(id); setMessage('');}}>{title}</button>)}
    </nav></header>
    <main>
      {page === 'book' && <section><h1>Đặt phòng họp</h1><form onSubmit={submit}>
        <label>Phòng<select {...field('roomId')}>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.capacity} người</option>)}</select></label>
        <label>Nội dung cuộc họp<input required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} /></label>
        <label>Ngày<input required type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} /><span className="hint">Ngày đã chọn: {formatDate(form.date)}</span></label>
        <div className="times"><label>Từ<input required type="time" {...field('startTime')} /></label><label>Đến<input required type="time" {...field('endTime')} /></label></div>
        <button className="primary">Đặt phòng</button>{message && <p className="notice" role="status">{message}</p>}
      </form></section>}
      {page === 'rooms' && <section><h1>Phòng họp</h1><label className="date-filter">Ngày<input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} /><span className="hint">{formatDate(form.date)}</span></label><div className="cards">{rooms.map((r) => {
        const dayBookings = bookings.filter((b) => b.room_id === r.id && b.date === form.date && b.status !== 'cancelled');
        return <article className="card" key={r.id}><h2>{r.name}</h2><p>Sức chứa: {r.capacity} người</p><p>{dayBookings.length ? dayBookings.map((b) => `${b.start_time}–${b.end_time} đã đặt`).join(' · ') : 'Còn trống cả ngày'}</p><button className="primary" onClick={() => bookRoom(r.id)}>Đặt phòng này</button></article>;
      })}</div></section>}
      {page === 'mine' && <section><h1>Lịch của tôi</h1><div className="cards">{bookings.map((b) => <article className="card booking" key={b.id}><h2>{b.title}</h2><p>{b.roomName}</p><p>{formatDate(b.date)} · {b.start_time}–{b.end_time}</p><span className={`badge ${b.status === 'cancelled' ? 'cancelled' : ''}`}>{b.status === 'cancelled' ? 'Đã hủy' : 'Đã đặt'}</span>{b.status !== 'cancelled' && <button className="outline" onClick={() => cancel(b)}>Hủy lịch</button>}</article>)}</div>{bookings.length === 0 && <p>Chưa có lịch đặt.</p>}{message && <p className="notice" role="status">{message}</p>}</section>}
    </main>
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
