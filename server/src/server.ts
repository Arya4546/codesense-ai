import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from './app';
import { createSocketServer } from './config/socket';
import sequelize from './config/db';
import './modules';
import './workers/analysis.worker';

const PORT = Number(process.env.PORT) || 5000;

const server = http.createServer(app);

// Initialise Socket.io
createSocketServer(server);

const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    await sequelize.sync({ alter: true });
    console.log('✅ Models synced');

    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📡 Socket.io attached`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

start();
