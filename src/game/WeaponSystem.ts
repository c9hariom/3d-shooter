import * as THREE from 'three';
import { SoundManager } from './SoundManager';

export class WeaponSystem {
  private bullets: number = 20;
  private maxBullets: number = 20;
  private isReloading: boolean = false;
  private soundManager: SoundManager;
  private scene: THREE.Scene;
  private camera: THREE.Camera;

  constructor(scene: THREE.Scene, camera: THREE.Camera, soundManager: SoundManager) {
    this.scene = scene;
    this.camera = camera;
    this.soundManager = soundManager;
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
    // Create a visual bullet tracer
    const geometry = new THREE.CylinderGeometry(0.05, 0.05, 2);
    const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const tracer = new THREE.Mesh(geometry, material);

    // Position at camera/gun position
    const cameraPosition = this.camera.position.clone();
    const cameraDirection = new THREE.Vector3();
    this.camera.getWorldDirection(cameraDirection);

    tracer.position.copy(cameraPosition);
    tracer.lookAt(cameraPosition.clone().add(cameraDirection));
    tracer.rotateX(Math.PI / 2);

    this.scene.add(tracer);

    // Animate the tracer
    const targetPosition = cameraPosition.clone().add(cameraDirection.multiplyScalar(100));
    
    const animate = () => {
      tracer.position.lerp(targetPosition, 0.3);
      
      if (tracer.position.distanceTo(targetPosition) > 1) {
        requestAnimationFrame(animate);
      } else {
        this.scene.remove(tracer);
      }
    };
    
    animate();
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