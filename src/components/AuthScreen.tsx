import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { ShieldAlert, LogIn, UserPlus, Chrome } from 'lucide-react';

export function AuthScreen({ onAuthSuccess }: { onAuthSuccess: () => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        if (username.length < 3) throw new Error('Username too short');
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: username });
      }
      onAuthSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onAuthSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md space-y-8 rounded-2xl bg-zinc-900 p-8 shadow-2xl border border-zinc-800"
      >
        <div className="text-center">
          <h1 className="text-6xl font-black italic tracking-tighter text-blue-500 font-sans">SNIPE</h1>
          <p className="mt-2 text-zinc-400">Battle for dominance in 2D.</p>
        </div>

        {!isLogin && (
          <div className="flex items-center gap-3 rounded-lg bg-amber-500/10 p-4 text-amber-500 border border-amber-500/20">
            <ShieldAlert className="h-6 w-6 shrink-0" />
            <p className="text-sm font-medium">
              <span className="font-bold underline uppercase">Warning:</span> DON'T USE YOUR REAL NAME as your username for privacy concerns.
            </p>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1 font-sans">Username</label>
              <input 
                type="text" 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg bg-zinc-800 p-3 text-white border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
                placeholder="CoolSniiper99"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1 font-sans">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg bg-zinc-800 p-3 text-white border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1 font-sans">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg bg-zinc-800 p-3 text-white border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-sm text-red-500 font-sans">{error}</p>}

          <button 
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 p-3 font-bold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors font-sans"
          >
            {loading ? 'Processing...' : (isLogin ? <><LogIn className="h-5 w-5" /> Login</> : <><UserPlus className="h-5 w-5" /> Create Account</>)}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-zinc-900 px-2 text-zinc-500 font-sans">Or continue with</span>
          </div>
        </div>

        <button 
          onClick={handleGoogleAuth}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-white p-3 font-bold text-zinc-950 hover:bg-zinc-100 disabled:opacity-50 transition-colors font-sans"
        >
          <Chrome className="h-5 w-5" /> {isLogin ? 'Sign in with Google' : 'Sign up with Google'}
        </button>

        <div className="text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-zinc-500 hover:text-zinc-300 font-sans"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
