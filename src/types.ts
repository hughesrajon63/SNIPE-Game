export interface Player {
  id: string;
  username: string;
  x: number;
  y: number;
  angle: number;
  health: number;
  armor: number;
  score: number;
  lobbyId: string;
  appearance: {
    color: string;
    hat?: string;
  };
  weapon: {
    type: string;
    accuracy: number;
    damage: number;
  };
  pet?: string;
}

export interface Bullet {
  id: string;
  playerId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
}

export interface LobbyInfo {
  id: string;
  name: string;
  ownerId: string;
  ownerUsername: string;
  maxPlayers: number;
  currentPlayers: number;
  isPrivate: boolean;
  status: 'waiting' | 'playing' | 'finished';
  mapType?: string;
}

export interface UserStats {
  kills: number;
  deaths: number;
  wins: number;
}

export interface UserProfile {
  userId: string;
  username: string;
  coins: number;
  stats: UserStats;
  inventory: {
    guns: string[];
    armor: string[];
    pets?: string[];
    appearance: any;
  };
  equipped: {
    gun: string;
    armor: string;
    pet?: string;
  };
  friends: string[];
  createdAt: string;
}
