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
    this.soundManager = new SoundManager();
    this.playerController = new PlayerController(this.scene, this.camera, mainPlayer, this.soundManager);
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
    this.weaponSystem.updateGunPosition();
    this.updateAdvertisements();
    this.updateGoats(deltaTime);
    this.updateFlashingLights(currentTime);
    this.checkHealthPickups();

    // Update player position in game state
    const player = this.gameState.players.get(this.playerId);
    if (player) {
      player.position = this.playerController.getPlayer().position;
    }

    this.renderer.render(this.scene, this.camera);
  };

  private updateFlashingLights(currentTime: number) {
    // Update all flashing lights
    this.scene.children.forEach(child => {
      if (child.name && (child.name.startsWith('flashing_light_front_') || child.name.startsWith('flashing_light_back_'))) {
        const light = child as any;
        if (light.isFlashing) {
          // Calculate flash intensity based on time
          const flashIntensity = Math.sin(currentTime * 0.003 * light.flashSpeed + light.flashOffset);
          const opacity = 0.3 + (flashIntensity * 0.7); // Vary opacity between 0.3 and 1.0
          
          if (light.material) {
            light.material.opacity = Math.max(0.1, opacity);
            light.material.needsUpdate = true;
          }
        }
      }
    });
  }

  private updateGoats(deltaTime: number) {
    // Update goat movement
    this.scene.children.forEach(child => {
      if (child.name && child.name.startsWith('goat_') && (child as any).isMoving) {
        const goat = child as any;
        
        // Move goat slowly
        goat.lastMoveTime += deltaTime;
        if (goat.lastMoveTime > 2) { // Change direction every 2 seconds
          goat.moveDirection = Math.random() * Math.PI * 2;
          goat.lastMoveTime = 0;
        }
        
        // Apply movement
        const moveX = Math.cos(goat.moveDirection) * goat.moveSpeed * deltaTime;
        const moveZ = Math.sin(goat.moveDirection) * goat.moveSpeed * deltaTime;
        
        goat.position.x += moveX;
        goat.position.z += moveZ;
        
        // Keep goats within bounds
        const distanceFromCenter = Math.sqrt(
          goat.position.x * goat.position.x + 
          goat.position.z * goat.position.z
        );
        
        if (distanceFromCenter > 180) {
          const angle = Math.atan2(goat.position.z, goat.position.x);
          goat.position.x = Math.cos(angle) * 180;
          goat.position.z = Math.sin(angle) * 180;
          goat.moveDirection = angle + Math.PI; // Turn back toward center
        }
      }
    });
  }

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
      
      // Check for goat hits
      this.checkGoatHits();
      
      return true;
    }
    return false;
  }

  private checkGoatHits() {
    const player = this.gameState.players.get(this.playerId);
    if (!player) return;

    const cameraDirection = this.playerController.getCameraDirection();
    const raycaster = new THREE.Raycaster();
    raycaster.set(this.camera.position, cameraDirection);

    // Get all objects that can be hit
    const hitObjects: THREE.Object3D[] = [];
    
    this.scene.children.forEach(child => {
      // Check for goats, houses, trees, rocks, walls
      if (child.name && (
        child.name.startsWith('goat_') ||
        child.name.startsWith('house_') ||
        child.name.startsWith('tree_') ||
        child.name.startsWith('rock_') ||
        child.name.includes('wall') ||
        child.name.includes('hoarding')
      )) {
        hitObjects.push(child);
      }
    });

    // Cast ray and get intersections
    const intersects = raycaster.intersectObjects(hitObjects, true);
    
    if (intersects.length > 0) {
      const firstHit = intersects[0];
      const hitObject = firstHit.object;
      
      // Check if it's a goat
      if (hitObject.parent && hitObject.parent.name && hitObject.parent.name.startsWith('goat_')) {
        const goat = hitObject.parent as any;
        goat.health--;
        
        if (goat.health <= 0) {
          // Goat killed - give health and respawn
          player.health = Math.min(150, player.health + 50); // Max health 150
          this.soundManager.playKill();
          
          // Remove current goat
          this.scene.remove(goat);
          
          // Spawn new goat at random location
          setTimeout(() => {
            this.spawnNewGoat();
          }, 3000); // Respawn after 3 seconds
        } else {
          // Goat hit but not killed
          this.soundManager.playDamage();
        }
      } else {
        // Hit other object (house, tree, rock, wall) - bullet stops here
        this.soundManager.playDamage();
      }
      
      // Create blast effect at hit point
      this.weaponSystem.createBlastEffect(firstHit.point);
    }
  }

  private spawnNewGoat() {
    const angle = Math.random() * Math.PI * 2;
    const distance = 40 + Math.random() * 140;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    
    // Create new goat
    const goatGroup = new THREE.Group();
    
    // Goat body
    const bodyGeometry = new THREE.SphereGeometry(1, 8, 6);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    goatGroup.add(body);
    
    // Goat head
    const headGeometry = new THREE.SphereGeometry(0.6, 8, 6);
    const headMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.set(0.8, 1.5, 0);
    goatGroup.add(head);
    
    // Goat horns
    const hornGeometry = new THREE.ConeGeometry(0.1, 0.4, 4);
    const hornMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
    
    const horn1 = new THREE.Mesh(hornGeometry, hornMaterial);
    horn1.position.set(0.8, 1.8, 0.2);
    horn1.rotation.z = -0.3;
    goatGroup.add(horn1);
    
    const horn2 = new THREE.Mesh(hornGeometry, hornMaterial);
    horn2.position.set(0.8, 1.8, -0.2);
    horn2.rotation.z = 0.3;
    goatGroup.add(horn2);
    
    // Legs
    const legGeometry = new THREE.CylinderGeometry(0.2, 0.2, 1);
    const legMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Mesh(legGeometry, legMaterial);
      const angle = (i / 4) * Math.PI * 2;
      leg.position.set(
        Math.cos(angle) * 0.8,
        0.5,
        Math.sin(angle) * 0.8
      );
      goatGroup.add(leg);
    }
    
    goatGroup.position.set(x, 0, z);
    goatGroup.name = `goat_${Math.random().toString(36).substr(2, 9)}`;
    
    // Add goat properties
    (goatGroup as any).health = 4;
    (goatGroup as any).isMoving = true;
    (goatGroup as any).moveDirection = Math.random() * Math.PI * 2;
    (goatGroup as any).moveSpeed = 2;
    (goatGroup as any).lastMoveTime = 0;
    
    this.scene.add(goatGroup);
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