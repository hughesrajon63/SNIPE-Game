import { useState } from 'react';
import { db } from '../lib/firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { motion } from 'motion/react';
import { ArrowLeft, ShoppingCart, Shield, Sword, Coins, Check } from 'lucide-react';
import { UserProfile } from '../types';

interface ShopScreenProps {
  profile: UserProfile | null;
  onBack: () => void;
  onUpdate: () => void;
}

const WEAPONS = [
  { id: 'pistol', name: 'Standard Pistol', price: 0, damage: 20, accuracy: 'High' },
  { id: 'smg', name: 'Micro SMG', price: 500, damage: 15, accuracy: 'Medium' },
  { id: 'sniper', name: 'Heavy Sniper', price: 1500, damage: 80, accuracy: 'Maximum' },
];

const ARMOR = [
  { id: 'basic_vest', name: 'Basic Vest', price: 0, protection: '10%' },
  { id: 'combat_armor', name: 'Combat Armor', price: 800, protection: '40%' },
  { id: 'juggernaut', name: 'Juggernaut Suit', price: 2500, protection: '70%' },
];

const PETS = [
  { id: 'dog', name: 'Combat Dog', price: 1000, description: 'A loyal dog trailing you' },
  { id: 'drone', name: 'Scout Drone', price: 2000, description: 'Hovering metallic drone' },
  { id: 'cat', name: 'Ninja Cat', price: 1500, description: 'A stealthy little kitty' },
];

export function ShopScreen({ profile, onBack, onUpdate }: ShopScreenProps) {
  const [buying, setBuying] = useState<string | null>(null);

  const buyItem = async (type: 'guns' | 'armor' | 'pets', id: string, price: number) => {
    if (!profile || profile.coins < price) return;
    setBuying(id);
    try {
      const docRef = doc(db, 'users', profile.userId);
      await updateDoc(docRef, {
        [`inventory.${type}`]: arrayUnion(id),
        coins: profile.coins - price
      });
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setBuying(null);
    }
  };

  const equipItem = async (type: 'gun' | 'armor' | 'pet', id: string) => {
    if (!profile) return;
    try {
      const docRef = doc(db, 'users', profile.userId);
      await updateDoc(docRef, {
        [`equipped.${type}`]: id
      });
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 p-6">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="rounded-full bg-zinc-900 p-2 hover:bg-zinc-800">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h2 className="text-3xl font-black italic tracking-tight text-amber-500">ARSENAL SHOP</h2>
        </div>
        <div className="flex items-center gap-3 rounded-full bg-amber-500/10 px-6 py-2 border border-amber-500/20">
           <Coins className="h-5 w-5 text-amber-500" />
           <span className="font-mono text-xl font-bold text-amber-500">{profile?.coins}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 lg:p-12">
        <section className="mb-12">
           <h3 className="mb-6 flex items-center gap-2 text-xl font-bold uppercase tracking-widest text-zinc-500">
              <Sword className="h-5 w-5" /> Firepower
           </h3>
           <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {WEAPONS.map(w => {
                 const owned = profile?.inventory.guns.includes(w.id);
                 const equipped = profile?.equipped.gun === w.id;
                 return (
                    <ShopItem 
                      key={w.id} 
                      name={w.name} 
                      desc={`Damage: ${w.damage} | Accuracy: ${w.accuracy}`} 
                      price={w.price} 
                      owned={owned} 
                      equipped={equipped}
                      loading={buying === w.id}
                      onBuy={() => buyItem('guns', w.id, w.price)}
                      onEquip={() => equipItem('gun', w.id)}
                    />
                 );
              })}
           </div>
        </section>

        <section className="mb-12">
           <h3 className="mb-6 flex items-center gap-2 text-xl font-bold uppercase tracking-widest text-zinc-500">
              <Shield className="h-5 w-5" /> Protection
           </h3>
           <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {ARMOR.map(a => {
                 const owned = profile?.inventory.armor?.includes(a.id);
                 const equipped = profile?.equipped.armor === a.id;
                 return (
                    <ShopItem 
                      key={a.id} 
                      name={a.name} 
                      desc={`Mitigation: ${a.protection}`} 
                      price={a.price} 
                      owned={owned} 
                      equipped={equipped}
                      loading={buying === a.id}
                      onBuy={() => buyItem('armor', a.id, a.price)}
                      onEquip={() => equipItem('armor', a.id)}
                    />
                 );
              })}
           </div>
        </section>

        <section className="mb-12">
           <h3 className="mb-6 flex items-center gap-2 text-xl font-bold uppercase tracking-widest text-zinc-500">
              <Sword className="h-5 w-5" /> Pets
           </h3>
           <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {PETS.map(p => {
                 const owned = profile?.inventory.pets?.includes(p.id);
                 const equipped = profile?.equipped.pet === p.id;
                 return (
                    <ShopItem 
                      key={p.id} 
                      name={p.name} 
                      desc={p.description} 
                      price={p.price} 
                      owned={owned} 
                      equipped={equipped}
                      loading={buying === p.id}
                      onBuy={() => buyItem('pets', p.id, p.price)}
                      onEquip={() => equipItem('pet', p.id)}
                    />
                 );
              })}
           </div>
        </section>
      </div>
    </div>
  );
}

function ShopItem({ name, desc, price, owned, equipped, onBuy, onEquip, loading }: any) {
  return (
    <div className="flex flex-col justify-between rounded-2xl bg-zinc-900 p-6 border border-zinc-800 hover:border-amber-500/50 transition-colors">
      <div>
        <h4 className="text-xl font-bold">{name}</h4>
        <p className="mt-1 text-sm text-zinc-500 italic">{desc}</p>
      </div>
      
      <div className="mt-8">
        {owned ? (
          equipped ? (
            <div className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-500/10 p-3 text-green-500 border border-green-500/20 font-black italic">
               <Check className="h-5 w-5" /> EQUIPPED
            </div>
          ) : (
            <button 
              onClick={onEquip}
              className="w-full rounded-lg bg-zinc-800 p-3 font-bold text-white hover:bg-zinc-700 transition-colors uppercase tracking-widest text-sm"
            >
              Equip
            </button>
          )
        ) : (
          <button 
            disabled={loading}
            onClick={onBuy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 p-3 font-bold text-white hover:bg-amber-500 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Buying...' : <><Coins className="h-4 w-4" /> {price}</>}
          </button>
        )}
      </div>
    </div>
  );
}
