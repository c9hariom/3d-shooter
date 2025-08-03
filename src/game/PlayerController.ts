import * as THREE from 'three';
import { Player } from '../types/Game';
import { SoundManager } from './SoundManager';

export class PlayerController {
  private player: Player;
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private keys: { [key: string]: boolean } = {};
  private mouseX: number = 0;
  private mouseY: number = 0;
  private moveSpeed: number = 50;
  private lastFootstepTime: number = 0;
  private footstepInterval: number = 0.5; // Time between footsteps in seconds
  private soundManager: SoundManager;
  private velocity = new THREE.Vector3();
  private direction = new THREE.Vector3();
  private isLocked = false;
  
  // Camera limits - prevent world tilting
  private readonly MAX_LOOK_UP = Math.PI / 6; // 30 degrees up (prevent tilting)
  private readonly MAX_LOOK_DOWN = Math.PI / 6; // 30 degrees down (can see ground)
  private readonly MOUSE_SENSITIVITY = 0.001; // Reduced sensitivity

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, player: Player, soundManager: SoundManager) {
    this.scene = scene;
    this.camera = camera;
    this.player = player;
    this.soundManager = soundManager;
    
    // Set proper field of view for realistic perspective
    this.camera.fov = 60; // Realistic field of view
    this.camera.updateProjectionMatrix();
    
    this.setupControls();
    this.setupCamera();
  }

  private setupControls() {
    // Keyboard controls
    document.addEventListener('keydown', (event) => {
      this.keys[event.code] = true;
    });

    document.addEventListener('keyup', (event) => {
      this.keys[event.code] = false;
    });

    // Mouse controls with strict limits to prevent world tilting
    document.addEventListener('mousemove', (event) => {
      if (this.isLocked) {
        // Horizontal mouse movement (left/right) - full 360 degrees
        this.mouseX -= event.movementX * this.MOUSE_SENSITIVITY;
        
        // Vertical mouse movement (up/down) - very limited to prevent tilting
        this.mouseY -= event.movementY * this.MOUSE_SENSITIVITY;
        this.mouseY = Math.max(-this.MAX_LOOK_UP, Math.min(this.MAX_LOOK_DOWN, this.mouseY));
      }
    });

    // Click to lock mouse
    document.addEventListener('click', () => {
      if (!this.isLocked) {
        document.body.requestPointerLock();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement === document.body;
    });
  }

  private setupCamera() {
    // Position camera at realistic eye level - not floating
    this.camera.position.set(
      this.player.position.x,
      1.7, // Realistic eye level (average human height)
      this.player.position.z
    );

    // Apply mouse rotation with strict limits to prevent world tilting
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.mouseX;
    this.camera.rotation.x = this.mouseY;
    
    // Ensure camera never tilts the world by limiting roll
    this.camera.rotation.z = 0; // Force roll to always be 0
  }

  public update(deltaTime: number) {
    this.handleMovement(deltaTime);
    this.updateCamera();
    // this.triggerFootstepSound(deltaTime); // Footstep sound disabled
  }

  private handleMovement(deltaTime: number) {
    // Reset direction
    this.direction.set(0, 0, 0);

    // Get input - WASD controls (CAMERA RELATIVE)
    if (this.keys['KeyW']) this.direction.z -= 1; // W = Forward
    if (this.keys['KeyS']) this.direction.z += 1; // S = Backward
    if (this.keys['KeyA']) this.direction.x -= 1; // A = Left
    if (this.keys['KeyD']) this.direction.x += 1; // D = Right

    // Normalize direction
    if (this.direction.length() > 0) {
      this.direction.normalize();
    }

    // Apply movement speed and delta time
    this.velocity.copy(this.direction).multiplyScalar(this.moveSpeed * deltaTime);

    // Apply camera rotation to movement direction - make movement relative to camera
    this.velocity.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.mouseX);

    // Update player position (camera relative)
    this.player.position.x += this.velocity.x;
    this.player.position.z += this.velocity.z;
    
    // Force player to stay at ground level - prevent going below world
    this.player.position.y = 0;

    // Keep player within island bounds
    const distanceFromCenter = Math.sqrt(
      this.player.position.x * this.player.position.x + 
      this.player.position.z * this.player.position.z
    );
    
    if (distanceFromCenter > 200) {
      const angle = Math.atan2(this.player.position.z, this.player.position.x);
      this.player.position.x = Math.cos(angle) * 200;
      this.player.position.z = Math.sin(angle) * 200;
    }
  }

  private updateCamera() {
    // Position camera at realistic eye level - not floating
    this.camera.position.set(
      this.player.position.x,
      1.7, // Realistic eye level (average human height)
      this.player.position.z
    );

    // Apply mouse rotation with strict limits to prevent world tilting
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.mouseX;
    this.camera.rotation.x = this.mouseY;
    
    // Ensure camera never tilts the world by limiting roll
    this.camera.rotation.z = 0; // Force roll to always be 0
  }

  private triggerFootstepSound(deltaTime: number) {
    if (this.keys['KeyW'] || this.keys['KeyS'] || this.keys['KeyA'] || this.keys['KeyD']) {
      const currentTime = Date.now() / 1000; // Get current time in seconds
      if (currentTime - this.lastFootstepTime > this.footstepInterval) {
        this.soundManager.playFootstep();
        this.lastFootstepTime = currentTime;
      }
    }
  }

  public getPlayer(): Player {
    return this.player;
  }

  public getCameraDirection(): THREE.Vector3 {
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    return direction;
  }

  public isMoving(): boolean {
    return this.keys['KeyW'] || this.keys['KeyS'] || this.keys['KeyA'] || this.keys['KeyD'];
  }
}