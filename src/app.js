import http from 'node:http';

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw);
}

function validateBooking({ room, date, start, end }, now) {
  if (!room || !date || !start || !end || start >= end) {
    return 'Thời gian đặt phòng không hợp lệ';
  }
  if (`${date}T${start}` < now()) {
    return 'Không thể đặt phòng trong quá khứ';
  }
  return null;
}

// now: hàm trả về thời điểm hiện tại, dạng 'YYYY-MM-DDTHH:MM'
export function createApp({ now }) {
  const bookings = [];

  return http.createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    if (req.method === 'GET' && req.url === '/bookings') {
      return send(200, bookings);
    }

    if (req.method === 'POST' && req.url === '/bookings') {
      const payload = await readJson(req);
      const validationError = validateBooking(payload, now);
      if (validationError) return send(400, { error: validationError });

      const { room, date, start, end } = payload;
      const clash = bookings.some((b) =>
        b.status === 'Đã đặt' && b.room === room && b.date === date &&
        start < b.end && b.start < end);
      if (clash) return send(409, { error: 'Phòng đã có lịch trong giờ này' });
      const booking = { id: bookings.length + 1, room, date, start, end, status: 'Đã đặt' };
      bookings.push(booking);
      return send(201, booking);
    }

    const cancel = req.url.match(/^\/bookings\/(\d+)\/cancel$/);
    if (req.method === 'POST' && cancel) {
      const booking = bookings.find((b) => b.id === Number(cancel[1]));
      if (!booking) return send(404, { error: 'Không tìm thấy lịch' });
      booking.status = 'Đã hủy';
      return send(200, booking);
    }

    send(404, { error: 'Không có đường dẫn này' });
  });
}
