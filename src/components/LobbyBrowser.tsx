import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Plus, Search, Users, Shield, Lock } from 'lucide-react';
import { LobbyInfo, UserProfile } from '../types';

interface LobbyBrowserProps {
  profile: UserProfile | null;
  onBack: () => void;
  onJoinLobby: (id: string) => void;
}

export function LobbyBrowser({ profile, onBack, onJoinLobby }: LobbyBrowserProps) {
  const [lobbies, setLobbies] = useState<LobbyInfo[]>([]);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [mapType, setMapType] = useState('default');

  useEffect(() => {
    const q = query(collection(db, 'lobbies'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LobbyInfo));
      setLobbies(list);
    });
    return unsubscribe;
  }, []);

  const createLobby = async () => {
    if (!profile || !newRoomName) return;
    try {
      const docRef = await addDoc(collection(db, 'lobbies'), {
        name: newRoomName,
        ownerId: profile.userId,
        ownerUsername: profile.username,
        maxPlayers: 10,
        currentPlayers: 0,
        isPrivate: false,
        status: 'waiting',
        mapType,
        createdAt: serverTimestamp()
      });
      setShowCreate(false);
      onJoinLobby(docRef.id);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredLobbies = lobbies.filter(l => l.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 p-6">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="rounded-full bg-zinc-900 p-2 hover:bg-zinc-800">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h2 className="text-3xl font-black italic tracking-tight text-blue-500">SERVER BROWSER</h2>
        </div>
        <button 
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 font-bold hover:bg-blue-500"
        >
          <Plus className="h-5 w-5" /> CREATE LOBBY
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="mb-8 relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Search servers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-zinc-900 py-4 pl-12 pr-4 border border-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredLobbies.map((lobby) => (
            <motion.div 
              key={lobby.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group relative overflow-hidden rounded-2xl bg-zinc-900 p-6 border border-zinc-800 hover:border-blue-500 transition-colors cursor-pointer"
              onClick={() => onJoinLobby(lobby.id)}
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold">{lobby.name}</h3>
                  <p className="text-sm text-zinc-500">Host: {lobby.ownerUsername}</p>
                </div>
                {lobby.isPrivate && <Lock className="h-4 w-4 text-zinc-600" />}
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Users className="h-4 w-4" />
                  <span className="text-sm font-bold">{lobby.currentPlayers} / {lobby.maxPlayers}</span>
                </div>
                <div className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${lobby.status === 'playing' ? 'bg-amber-500/10 text-amber-500' : 'bg-green-500/10 text-green-500'}`}>
                  {lobby.status}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-zinc-900 p-8 border border-zinc-800 shadow-2xl"
            >
              <h3 className="mb-6 text-2xl font-black italic text-blue-500">CREATE SERVER</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Server Name</label>
                  <input 
                    type="text" 
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    className="w-full rounded-lg bg-zinc-800 p-3 text-white border border-zinc-700 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Super Sniper Room"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Map Type</label>
                  <select
                    value={mapType}
                    onChange={(e) => setMapType(e.target.value)}
                    className="w-full rounded-lg bg-zinc-800 p-3 text-white border border-zinc-700 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="default">Default City</option>
                    <option value="desert">Desert Strike</option>
                    <option value="snow">Snow Base</option>
                    <option value="random">Random Map</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setShowCreate(false)}
                    className="flex-1 rounded-lg bg-zinc-800 p-3 font-bold hover:bg-zinc-700"
                  >
                    CANCEL
                  </button>
                  <button 
                    onClick={createLobby}
                    className="flex-1 rounded-lg bg-blue-600 p-3 font-bold hover:bg-blue-500"
                  >
                    CREATE
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
