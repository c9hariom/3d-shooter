import * as THREE from 'three';
import { WorldGenerator } from './WorldGenerator';
import { PlayerController } from './PlayerController';
import { WeaponSystem } from './WeaponSystem';
import { NetworkManager } from './NetworkManager';
import { SoundManager } from './SoundManager';
import { Player, GameState, WorldObject, Advertisement, HealthPickup } from '../types/Game';

export class GameEngine {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private worldGenerator: WorldGenerator;
  private playerController: PlayerController;
  private weaponSystem: WeaponSystem;
  private networkManager: NetworkManager;
  private soundManager: SoundManager;
  private gameState: GameState;
  private animationId: number | null = null;
  private playerId: string;
  private playerName: string;
  private lastTime: number = 0;

  // Event handlers
  public onPlayerJoined?: (player: Player) => void;
  public onPlayerLeft?: (playerId: string) => void;
  public onPlayerKilled?: (killerId: string, victimId: string) => void;

  constructor(canvas: HTMLCanvasElement, playerId: string, playerName: string) {
    this.playerId = playerId;
    this.playerName = playerName;

    // Create main player object
    const mainPlayer: Player = {
      id: playerId,
      name: playerName,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      health: 100,
      bullets: 20,
      kills: 0,
      isReloading: false,
      lastShot: 0
    };

    // Initialize Three.js
    this.scene = new THREE.Scene();
    
    // Get canvas dimensions
    const rect = canvas.getBoundingClientRect();
    const width = rect.width * window.devicePixelRatio;
    const height = rect.height * window.devicePixelRatio;
    
    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000); // Realistic FOV
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x87CEEB); // Sky blue

    // Initialize game systems
    this.worldGenerator = new WorldGenerator(this.scene);
    this.playerController = new PlayerController(this.scene, this.camera, mainPlayer);
    this.soundManager = new SoundManager();
    this.weaponSystem = new WeaponSystem(this.scene, this.camera, this.soundManager);
    this.networkManager = new NetworkManager(this.playerId);

    // Initialize game state
    this.gameState = {
      players: new Map([[playerId, mainPlayer]]),
      worldObjects: [],
      advertisements: [],
      healthPickups: []
    };

    this.setupScene();
    this.setupEventListeners();
  }

  private setupScene() {
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(100, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -250;
    directionalLight.shadow.camera.right = 250;
    directionalLight.shadow.camera.top = 250;
    directionalLight.shadow.camera.bottom = -250;
    this.scene.add(directionalLight);

    // Generate world
    this.gameState.worldObjects = this.worldGenerator.generateIsland();
    this.gameState.advertisements = this.worldGenerator.generateAdvertisements();
    this.gameState.healthPickups = this.worldGenerator.generateHealthPickups();

    // Set initial camera position - ensure player is above ground
    this.camera.position.set(0, 1.7, 0); // Realistic eye level above ground
    this.camera.lookAt(0, 1.7, -1); // Look forward at eye level
    
    // Ensure player starts at ground level
    const player = this.gameState.players.get(this.playerId);
    if (player) {
      player.position.y = 0; // Ground level
    }
  }

  private setupEventListeners() {
    // Handle window resize
    window.addEventListener('resize', () => {
      const canvas = this.renderer.domElement;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width * window.devicePixelRatio;
      const height = rect.height * window.devicePixelRatio;
      
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    });
  }

  public start() {
    this.lastTime = performance.now();
    this.animate();
  }

  public stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private animate = () => {
    this.animationId = requestAnimationFrame(this.animate);

    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
    this.lastTime = currentTime;

    // Update game systems
    this.playerController.update(deltaTime);
    this.updateAdvertisements();
    this.checkHealthPickups();

    // Update player position in game state
    const player = this.gameState.players.get(this.playerId);
    if (player) {
      player.position = this.playerController.getPlayer().position;
    }

    this.renderer.render(this.scene, this.camera);
  };

  private updateAdvertisements() {
    this.gameState.advertisements.forEach(ad => {
      if (ad.velocity) {
        ad.position.x += ad.velocity.x * 0.016;
        ad.position.z += ad.velocity.z * 0.016;

        // Keep within bounds
        if (Math.abs(ad.position.x) > 300) ad.velocity.x *= -1;
        if (Math.abs(ad.position.z) > 300) ad.velocity.z *= -1;

        // Update 3D object position
        const object = this.scene.getObjectByName(ad.id);
        if (object) {
          object.position.set(ad.position.x, ad.position.y, ad.position.z);
        }
      }
    });
  }

  private checkHealthPickups() {
    const player = this.gameState.players.get(this.playerId);
    if (!player) return;

    this.gameState.healthPickups.forEach((pickup, index) => {
      if (!pickup.collected) {
        const distance = Math.sqrt(
          Math.pow(player.position.x - pickup.position.x, 2) +
          Math.pow(player.position.z - pickup.position.z, 2)
        );

        if (distance < 3) {
          pickup.collected = true;
          player.health = 100;
          this.soundManager.playHealthPickup();

          // Remove from scene
          const object = this.scene.getObjectByName(pickup.id);
          if (object) {
            this.scene.remove(object);
          }
        }
      }
    });
  }

  public shoot(): boolean {
    const player = this.gameState.players.get(this.playerId);
    if (!player || player.isReloading) {
      return false;
    }

    const success = this.weaponSystem.shoot();
    if (success) {
      player.bullets = this.weaponSystem.getBullets();
      player.lastShot = Date.now();
      return true;
    }
    return false;
  }

  public reload(): boolean {
    const player = this.gameState.players.get(this.playerId);
    if (!player || player.isReloading || player.bullets === 20) {
      return false;
    }

    player.isReloading = true;
    
    // Use the weapon system's reload method
    this.weaponSystem.reload().then(() => {
      player.bullets = this.weaponSystem.getBullets();
      player.isReloading = false;
    });
    
    return true;
  }

  public getGameState(): GameState {
    return this.gameState;
  }
}