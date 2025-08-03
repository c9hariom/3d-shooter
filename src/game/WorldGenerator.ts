import * as THREE from 'three';
import { WorldObject, Advertisement } from '../types/Game';

export class WorldGenerator {
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public generateIsland(): WorldObject[] {
    const objects: WorldObject[] = [];

    // Create terrain
    this.createTerrain();

    // Create boundary walls
    this.createBoundaryWalls();

    // Create central hoarding with flashing lights
    this.createCentralHoarding();

    // Generate houses
    for (let i = 0; i < 25; i++) {
      objects.push(this.createHouse());
    }

    // Generate trees
    for (let i = 0; i < 60; i++) {
      objects.push(this.createTree());
    }

    // Generate rocks
    for (let i = 0; i < 40; i++) {
      objects.push(this.createRock());
    }

    // Generate animals (goats)
    for (let i = 0; i < 8; i++) {
      objects.push(this.createAnimal());
    }

    // Generate big hoardings
    this.createBigHoardings();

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

    // Different house types and colors
    const houseTypes = [
      { width: 8, height: 6, depth: 8, color: 0x8B4513, roofColor: 0x8B0000 }, // Brown
      { width: 10, height: 7, depth: 10, color: 0xDEB887, roofColor: 0xB22222 }, // Light brown
      { width: 7, height: 5, depth: 7, color: 0xF4A460, roofColor: 0xDC143C }, // Sandy
      { width: 9, height: 6, depth: 9, color: 0xCD853F, roofColor: 0x2F4F4F }, // Peru
      { width: 6, height: 4, depth: 6, color: 0xD2691E, roofColor: 0x708090 }, // Chocolate
      { width: 8, height: 5, depth: 8, color: 0xA0522D, roofColor: 0x4682B4 }, // Sienna
      { width: 7, height: 6, depth: 7, color: 0x8FBC8F, roofColor: 0x191970 }, // Sea green
      { width: 9, height: 7, depth: 9, color: 0x9ACD32, roofColor: 0x800080 }  // Yellow green
    ];

    const houseType = houseTypes[Math.floor(Math.random() * houseTypes.length)];

    // House base
    const baseGeometry = new THREE.BoxGeometry(houseType.width, houseType.height, houseType.depth);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: houseType.color });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = houseType.height / 2;
    base.castShadow = true;
    base.receiveShadow = true;
    houseGroup.add(base);

    // Roof
    const roofSize = Math.max(houseType.width, houseType.depth) * 0.8;
    const roofHeight = 3 + Math.random() * 2;
    const roofGeometry = new THREE.ConeGeometry(roofSize, roofHeight, 4);
    const roofMaterial = new THREE.MeshLambertMaterial({ color: houseType.roofColor });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = houseType.height + roofHeight / 2;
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

    rock.position.set(x, 1, z); // Position on ground, not floating
    rock.castShadow = true;
    rock.receiveShadow = true;
    this.scene.add(rock);

    return {
      id: `rock_${Math.random().toString(36).substr(2, 9)}`,
      type: 'rock',
      position: { x, y: 1, z },
      scale: { x: 1, y: 1, z: 1 }
    };
  }

  private createAnimal(): WorldObject {
    const animalGroup = new THREE.Group();

    // Goat body
    const bodyGeometry = new THREE.SphereGeometry(1, 8, 6);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    animalGroup.add(body);

    // Goat head
    const headGeometry = new THREE.SphereGeometry(0.6, 8, 6);
    const headMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.set(0.8, 1.5, 0);
    animalGroup.add(head);

    // Goat horns
    const hornGeometry = new THREE.ConeGeometry(0.1, 0.4, 4);
    const hornMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });

    const horn1 = new THREE.Mesh(hornGeometry, hornMaterial);
    horn1.position.set(0.8, 1.8, 0.2);
    horn1.rotation.z = -0.3;
    animalGroup.add(horn1);

    const horn2 = new THREE.Mesh(hornGeometry, hornMaterial);
    horn2.position.set(0.8, 1.8, -0.2);
    horn2.rotation.z = 0.3;
    animalGroup.add(horn2);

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
      animalGroup.add(leg);
    }

    // Position randomly
    const angle = Math.random() * Math.PI * 2;
    const distance = 40 + Math.random() * 140;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;

    animalGroup.position.set(x, 0, z);
    animalGroup.name = `goat_${Math.random().toString(36).substr(2, 9)}`;

    // Add goat properties
    (animalGroup as any).health = 4; // 4 shots to kill
    (animalGroup as any).isMoving = true;
    (animalGroup as any).moveDirection = Math.random() * Math.PI * 2;
    (animalGroup as any).moveSpeed = 2; // Slow movement
    (animalGroup as any).lastMoveTime = 0;

    this.scene.add(animalGroup);

    return {
      id: animalGroup.name,
      type: 'goat',
      position: { x, y: 0, z },
      scale: { x: 1, y: 1, z: 1 }
    };
  }

  private createBoundaryWalls() {
    const wallHeight = 8;
    const wallThickness = 1;
    const wallGeometry = new THREE.BoxGeometry(400, wallHeight, wallThickness);

    // Use a very light gray color that should be clearly visible
    const wallColor = 0xEEEEEE; // Very light gray, almost white

    // Create materials with explicit properties
    const createWallMaterial = () => new THREE.MeshLambertMaterial({
      color: wallColor,
      transparent: false,
      opacity: 1.0
    });

    // North wall (front)
    const northWall = new THREE.Mesh(wallGeometry, createWallMaterial());
    northWall.position.set(0, wallHeight / 2, -200);
    northWall.name = 'boundary_wall_north';
    northWall.castShadow = false;
    northWall.receiveShadow = true;
    this.scene.add(northWall);

    // South wall (back)
    const southWall = new THREE.Mesh(wallGeometry, createWallMaterial());
    southWall.position.set(0, wallHeight / 2, 200);
    southWall.name = 'boundary_wall_south';
    southWall.castShadow = false;
    southWall.receiveShadow = true;
    this.scene.add(southWall);

    // East wall (right)
    const eastWallGeometry = new THREE.BoxGeometry(wallThickness, wallHeight, 400);
    const eastWall = new THREE.Mesh(eastWallGeometry, createWallMaterial());
    eastWall.position.set(200, wallHeight / 2, 0);
    eastWall.name = 'boundary_wall_east';
    eastWall.castShadow = false;
    eastWall.receiveShadow = true;
    this.scene.add(eastWall);

    // West wall (left)
    const westWall = new THREE.Mesh(eastWallGeometry, createWallMaterial());
    westWall.position.set(-200, wallHeight / 2, 0);
    westWall.name = 'boundary_wall_west';
    westWall.castShadow = false;
    westWall.receiveShadow = true;
    this.scene.add(westWall);

    // Add text to walls
    this.addWallText();
  }

  private addWallText() {
    const textPositions = [
      { x: 0, y: 4, z: -195, rotation: 0 }, // North
      { x: 0, y: 4, z: 195, rotation: Math.PI }, // South
      { x: 195, y: 4, z: 0, rotation: Math.PI / 2 }, // East
      { x: -195, y: 4, z: 0, rotation: -Math.PI / 2 } // West
    ];

    textPositions.forEach(pos => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      canvas.width = 256;
      canvas.height = 64;

      context.fillStyle = '#ffffff';
      context.font = 'bold 32px Arial';
      context.textAlign = 'center';
      context.fillText('C9HARIOM', 128, 40);

      const texture = new THREE.CanvasTexture(canvas);
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const geometry = new THREE.PlaneGeometry(20, 5);
      const textMesh = new THREE.Mesh(geometry, material);

      textMesh.position.set(pos.x, pos.y, pos.z);
      textMesh.rotation.y = pos.rotation;
      this.scene.add(textMesh);
    });
  }

  private createCentralHoarding() {
    const hoardingGroup = new THREE.Group();

    // Create a simple bright yellow texture
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 512;
    canvas.height = 256;

    // Fill entire canvas with bright yellow
    context.fillStyle = '#ffff00';
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Add simple black text
    context.fillStyle = '#000000';
    context.font = 'bold 80px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('c9hariom', canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);

    // Create front billboard screen
    const frontBillboardGeometry = new THREE.PlaneGeometry(12, 6);
    const frontBillboardMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: false
    });
    const frontBillboard = new THREE.Mesh(frontBillboardGeometry, frontBillboardMaterial);
    frontBillboard.position.set(0, 6, 0.1);
    hoardingGroup.add(frontBillboard);

    // Create back billboard screen
    const backBillboardGeometry = new THREE.PlaneGeometry(12, 6);
    const backBillboardMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: false
    });
    const backBillboard = new THREE.Mesh(backBillboardGeometry, backBillboardMaterial);
    backBillboard.position.set(0, 6, -0.1);
    backBillboard.rotation.y = Math.PI;
    hoardingGroup.add(backBillboard);

    // Create 2 pillars
    const pillarGeometry = new THREE.BoxGeometry(0.8, 12, 0.8);
    const pillarMaterial = new THREE.MeshLambertMaterial({ color: 0x888888 });
    
    const leftPillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    leftPillar.position.set(-5, 6, 0);
    hoardingGroup.add(leftPillar);
    
    const rightPillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    rightPillar.position.set(5, 6, 0);
    hoardingGroup.add(rightPillar);

    // Add crossbeams
    const crossbeamGeometry = new THREE.BoxGeometry(10, 0.3, 0.3);
    const crossbeamMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
    
    const topCrossbeam = new THREE.Mesh(crossbeamGeometry, crossbeamMaterial);
    topCrossbeam.position.set(0, 11.5, 0);
    hoardingGroup.add(topCrossbeam);
    
    const bottomCrossbeam = new THREE.Mesh(crossbeamGeometry, crossbeamMaterial);
    bottomCrossbeam.position.set(0, 0.5, 0);
    hoardingGroup.add(bottomCrossbeam);

    // Add simple flashing lights
    this.addSimpleFlashingLights(hoardingGroup);

    hoardingGroup.position.set(0, 0, 0);
    this.scene.add(hoardingGroup);
  }

  private addSimpleFlashingLights(hoardingGroup: THREE.Group) {
    const lightPositions = [
      { x: -6, y: 9, z: 0.2 }, { x: 6, y: 9, z: 0.2 },
      { x: -6, y: 3, z: 0.2 }, { x: 6, y: 3, z: 0.2 },
      { x: -6, y: 9, z: -0.2 }, { x: 6, y: 9, z: -0.2 },
      { x: -6, y: 3, z: -0.2 }, { x: 6, y: 3, z: -0.2 }
    ];

    lightPositions.forEach((pos, index) => {
      const lightGeometry = new THREE.SphereGeometry(0.2, 8, 6);
      const lightMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        transparent: true,
        opacity: 0.8
      });
      const lightBulb = new THREE.Mesh(lightGeometry, lightMaterial);
      
      lightBulb.position.set(pos.x, pos.y, pos.z);
      lightBulb.name = `flashing_light_${index}`;
      
      (lightBulb as any).flashSpeed = 0.5 + Math.random() * 0.5;
      (lightBulb as any).flashOffset = Math.random() * Math.PI * 2;
      (lightBulb as any).isFlashing = true;
      
      hoardingGroup.add(lightBulb);
    });
  }

  private createBigHoardings() {
    const hoardingPositions = [
      { x: 150, y: 20, z: 150, rotation: Math.PI / 4 },
      { x: -150, y: 20, z: -150, rotation: -Math.PI / 4 },
      { x: 150, y: 20, z: -150, rotation: -Math.PI / 4 }
    ];

    hoardingPositions.forEach(pos => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      canvas.width = 512;
      canvas.height = 256;

      // Background
      context.fillStyle = '#1a1a1a';
      context.fillRect(0, 0, canvas.width, canvas.height);

      // Border
      context.strokeStyle = '#00ff00';
      context.lineWidth = 8;
      context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

      // Text
      context.fillStyle = '#00ff00';
      context.font = 'bold 64px Arial';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('C9HARIOM', canvas.width / 2, canvas.height / 2);

      const texture = new THREE.CanvasTexture(canvas);
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const geometry = new THREE.PlaneGeometry(30, 15);
      const hoarding = new THREE.Mesh(geometry, material);

      hoarding.position.set(pos.x, pos.y, pos.z);
      hoarding.rotation.y = pos.rotation;
      this.scene.add(hoarding);
    });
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

    // Generate more health pickups
    for (let i = 0; i < 8; i++) {
      const pickup = this.createHealthPickup();
      pickups.push(pickup);
    }

    return pickups;
  }

  private createHealthPickup(): any {
    const pickupGroup = new THREE.Group();

    // Health cross
    const crossGeometry = new THREE.BoxGeometry(2, 0.5, 0.5);
    const crossMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
    const cross1 = new THREE.Mesh(crossGeometry, crossMaterial);
    const cross2 = new THREE.Mesh(crossGeometry, crossMaterial);
    cross2.rotation.z = Math.PI / 2;

    pickupGroup.add(cross1);
    pickupGroup.add(cross2);

    const angle = Math.random() * Math.PI * 2;
    const distance = 30 + Math.random() * 120;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;

    pickupGroup.position.set(x, 2, z);
    pickupGroup.name = `health_${Math.random().toString(36).substr(2, 9)}`;
    this.scene.add(pickupGroup);

    return {
      id: pickupGroup.name,
      position: { x, y: 2, z },
      collected: false
    };
  }
}