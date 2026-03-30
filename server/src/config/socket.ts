import { Server as HttpServer } from 'http';
import { Server, ServerOptions } from 'socket.io';

let ioInstance: Server | null = null;

export const createSocketServer = (httpServer: HttpServer): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    },
  } as Partial<ServerOptions>);

  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // Join a specific analysis room
    socket.on('join_analysis', ({ analysisId }) => {
      if (analysisId) {
        socket.join(`analysis_${analysisId}`);
        console.log(`[Socket] ${socket.id} joined analysis_${analysisId}`);
      }
    });

    // Leave a specific analysis room
    socket.on('leave_analysis', ({ analysisId }) => {
      if (analysisId) {
        socket.leave(`analysis_${analysisId}`);
        console.log(`[Socket] ${socket.id} left analysis_${analysisId}`);
      }
    });

    // Typing indicators
    socket.on('typing', (data: { analysisId: string; filename: string; line: number; user: string }) => {
      socket.to(`analysis_${data.analysisId}`).emit('typing', data);
    });

    socket.on('stop_typing', (data: { analysisId: string; filename: string; line: number; user: string }) => {
      socket.to(`analysis_${data.analysisId}`).emit('stop_typing', data);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!ioInstance) {
    throw new Error('Socket.io has not been initialized yet.');
  }
  return ioInstance;
};
