/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, query, collection, where, onSnapshot, updateDoc } from 'firebase/firestore';
import { AuthScreen } from './components/AuthScreen';
import { MainMenu } from './components/MainMenu';
import { GameView } from './components/GameView';
import { LobbyBrowser } from './components/LobbyBrowser';
import { ShopScreen } from './components/ShopScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from './types';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<'menu' | 'lobby' | 'game' | 'shop' | 'profile' | 'settings'>('menu');
  const [activeLobby, setActiveLobby] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [joinRequests, setJoinRequests] = useState<any[]>([]);
  const [activeRequest, setActiveRequest] = useState<any>(null);
  const [mobileControls, setMobileControls] = useState(false);
  const [initError, setInitError] = useState<string>('');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'joinRequests'), where('toId', '==', user.uid), where('status', '==', 'pending'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJoinRequests(reqs);
      if (reqs.length > 0) setActiveRequest(reqs[0]);
    }, (err) => {
      console.error("Firestore JoinRequests snap error:", err);
    });
    return unsubscribe;
  }, [user]);

  const handleJoinResponse = async (requestId: string, lobbyId: string, accept: boolean) => {
    try {
      await updateDoc(doc(db, 'joinRequests', requestId), {
        status: accept ? 'accepted' : 'declined'
      });
      if (accept) {
        setActiveLobby(lobbyId);
        setCurrentScreen('game');
      }
      setActiveRequest(null);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setLoading(true);
        setInitError('');
        try {
          const docRef = doc(db, 'users', u.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          } else {
            // New user profile
            let finalUsername = u.displayName || 'Sniper';
            if (finalUsername.length < 3) finalUsername += '000';
            finalUsername = finalUsername.substring(0, 20);

            const newProfile: UserProfile = {
              userId: u.uid,
              username: finalUsername,
              coins: 100,
              stats: { kills: 0, deaths: 0, wins: 0 },
              inventory: {
                guns: ['pistol'],
                armor: ['basic_vest'],
                pets: [],
                appearance: { color: '#3b82f6' }
              },
              equipped: {
                gun: 'pistol',
                armor: 'basic_vest',
                pet: ''
              },
              friends: [],
              createdAt: new Date().toISOString()
            };
            await setDoc(docRef, newProfile);
            setProfile(newProfile);
          }
        } catch (err: any) {
          console.error("Error loading user profile:", err);
          setInitError(err.message || 'Unknown Firestore Error. Check Rules.');
        }
        setUser(u);
        setLoading(false);
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const refreshProfile = async () => {
    if (user) {
      const docSnap = await getDoc(doc(db, 'users', user.uid));
      if (docSnap.exists()) setProfile(docSnap.data() as UserProfile);
    }
  };

  if (initError) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-black p-8 text-red-500 font-mono text-center">
        <h2 className="mb-4 text-2xl font-bold">Failed to load data</h2>
        <p className="mb-4">Error: {initError}</p>
        <button 
          onClick={() => auth.signOut()} 
          className="mt-4 px-6 py-2 bg-zinc-800 text-white rounded font-bold hover:bg-zinc-700"
        >
          Logout & Try Again
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthSuccess={() => {}} />;
  }

  return (
    <div className={`h-screen w-screen overflow-hidden ${theme === 'dark' ? 'bg-zinc-950 text-white' : 'bg-slate-50 text-zinc-950'} font-sans`}>
      <AnimatePresence mode="wait">
        {currentScreen === 'menu' && (
          <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <MainMenu 
              profile={profile} 
              onNavigate={setCurrentScreen} 
            />
          </motion.div>
        )}
        {currentScreen === 'lobby' && (
          <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <LobbyBrowser 
              profile={profile} 
              onBack={() => setCurrentScreen('menu')} 
              onJoinLobby={(id) => {
                setActiveLobby(id);
                setCurrentScreen('game');
              }}
            />
          </motion.div>
        )}
        {currentScreen === 'game' && activeLobby && (
          <motion.div key="game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <GameView 
              lobbyId={activeLobby} 
              profile={profile} 
              mobileControls={mobileControls}
              onExit={() => {
                setActiveLobby(null);
                setCurrentScreen('menu');
              }} 
            />
          </motion.div>
        )}
        {currentScreen === 'shop' && (
          <motion.div key="shop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ShopScreen 
              profile={profile} 
              onBack={() => setCurrentScreen('menu')} 
              onUpdate={refreshProfile}
            />
          </motion.div>
        )}
        {currentScreen === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ProfileScreen 
              profile={profile} 
              onBack={() => setCurrentScreen('menu')} 
            />
          </motion.div>
        )}
        {currentScreen === 'settings' && (
          <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SettingsScreen 
              theme={theme} 
              setTheme={setTheme} 
              mobileControls={mobileControls}
              setMobileControls={setMobileControls}
              onBack={() => setCurrentScreen('menu')} 
              onLogout={() => auth.signOut()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeRequest && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl bg-zinc-900 p-8 border border-zinc-800 shadow-2xl overflow-hidden relative"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 animate-pulse" />
              <h3 className="text-xl font-black italic text-white mb-2 uppercase">Join Request</h3>
              <p className="text-zinc-400 mb-6">
                Do you want <span className="text-blue-500 font-bold">@{activeRequest.fromUsername}</span> to join your server?
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => handleJoinResponse(activeRequest.id, activeRequest.lobbyId, false)}
                  className="flex-1 rounded-lg bg-zinc-800 p-3 font-bold hover:bg-zinc-700 transition-colors uppercase text-sm tracking-widest"
                >
                  Decline
                </button>
                <button 
                  onClick={() => handleJoinResponse(activeRequest.id, activeRequest.lobbyId, true)}
                  className="flex-1 rounded-lg bg-blue-600 p-3 font-bold hover:bg-blue-500 transition-colors uppercase text-sm tracking-widest"
                >
                  Accept
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

