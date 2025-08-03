import * as THREE from 'three';
import { WorldObject, Advertisement } from '../types/Game';

export interface Player {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  health: number;
  bullets: number;
  kills: number;
  isReloading: boolean;
  lastShot: number;
}

export interface WorldObject {
  id: string;
  type: string;
  position: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
}

export interface Advertisement {
  id: string;
  name: string;
  type: string;
  position: { x: number; y: number; z: number };
  velocity?: { x: number; y: number; z: number };
}

export interface HealthPickup {
  id: string;
  position: { x: number; y: number; z: number };
  collected: boolean;
}

export interface GameState {
  players: Map<string, Player>;
  worldObjects: WorldObject[];
  advertisements: Advertisement[];
  healthPickups: HealthPickup[];
}