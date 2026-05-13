import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // Game state
  const lobbies: Record<string, any> = {};
  const players: Record<string, any> = {};

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-lobby', (lobbyId, playerInfo) => {
      socket.join(lobbyId);
      players[socket.id] = {
        ...playerInfo,
        id: socket.id,
        lobbyId,
        x: 100 + Math.random() * 1300,
        y: 100 + Math.random() * 1300,
        health: 100,
        armor: 0,
        score: 0
      };
      
      socket.emit('you-joined', players[socket.id]);
      io.to(lobbyId).emit('player-joined', players[socket.id]);
      socket.emit('current-players', Object.values(players).filter((p: any) => p.lobbyId === lobbyId));
    });

    socket.on('player-move', (movement) => {
      const player = players[socket.id];
      if (player) {
        player.x = movement.x;
        player.y = movement.y;
        player.angle = movement.angle;
        socket.to(player.lobbyId).emit('player-moved', { id: socket.id, ...movement });
      }
    });

    socket.on('shoot', (bulletData) => {
      const player = players[socket.id];
      if (player) {
        io.to(player.lobbyId).emit('bullet-fired', { id: Math.random().toString(36).substr(2, 9), playerId: socket.id, ...bulletData });
      }
    });

    socket.on('hit', (hitData) => {
      const targetId = hitData.targetId;
      const damage = hitData.damage;
      const targetPlayer = players[targetId];
      if (targetPlayer) {
        targetPlayer.health -= damage;
        if (targetPlayer.health <= 0) {
          targetPlayer.health = 0;
          io.to(targetPlayer.lobbyId).emit('player-died', { victimId: targetId, killerId: socket.id });
          
          // Respawn logic
          setTimeout(() => {
            if (players[targetId]) {
              players[targetId].health = 100;
              players[targetId].x = 100 + Math.random() * 1300;
              players[targetId].y = 100 + Math.random() * 1300;
              io.to(targetPlayer.lobbyId).emit('player-respawned', players[targetId]);
            }
          }, 3000);
        } else {
          io.to(targetPlayer.lobbyId).emit('player-hit', { id: targetId, health: targetPlayer.health });
        }
      }
    });

    socket.on('disconnect', () => {
      const player = players[socket.id];
      if (player) {
        io.to(player.lobbyId).emit('player-left', socket.id);
        delete players[socket.id];
      }
      console.log('User disconnected:', socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
