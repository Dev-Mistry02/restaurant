require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const attachSocket = require('./socket');

const port = process.env.PORT || 5000;

async function start() {
  await connectDB();
  const server = http.createServer(app);
  const io = attachSocket(server);
  app.set('io', io);
  server.listen(port, '0.0.0.0', () => console.log(`API listening on ${port}`));
}

start().catch(error => {
  console.error('Startup failed:', error);
  process.exit(1);
});
