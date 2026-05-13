import { motion } from 'motion/react';
import { ArrowLeft, Moon, Sun, Monitor, Smartphone, LogOut, Info } from 'lucide-react';

interface SettingsScreenProps {
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  mobileControls: boolean;
  setMobileControls: (val: boolean) => void;
  onBack: () => void;
  onLogout: () => void;
}

export function SettingsScreen({ 
  theme, setTheme, 
  mobileControls, setMobileControls,
  onBack, onLogout 
}: SettingsScreenProps) {
  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-950">
      <div className="flex items-center gap-4 border-b border-zinc-800 p-6">
        <button onClick={onBack} className="rounded-full bg-zinc-900 p-2 hover:bg-zinc-800">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h2 className="text-3xl font-black italic tracking-tight text-zinc-300">SYSTEM SETTINGS</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-8 lg:p-12">
        <div className="max-w-2xl mx-auto space-y-12">
           
           <section>
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500 mb-6 flex items-center gap-2">
                 Display Theme
              </h3>
              <div className="grid grid-cols-2 gap-4">
                 <button 
                   onClick={() => setTheme('dark')}
                   className={`flex items-center justify-center gap-3 rounded-2xl p-6 border transition-all ${theme === 'dark' ? 'bg-zinc-900 border-blue-500 text-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                 >
                    <Moon className="h-6 w-6" />
                    <span className="font-bold">DARK MODE</span>
                 </button>
                 <button 
                   onClick={() => setTheme('light')}
                   className={`flex items-center justify-center gap-3 rounded-2xl p-6 border transition-all ${theme === 'light' ? 'bg-white border-blue-500 text-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                 >
                    <Sun className="h-6 w-6" />
                    <span className="font-bold">LIGHT MODE</span>
                 </button>
              </div>
           </section>

           <section>
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500 mb-6">
                 Control Interface
              </h3>
              <div className="grid grid-cols-2 gap-4">
                 <button 
                   onClick={() => setMobileControls(false)}
                   className={`flex items-center justify-center gap-3 rounded-2xl p-6 border transition-all ${!mobileControls ? 'bg-zinc-900 border-blue-500 text-blue-500' : 'bg-transparent border-zinc-800 text-zinc-500'}`}
                 >
                    <Monitor className="h-6 w-6" />
                    <span className="font-bold">KEYBOARD & MOUSE</span>
                 </button>
                 <button 
                   onClick={() => setMobileControls(true)}
                   className={`flex items-center justify-center gap-3 rounded-2xl p-6 border transition-all ${mobileControls ? 'bg-zinc-900 border-blue-500 text-blue-500' : 'bg-transparent border-zinc-800 text-zinc-500'}`}
                 >
                    <Smartphone className="h-6 w-6" />
                    <span className="font-bold">MOBILE OVERLAY</span>
                 </button>
              </div>
           </section>

           <section>
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500 mb-6">
                 Account Management
              </h3>
              <button 
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-red-500/10 p-6 border border-red-500/20 text-red-500 font-bold hover:bg-red-500/20 transition-colors"
              >
                 <LogOut className="h-6 w-6" />
                 LOGOUT FROM SNIPE
              </button>
           </section>

           <section className="rounded-3xl bg-blue-500/5 p-8 border border-blue-500/10 flex items-start gap-4">
              <Info className="h-6 w-6 text-blue-500 mt-1" />
              <div>
                 <p className="text-sm text-zinc-400 leading-relaxed italic">
                    SNIPE v1.0.0 Alpha. Built for real-time combat. All coin earnings are stored on our secure Firebase servers. Mobile controls are currently in experimental phase.
                 </p>
              </div>
           </section>
        </div>
      </div>
    </div>
  );
}
