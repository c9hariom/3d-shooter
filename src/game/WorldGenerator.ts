import * as THREE from 'three';
import { WorldObject, Advertisement } from '../types/Game';

export class WorldGenerator {
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public generateIsland(): WorldObject[] {
    const objects: WorldObject[] = [];
    
    // Create flat island terrain
    this.createTerrain();
    
    // Generate houses
    for (let i = 0; i < 20; i++) {
      const house = this.createHouse();
      objects.push(house);
    }

    // Generate trees
    for (let i = 0; i < 50; i++) {
      const tree = this.createTree();
      objects.push(tree);
    }

    // Generate rocks
    for (let i = 0; i < 30; i++) {
      const rock = this.createRock();
      objects.push(rock);
    }

    return objects;
  }

  private createTerrain() {
    // Create a simple flat plane for the island
    const geometry = new THREE.PlaneGeometry(400, 400, 32, 32);
    const material = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    
    const terrain = new THREE.Mesh(geometry, material);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -0.1; // Slightly below player to ensure player is on ground
    terrain.receiveShadow = true;
    this.scene.add(terrain);
  }

  private createHouse(): WorldObject {
    const houseGroup = new THREE.Group();
    
    // House base
    const baseGeometry = new THREE.BoxGeometry(8, 6, 8);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 3;
    base.castShadow = true;
    base.receiveShadow = true;
    houseGroup.add(base);

    // Roof
    const roofGeometry = new THREE.ConeGeometry(6, 4, 4);
    const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x8B0000 });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 8;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    houseGroup.add(roof);

    // Position randomly on island, avoid center
    const angle = Math.random() * Math.PI * 2;
    const distance = 60 + Math.random() * 120;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    
    houseGroup.position.set(x, 0, z); // Position on ground level
    this.scene.add(houseGroup);

    return {
      id: `house_${Math.random().toString(36).substr(2, 9)}`,
      type: 'house',
      position: { x, y: 0, z },
      scale: { x: 1, y: 1, z: 1 }
    };
  }

  private createTree(): WorldObject {
    const treeGroup = new THREE.Group();
    
    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.8, 6);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 3;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Leaves
    const leavesGeometry = new THREE.SphereGeometry(3, 8, 6);
    const leavesMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
    leaves.position.y = 7;
    leaves.castShadow = true;
    treeGroup.add(leaves);

    // Position randomly, avoid center
    const angle = Math.random() * Math.PI * 2;
    const distance = 30 + Math.random() * 150;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    
    treeGroup.position.set(x, 0, z); // Position on ground level
    this.scene.add(treeGroup);

    return {
      id: `tree_${Math.random().toString(36).substr(2, 9)}`,
      type: 'tree',
      position: { x, y: 0, z },
      scale: { x: 1, y: 1, z: 1 }
    };
  }

  private createRock(): WorldObject {
    const geometry = new THREE.DodecahedronGeometry(2);
    const material = new THREE.MeshLambertMaterial({ color: 0x696969 });
    const rock = new THREE.Mesh(geometry, material);
    
    const angle = Math.random() * Math.PI * 2;
    const distance = 20 + Math.random() * 160;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    
    rock.position.set(x, 2, z);
    rock.castShadow = true;
    rock.receiveShadow = true;
    this.scene.add(rock);

    return {
      id: `rock_${Math.random().toString(36).substr(2, 9)}`,
      type: 'rock',
      position: { x, y: 2, z },
      scale: { x: 1, y: 1, z: 1 }
    };
  }

  public generateAdvertisements(): Advertisement[] {
    const ads: Advertisement[] = [];
    
    // Boundary advertisements around the island
    const boundaryNames = [
      'MEGA CORP',
      'SUPER BRAND',
      'ULTRA TECH',
      'GLOBAL INC',
      'PREMIUM PLUS',
      'ELITE GROUP',
      'SUPREME CO',
      'MASTER PRO',
      'CHAMPION LLC',
      'VICTORY CORP',
      'TRIUMPH INC',
      'LEGENDARY CO'
    ];
    
    // Create boundary advertisements in a circle around the island
    const boundaryRadius = 220;
    const numBoundaryAds = 8;
    
    for (let i = 0; i < numBoundaryAds; i++) {
      const angle = (i / numBoundaryAds) * Math.PI * 2;
      const x = Math.cos(angle) * boundaryRadius;
      const z = Math.sin(angle) * boundaryRadius;
      const y = 25;
      
      const name = boundaryNames[Math.floor(Math.random() * boundaryNames.length)];
      const boundaryAd = this.createBoundaryAdvertisement(name, x, y, z);
      ads.push(boundaryAd);
    }
    
    // Balloons
    for (let i = 0; i < 3; i++) {
      const balloon = this.createBalloon(`C9${i + 1}`);
      ads.push(balloon);
    }

    return ads;
  }

  private createBoundaryAdvertisement(name: string, x: number, y: number, z: number): Advertisement {
    const adGroup = new THREE.Group();
    
    // Create a large billboard
    const billboardGeometry = new THREE.PlaneGeometry(12, 6);
    const billboardMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x333333,
      transparent: true,
      opacity: 0.9
    });
    const billboard = new THREE.Mesh(billboardGeometry, billboardMaterial);
    adGroup.add(billboard);

    // Create text texture
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 256;
    canvas.height = 128;
    
    // Background
    context.fillStyle = '#1a1a1a';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Border
    context.strokeStyle = '#00ff00';
    context.lineWidth = 4;
    context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
    
    // Text
    context.fillStyle = '#00ff00';
    context.font = 'bold 24px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(name, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    billboardMaterial.map = texture;
    billboardMaterial.needsUpdate = true;

    // Position the billboard to face the center of the island
    const angle = Math.atan2(z, x);
    billboard.rotation.y = angle + Math.PI; // Face inward
    
    adGroup.position.set(x, y, z);
    this.scene.add(adGroup);

    return {
      id: `boundary_${name.replace(/\s+/g, '_')}`,
      name,
      type: 'boundary',
      position: { x, y, z },
      velocity: undefined
    };
  }

  private createBalloon(name: string): Advertisement {
    const balloonGroup = new THREE.Group();
    
    // Balloon
    const balloonGeometry = new THREE.SphereGeometry(2, 16, 12);
    const balloonMaterial = new THREE.MeshLambertMaterial({ 
      color: Math.random() * 0xffffff 
    });
    const balloon = new THREE.Mesh(balloonGeometry, balloonMaterial);
    balloonGroup.add(balloon);

    // Text
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 128;
    canvas.height = 32;
    context.fillStyle = '#ffffff';
    context.font = 'bold 16px Arial';
    context.textAlign = 'center';
    context.fillText(name, 64, 20);

    const texture = new THREE.CanvasTexture(canvas);
    const textMaterial = new THREE.MeshBasicMaterial({ map: texture });
    const textGeometry = new THREE.PlaneGeometry(4, 1);
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.position.y = -3;
    balloonGroup.add(textMesh);

    const x = (Math.random() - 0.5) * 300;
    const y = 30 + Math.random() * 15;
    const z = (Math.random() - 0.5) * 300;
    
    balloonGroup.position.set(x, y, z);
    this.scene.add(balloonGroup);

    return {
      id: `balloon_${name}`,
      name,
      type: 'balloon',
      position: { x, y, z },
      velocity: { x: (Math.random() - 0.5) * 1, y: 0, z: (Math.random() - 0.5) * 1 }
    };
  }

  public generateHealthPickups(): any[] {
    const pickups: any[] = [];
    
    for (let i = 0; i < 5; i++) {
      const pickup = this.createHealthPickup();
      pickups.push(pickup);
    }

    return pickups;
  }

  private createHealthPickup(): any {
    const geometry = new THREE.SphereGeometry(1, 8, 6);
    const material = new THREE.MeshLambertMaterial({ color: 0xff0000 });
    const pickup = new THREE.Mesh(geometry, material);
    
    const angle = Math.random() * Math.PI * 2;
    const distance = 30 + Math.random() * 120;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    
    pickup.position.set(x, 2, z);
    pickup.castShadow = true;
    this.scene.add(pickup);

    return {
      id: `health_${Math.random().toString(36).substr(2, 9)}`,
      position: { x, y: 2, z },
      collected: false
    };
  }
}