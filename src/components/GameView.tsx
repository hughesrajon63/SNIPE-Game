import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Player, Bullet, UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Crosshair, LogOut, MessageSquare, Mic, MicOff } from 'lucide-react';

import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface GameViewProps {
  lobbyId: string;
  profile: UserProfile | null;
  mobileControls: boolean;
  onExit: () => void;
}

const MAP_WIDTH = 1500;
const MAP_HEIGHT = 1500;

export function GameView({ lobbyId, profile, mobileControls, onExit }: GameViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [players, setPlayers] = useState<Record<string, Player>>({});
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [localPlayer, setLocalPlayer] = useState<Player | null>(null);
  const [isMicOn, setIsMicOn] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [mapType, setMapType] = useState('default');

  useEffect(() => {
    getDoc(doc(db, 'lobbies', lobbyId)).then(snap => {
      if (snap.exists() && snap.data().mapType) {
        setMapType(snap.data().mapType);
      }
    });
  }, [lobbyId]);

  const keys = useRef<Set<string>>(new Set());
  const mousePos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const localPlayerRef = useRef<Player | null>(null);

  useEffect(() => {
    containerRef.current?.focus();
  }, []);
  const playersRef = useRef<Record<string, Player>>({});
  const bulletsRef = useRef<Bullet[]>([]);

  // Keep these synced.
  useEffect(() => {
    localPlayerRef.current = localPlayer;
  }, [localPlayer]);
  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  // Resize Canvas
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial size set
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const s = io();
    setSocket(s);

    if (profile) {
      s.emit('join-lobby', lobbyId, {
        username: profile.username,
        appearance: profile.inventory.appearance,
        weapon: { type: profile.equipped.gun, accuracy: 0.95, damage: 20 },
        armor: 100, // Test armor
        pet: profile.equipped.pet
      });
    }

    s.on('you-joined', (p: Player) => {
      setLocalPlayer(p);
    });

    s.on('current-players', (playerList: Player[]) => {
      const pMap: Record<string, Player> = {};
      playerList.forEach(p => {
        pMap[p.id] = p;
      });
      setPlayers(pMap);
    });

    s.on('player-joined', (p: Player) => {
      setPlayers(prev => ({ ...prev, [p.id]: p }));
    });

    s.on('player-left', (id: string) => {
      setPlayers(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    });

    s.on('player-moved', (data: any) => {
      if (playersRef.current[data.id]) {
        playersRef.current[data.id].x = data.x;
        playersRef.current[data.id].y = data.y;
        playersRef.current[data.id].angle = data.angle;
      }
    });

    s.on('bullet-fired', (b: Bullet) => {
      bulletsRef.current.push(b);
    });

    s.on('player-hit', (data: any) => {
      setPlayers(prev => {
        if (!prev[data.id]) return prev;
        return { ...prev, [data.id]: { ...prev[data.id], health: data.health } };
      });
      if (data.id === s.id) {
        setLocalPlayer(prev => prev ? { ...prev, health: data.health } : null);
      }
    });

    s.on('player-died', (data: any) => {
      // Show kill feed or something
    });

    s.on('player-respawned', (p: Player) => {
      setPlayers(prev => ({ ...prev, [p.id]: p }));
      if (p.id === s.id) setLocalPlayer(p);
    });

    return () => {
      s.disconnect();
    };
  }, [lobbyId, profile]);

  // Input Handling
  useEffect(() => {
    const handleMD = (e: MouseEvent) => {
      const lp = localPlayerRef.current;
      if (e.button === 0 && socket && lp && lp.health > 0) {
        // Shoot
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        
        let cameraX = lp.x - canvas.width / 2;
        let cameraY = lp.y - canvas.height / 2;
        cameraX = Math.max(0, Math.min(MAP_WIDTH - canvas.width, cameraX));
        cameraY = Math.max(0, Math.min(MAP_HEIGHT - canvas.height, cameraY));

        const mx = e.clientX - rect.left + cameraX;
        const my = e.clientY - rect.top + cameraY;

        const angle = Math.atan2(my - lp.y, mx - lp.x);
        
        socket.emit('shoot', {
          x: lp.x,
          y: lp.y,
          vx: Math.cos(angle) * 10,
          vy: Math.sin(angle) * 10,
          damage: 20
        });
      }
    };

    window.addEventListener('mousedown', handleMD);
    return () => {
      window.removeEventListener('mousedown', handleMD);
    };
  }, [socket]);

  // Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;

    const loop = () => {
      // Clear
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let cameraX = 0;
      let cameraY = 0;

      const lp = localPlayerRef.current;

      if (lp) {
        cameraX = lp.x - canvas.width / 2;
        cameraY = lp.y - canvas.height / 2;
        cameraX = Math.max(0, Math.min(Math.max(0, MAP_WIDTH - canvas.width), cameraX));
        cameraY = Math.max(0, Math.min(Math.max(0, MAP_HEIGHT - canvas.height), cameraY));
      }

      ctx.save();
      ctx.translate(-cameraX, -cameraY);

      // Map bounds background
      let bgColor = '#18181b';
      let gridColor = '#27272a';
      if (mapType === 'desert') {
        bgColor = '#b45309'; // amber-700
        gridColor = '#92400e'; // amber-800
      } else if (mapType === 'snow') {
        bgColor = '#e0f2fe'; // sky-100
        gridColor = '#bae6fd'; // sky-200
      } else if (mapType === 'random') {
        bgColor = '#4ade80'; // green-400
        gridColor = '#22c55e'; // green-500
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

      // Grid
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      for(let x=0; x<=MAP_WIDTH; x+=100) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, MAP_HEIGHT); ctx.stroke();
      }
      for(let y=0; y<=MAP_HEIGHT; y+=100) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(MAP_WIDTH, y); ctx.stroke();
      }

      // Update Local Movement
      const currentPlayers = playersRef.current;
      if (socket && lp && lp.health > 0) {
        let dx = 0; let dy = 0;
        const speed = 5;
        if (keys.current.has('w')) dy -= speed;
        if (keys.current.has('s')) dy += speed;
        if (keys.current.has('a')) dx -= speed;
        if (keys.current.has('d')) dx += speed;

        // Diagonal normalization
        if (dx !== 0 && dy !== 0) {
          const invMag = speed / Math.sqrt(dx * dx + dy * dy);
          dx *= invMag;
          dy *= invMag;
        }

        const rect = canvas.getBoundingClientRect();
        const mx = mousePos.current.x - rect.left + cameraX;
        const my = mousePos.current.y - rect.top + cameraY;
        const angle = Math.atan2(my - lp.y, mx - lp.x);

        if (dx !== 0 || dy !== 0 || lp.angle !== angle) {
          const nextX = Math.max(20, Math.min(MAP_WIDTH - 20, lp.x + dx));
          const nextY = Math.max(20, Math.min(MAP_HEIGHT - 20, lp.y + dy));
          
          if (nextX !== lp.x || nextY !== lp.y || lp.angle !== angle) {
            lp.x = nextX;
            lp.y = nextY;
            lp.angle = angle;
            if (currentPlayers[lp.id]) {
              currentPlayers[lp.id].x = nextX;
              currentPlayers[lp.id].y = nextY;
              currentPlayers[lp.id].angle = angle;
            }
            socket.emit('player-move', { x: nextX, y: nextY, angle });
          }
        }
      }

      // We aren't doing the bullet state updates here to avoid React re-renders. 
      // Bullets updates are handled by the bullet state update effect or server event.
      // Wait, bullets update was mutating state. We MUST NOT mutate state 60 FPS in React.
      // Let's just draw state and let effect or server keep it updated, OR mutate the ref.
      const currentBullets = bulletsRef.current;
      const nextBullets = currentBullets.map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy }))
        .filter(b => b.x > 0 && b.x < MAP_WIDTH && b.y > 0 && b.y < MAP_HEIGHT);
      
      if (socket && lp) {
        nextBullets.forEach(b => {
          if (b.playerId === socket.id) {
            (Object.values(currentPlayers) as Player[]).forEach(p => {
              if (p.id !== socket.id && p.health > 0) {
                const dist = Math.hypot(b.x - p.x, b.y - p.y);
                if (dist < 20) {
                  socket.emit('hit', { targetId: p.id, damage: b.damage });
                  b.y = MAP_HEIGHT + 1000; // push offscreen to destroy
                }
              }
            });
          }
        });
      }

      bulletsRef.current = nextBullets.filter(b => b.y < MAP_HEIGHT + 500);

      // Draw Bullets
      ctx.fillStyle = '#ef4444';
      nextBullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Players
      (Object.values(currentPlayers) as Player[]).forEach(p => {
        if (p.health <= 0) return;
        
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle || 0);

        // Body
        ctx.fillStyle = p.appearance?.color || '#3b82f6';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Gun
        ctx.fillStyle = '#4b5563';
        ctx.fillRect(10, -3, 20, 6);

        ctx.restore();

        // Username & Health Bar
        ctx.fillStyle = '#fff';
        ctx.font = '12px bold sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.username, p.x, p.y - 30);

        // Mini health bar
        ctx.fillStyle = '#18181b';
        ctx.fillRect(p.x - 20, p.y - 25, 40, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(p.x - 20, p.y - 25, (p.health / 100) * 40, 4);

        if (p.pet) {
          const t = Date.now() / 500;
          const petX = p.x + Math.cos(t) * 35;
          const petY = p.y + Math.sin(t) * 35;
          
          ctx.beginPath();
          if (p.pet === 'dog') {
            ctx.fillStyle = '#8b5cf6'; // purple 
            ctx.fillRect(petX - 6, petY - 6, 12, 12);
          } else if (p.pet === 'drone') {
            ctx.fillStyle = '#14b8a6'; // teal
            ctx.arc(petX, petY, 6, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.pet === 'cat') {
            ctx.fillStyle = '#f59e0b'; // amber
            ctx.arc(petX, petY, 6, 0, Math.PI);
            ctx.fill();
          } else {
            ctx.fillStyle = '#a1a1aa';
            ctx.arc(petX, petY, 5, 0, Math.PI * 2);
            ctx.fill();
          }
          
          // Pet name
          ctx.fillStyle = '#a1a1aa';
          ctx.font = '9px sans-serif';
          ctx.fillText(p.pet.toUpperCase(), petX, petY - 10);
        }
      });

      ctx.restore(); // Restore camera translation

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [socket, mapType]);

  return (
    <div 
      ref={containerRef}
      className="relative h-screen w-screen bg-black select-none overflow-hidden outline-none" 
      tabIndex={0}
      autoFocus
      onKeyDown={(e) => keys.current.add(e.key.toLowerCase())}
      onKeyUp={(e) => keys.current.delete(e.key.toLowerCase())}
      onMouseMove={(e) => {
        mousePos.current = { x: e.clientX, y: e.clientY };
      }}
    >
      <canvas 
        ref={canvasRef} 
        width={1920} 
        height={1080}
        className="block h-full w-full"
      />

      {/* HUD */}
      <div className="absolute left-8 top-8 space-y-4">
        <div className="flex items-center gap-4 rounded-xl bg-zinc-900/80 p-4 border border-zinc-800 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className={`h-12 w-12 rounded-full border-4 border-zinc-700`} style={{ backgroundColor: profile?.inventory.appearance.color }} />
            <div>
              <p className="text-xl font-black italic tracking-tight">{profile?.username}</p>
              <div className="flex gap-2">
                 <div className="flex items-center gap-1 text-xs text-red-500 font-bold bg-red-500/10 px-2 py-0.5 rounded uppercase">HP {(localPlayer?.health || 0).toFixed(0)}</div>
                 <div className="flex items-center gap-1 text-xs text-blue-500 font-bold bg-blue-500/10 px-2 py-0.5 rounded uppercase">AR {(localPlayer?.armor || 0).toFixed(0)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Health/Armor Bars */}
        <div className="w-64 space-y-2">
             <div className="h-3 w-full rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${localPlayer?.health || 0}%` }} className="h-full bg-gradient-to-r from-red-600 to-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
             </div>
             <div className="h-3 w-full rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${localPlayer?.armor || 0}%` }} className="h-full bg-gradient-to-r from-blue-600 to-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
             </div>
        </div>
      </div>

      {/* Top Right Controls */}
      <div className="absolute right-8 top-8 flex gap-3">
         <button 
           onClick={() => setIsMicOn(!isMicOn)}
           className={`rounded-xl p-3 backdrop-blur-sm border transition-colors ${isMicOn ? 'bg-green-500/20 border-green-500 text-green-500' : 'bg-red-500/20 border-red-500 text-red-500'}`}
         >
           {isMicOn ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
         </button>
         <button 
           onClick={() => setInvOpen(!invOpen)}
           className="rounded-xl bg-zinc-900/80 p-3 border border-zinc-800 text-white"
         >
           INV
         </button>
         <button 
           onClick={onExit}
           className="rounded-xl bg-zinc-900/80 p-3 border border-zinc-800 text-white hover:bg-red-500/20 hover:border-red-500 hover:text-red-500 transition-colors"
         >
           <LogOut className="h-6 w-6" />
         </button>
      </div>

      {/* Inventory Overlay */}
      <AnimatePresence>
        {invOpen && (
          <motion.div 
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="absolute right-0 top-0 h-full w-80 bg-zinc-900/95 border-l border-zinc-800 p-8 shadow-2xl backdrop-blur-md"
          >
             <h2 className="text-3xl font-black italic text-blue-500 mb-8 underline decoration-zinc-800 underline-offset-8">INVENTORY</h2>
             <div className="space-y-6">
                <div>
                   <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">Weapon</p>
                   <div className="rounded-xl bg-zinc-800 p-4 border border-zinc-700">
                      <p className="font-bold uppercase tracking-tight">{profile?.equipped.gun}</p>
                      <p className="text-xs text-zinc-500">Damage: 20 | Accuracy: 95%</p>
                   </div>
                </div>
                <div>
                   <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">Armor</p>
                   <div className="rounded-xl bg-zinc-800 p-4 border border-zinc-700">
                      <p className="font-bold uppercase tracking-tight">{profile?.equipped.armor}</p>
                      <p className="text-xs text-zinc-500">Protection: 30%</p>
                   </div>
                </div>
             </div>
             <button onClick={() => setInvOpen(false)} className="mt-12 w-full rounded-lg bg-zinc-800 p-3 font-bold hover:bg-zinc-700">CLOSE</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Death Screen */}
      <AnimatePresence>
        {localPlayer && localPlayer.health <= 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-red-950/40 backdrop-blur-xl"
          >
             <h2 className="text-9xl font-black italic text-white tracking-tight animate-pulse">WASTED</h2>
             <p className="text-xl font-bold text-red-500 mt-4 uppercase">Respawning in 3 seconds...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
