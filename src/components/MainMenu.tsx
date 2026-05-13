import { motion } from 'motion/react';
import { Play, ShoppingBag, User, Settings, Trophy, Users } from 'lucide-react';
import { UserProfile } from '../types';

interface MainMenuProps {
  profile: UserProfile | null;
  onNavigate: (screen: 'menu' | 'lobby' | 'game' | 'shop' | 'profile' | 'settings') => void;
}

export function MainMenu({ profile, onNavigate }: MainMenuProps) {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-zinc-950 p-8">
      <motion.h1 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-12 text-9xl font-black italic tracking-tighter text-blue-500 drop-shadow-[0_0_30px_rgba(59,130,246,0.3)]"
      >
        SNIPE
      </motion.h1>

      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <MenuButton 
          icon={<Play />} 
          label="PLAY" 
          color="bg-blue-600" 
          onClick={() => onNavigate('lobby')} 
          large
        />
        <MenuButton 
          icon={<ShoppingBag />} 
          label="SHOP" 
          color="bg-amber-600" 
          onClick={() => onNavigate('shop')} 
        />
        <MenuButton 
          icon={<User />} 
          label="PROFILE" 
          color="bg-zinc-800" 
          onClick={() => onNavigate('profile')} 
        />
        <MenuButton 
          icon={<Users />} 
          label="FRIENDS" 
          color="bg-zinc-800" 
          onClick={() => onNavigate('profile')} 
        />
        <MenuButton 
          icon={<Trophy />} 
          label="LEADERBOARD" 
          color="bg-zinc-800" 
          onClick={() => onNavigate('profile')} 
        />
        <MenuButton 
          icon={<Settings />} 
          label="SETTINGS" 
          color="bg-zinc-800" 
          onClick={() => onNavigate('settings')} 
        />
      </div>

      {profile && (
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mt-12 flex items-center gap-4 rounded-full bg-zinc-900 px-6 py-3 border border-zinc-800"
        >
          <div className="h-10 w-10 rounded-full" style={{ backgroundColor: profile.inventory.appearance.color }} />
          <div>
            <p className="font-bold text-white">{profile.username}</p>
            <p className="text-xs text-amber-500 font-mono">C: {profile.coins}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function MenuButton({ icon, label, color, onClick, large }: any) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`${color} ${large ? 'md:col-span-2 lg:col-span-1' : ''} flex h-32 flex-col items-center justify-center gap-3 rounded-2xl p-6 text-white transition-shadow hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]`}
    >
      <div className="[&>svg]:h-8 [&>svg]:w-8">{icon}</div>
      <span className="text-xl font-black italic tracking-wider">{label}</span>
    </motion.button>
  );
}
