const { Server } = require('socket.io');

function attachSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: (process.env.CLIENT_ORIGIN || 'https://restaurant-spih.onrender.com').split(',').map(origin => origin.trim().replace(/\/+$/, '')),
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', socket => {
    socket.join('staff');
    socket.on('order:join', orderId => {
      if (/^[0-9a-fA-F]{24}$/.test(orderId || '')) socket.join(`order-${orderId}`);
    });
  });

  return io;
}

module.exports = attachSocket;
