import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { ArrowLeft, Trophy, Target, Skull, User, Edit3, Save } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileScreenProps {
  profile: UserProfile | null;
  onBack: () => void;
}

export function ProfileScreen({ profile, onBack }: ProfileScreenProps) {
  const [isEditingColor, setIsEditingColor] = useState(false);
  const [tempColor, setTempColor] = useState(profile?.inventory.appearance.color || '#3b82f6');

  const saveColor = async () => {
    if (!profile) return;
    try {
      const docRef = doc(db, 'users', profile.userId);
      await updateDoc(docRef, {
        'inventory.appearance.color': tempColor
      });
      setIsEditingColor(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-950">
      <div className="flex items-center gap-4 border-b border-zinc-800 p-6">
        <button onClick={onBack} className="rounded-full bg-zinc-900 p-2 hover:bg-zinc-800">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h2 className="text-3xl font-black italic tracking-tight text-zinc-300">SOLDIER PROFILE</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-8 lg:p-12">
        <div className="max-w-4xl mx-auto space-y-12">
           {/* Header / Appearance */}
           <div className="flex flex-col md:flex-row items-center gap-12 rounded-3xl bg-zinc-900 p-12 border border-zinc-800">
              <div className="relative group">
                 <div 
                   className="h-48 w-48 rounded-full border-8 border-zinc-800 shadow-2xl transition-transform group-hover:scale-105" 
                   style={{ backgroundColor: isEditingColor ? tempColor : profile?.inventory.appearance.color }} 
                 />
                 <button 
                  onClick={() => setIsEditingColor(!isEditingColor)}
                  className="absolute bottom-2 right-2 rounded-full bg-blue-600 p-3 text-white border-4 border-zinc-900 hover:bg-blue-500"
                 >
                    {isEditingColor ? <Save onClick={(e) => { e.stopPropagation(); saveColor(); }} className="h-6 w-6" /> : <Edit3 className="h-6 w-6" />}
                 </button>
                 {isEditingColor && (
                   <div className="absolute top-full mt-4 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-zinc-800 rounded-xl border border-zinc-700">
                      {['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'].map(c => (
                        <button 
                          key={c} 
                          onClick={() => setTempColor(c)}
                          className={`h-8 w-8 rounded-full border-2 ${tempColor === c ? 'border-white scale-110' : 'border-transparent'}`} 
                          style={{ backgroundColor: c }} 
                        />
                      ))}
                   </div>
                 )}
              </div>

              <div className="text-center md:text-left flex-1">
                 <h1 className="text-6xl font-black italic tracking-tighter text-white mb-2">{profile?.username}</h1>
                 <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest">ID: {profile?.userId.slice(0, 8)}...</p>
                 
                 <div className="grid grid-cols-3 gap-6 mt-8">
                    <StatBox icon={<Target className="text-blue-500" />} value={profile?.stats.kills || 0} label="KILLS" />
                    <StatBox icon={<Skull className="text-red-500" />} value={profile?.stats.deaths || 0} label="DEATHS" />
                    <StatBox icon={<Trophy className="text-amber-500" />} value={profile?.stats.wins || 0} label="WINS" />
                 </div>
              </div>
           </div>

           {/* Stats Breakdown */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="rounded-3xl bg-zinc-900 p-8 border border-zinc-800">
                 <h3 className="text-xl font-bold mb-6 flex items-center gap-2 italic uppercase tracking-wider text-blue-500">
                    <User className="h-5 w-5" /> Account Details
                 </h3>
                 <div className="space-y-4">
                    <DetailRow label="Coins" value={profile?.coins.toString() || '0'} color="text-amber-500" />
                    <DetailRow label="Member Since" value="May 2026" />
                    <DetailRow label="Rank" value="Rookie" />
                 </div>
              </div>

              <div className="rounded-3xl bg-zinc-900 p-8 border border-zinc-800">
                 <h3 className="text-xl font-bold mb-6 flex items-center gap-2 italic uppercase tracking-wider text-zinc-500">
                    <Target className="h-5 w-5" /> Combat Records
                 </h3>
                 <div className="space-y-4 text-zinc-400">
                    <div className="flex justify-between items-center">
                       <span>K/D Ratio</span>
                       <span className="font-mono text-white text-lg">
                          {((profile?.stats.kills || 0) / (profile?.stats.deaths || 1)).toFixed(2)}
                       </span>
                    </div>
                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                       <div className="h-full bg-blue-600" style={{ width: '45%' }} />
                    </div>
                    <p className="text-xs italic">Progress to next rank: 45%</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ icon, value, label }: any) {
  return (
    <div className="bg-zinc-800/50 rounded-2xl p-4 border border-zinc-800/50 text-center">
       <div className="flex justify-center mb-2">{icon}</div>
       <p className="text-2xl font-black italic">{value}</p>
       <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{label}</p>
    </div>
  );
}

function DetailRow({ label, value, color }: any) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-zinc-800 last:border-0">
       <span className="text-zinc-500 font-medium">{label}</span>
       <span className={`font-bold ${color || 'text-white'}`}>{value}</span>
    </div>
  );
}
