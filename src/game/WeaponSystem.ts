import * as THREE from 'three';
import { SoundManager } from './SoundManager';

export class WeaponSystem {
  private bullets: number = 20;
  private maxBullets: number = 20;
  private isReloading: boolean = false;
  private soundManager: SoundManager;
  private scene: THREE.Scene;
  private camera: THREE.Camera;
  private gunModel: THREE.Group | null = null;

  constructor(scene: THREE.Scene, camera: THREE.Camera, soundManager: SoundManager) {
    this.scene = scene;
    this.camera = camera;
    this.soundManager = soundManager;
    this.createGunModel();
  }

  private createGunModel() {
    // Create a simple gun model
    this.gunModel = new THREE.Group();
    
    // Gun body
    const gunBodyGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.8);
    const gunBodyMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const gunBody = new THREE.Mesh(gunBodyGeometry, gunBodyMaterial);
    this.gunModel.add(gunBody);
    
    // Gun barrel
    const barrelGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.6);
    const barrelMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
    const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.4, 0, 0);
    this.gunModel.add(barrel);
    
    // Gun handle
    const handleGeometry = new THREE.BoxGeometry(0.05, 0.2, 0.05);
    const handleMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const handle = new THREE.Mesh(handleGeometry, handleMaterial);
    handle.position.set(0, -0.15, 0);
    this.gunModel.add(handle);
    
    // Position gun in camera view (bottom right)
    this.gunModel.position.set(0.3, -0.2, -0.5);
    this.gunModel.scale.set(0.5, 0.5, 0.5);
    
    this.scene.add(this.gunModel);
  }

  public updateGunPosition() {
    if (this.gunModel) {
      // Update gun position to follow camera
      this.gunModel.position.copy(this.camera.position);
      this.gunModel.rotation.copy(this.camera.rotation);
      this.gunModel.translateX(0.3);
      this.gunModel.translateY(-0.2);
      this.gunModel.translateZ(-0.5);
    }
  }

  public getBullets(): number {
    return this.bullets;
  }

  public getMaxBullets(): number {
    return this.maxBullets;
  }

  public isReloadingWeapon(): boolean {
    return this.isReloading;
  }

  public canShoot(): boolean {
    return this.bullets > 0 && !this.isReloading;
  }

  public shoot(): boolean {
    if (!this.canShoot()) {
      return false;
    }

    this.bullets--;
    this.soundManager.playShoot();
    this.createBulletTracer();
    
    return true;
  }

  public reload(): Promise<void> {
    if (this.isReloading || this.bullets === this.maxBullets) {
      return Promise.resolve();
    }

    this.isReloading = true;
    this.soundManager.playReload();

    return new Promise((resolve) => {
      setTimeout(() => {
        this.bullets = this.maxBullets;
        this.isReloading = false;
        resolve();
      }, 2000); // 2 second reload time
    });
  }

  private createBulletTracer(): void {
    // Create a visible bullet
    const bulletGeometry = new THREE.SphereGeometry(0.05, 8, 6);
    const bulletMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xffff00,
      emissive: 0xffff00,
      emissiveIntensity: 0.5
    });
    const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);

    // Position at camera/gun position
    const cameraPosition = this.camera.position.clone();
    const cameraDirection = new THREE.Vector3();
    this.camera.getWorldDirection(cameraDirection);

    bullet.position.copy(cameraPosition);
    this.scene.add(bullet);

    // Calculate bullet trajectory
    const bulletSpeed = 100;
    const bulletVelocity = cameraDirection.clone().multiplyScalar(bulletSpeed);
    const bulletLife = 2; // seconds
    let bulletTime = 0;

    // Animate bullet
    const animate = (deltaTime: number) => {
      bulletTime += deltaTime;
      
      // Move bullet
      bullet.position.add(bulletVelocity.clone().multiplyScalar(deltaTime));
      
      // Check for collision with ground or objects
      if (bullet.position.y <= 0 || bulletTime >= bulletLife) {
        // Create blast effect at impact point
        this.createBlastEffect(bullet.position.clone());
        this.scene.remove(bullet);
        return;
      }
      
      requestAnimationFrame(() => animate(0.016));
    };
    
    animate(0.016);
  }

  public createBlastEffect(position: THREE.Vector3) {
    // Create blast particle system
    const blastGeometry = new THREE.SphereGeometry(0.5, 8, 6);
    const blastMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xff6600,
      transparent: true,
      opacity: 0.8
    });
    const blast = new THREE.Mesh(blastGeometry, blastMaterial);
    blast.position.copy(position);
    blast.position.y = 0.1; // Slightly above ground
    this.scene.add(blast);

    // Animate blast expansion and fade
    let blastTime = 0;
    const blastDuration = 0.5;
    
    const animateBlast = (deltaTime: number) => {
      blastTime += deltaTime;
      const progress = blastTime / blastDuration;
      
      if (progress >= 1) {
        this.scene.remove(blast);
        return;
      }
      
      // Expand and fade
      blast.scale.setScalar(1 + progress * 2);
      blastMaterial.opacity = 0.8 * (1 - progress);
      
      requestAnimationFrame(() => animateBlast(0.016));
    };
    
    animateBlast(0.016);
  }

  public checkHit(targetPosition: THREE.Vector3, targetRadius: number = 2): boolean {
    // Simple raycast from camera position in camera direction
    const raycaster = new THREE.Raycaster();
    const cameraDirection = new THREE.Vector3();
    this.camera.getWorldDirection(cameraDirection);
    
    raycaster.set(this.camera.position, cameraDirection);
    
    // Check if ray intersects with target sphere
    const distance = raycaster.ray.distanceToPoint(targetPosition);
    return distance <= targetRadius;
  }
}