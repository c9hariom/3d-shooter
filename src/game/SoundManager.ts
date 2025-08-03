export class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private isInitialized: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  constructor() {
    // Don't initialize immediately - wait for user interaction
  }

  private async initializeAudio() {
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this._initializeAudio();
    return this.initializationPromise;
  }

  private async _initializeAudio() {
    try {
      // Create audio context only when needed
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      // Resume if suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      await this.generateSounds();
      this.isInitialized = true;
      console.log('Audio system initialized successfully');
    } catch (error) {
      console.warn('Audio initialization failed:', error);
      this.isInitialized = false;
    }
  }

  private async generateSounds() {
    // Generate shoot sound
    this.createShootSound();
    // Generate reload sound
    this.createReloadSound();
    // Generate damage sound
    this.createDamageSound();
    // Generate kill sound
    this.createKillSound();
    // Generate health pickup sound
    this.createHealthPickupSound();
    // Generate footstep sound
    this.createFootstepSound();
  }

  private createShootSound() {
    if (!this.audioContext) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Create a gunshot-like sound
      data[i] = Math.random() * 0.3 * Math.exp(-t * 10) * Math.sin(t * 1000);
    }

    this.sounds.set('shoot', buffer);
  }

  private createReloadSound() {
    if (!this.audioContext) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.5;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Create a mechanical reload sound
      data[i] = Math.random() * 0.2 * Math.sin(t * 200) * Math.exp(-t * 2);
    }

    this.sounds.set('reload', buffer);
  }

  private createDamageSound() {
    if (!this.audioContext) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Create a damage/hit sound
      data[i] = Math.random() * 0.4 * Math.exp(-t * 8) * Math.sin(t * 800);
    }

    this.sounds.set('damage', buffer);
  }

  private createKillSound() {
    if (!this.audioContext) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.0;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Create a victory/kill sound
      data[i] = Math.sin(t * 440) * 0.3 * Math.exp(-t * 2) + 
                Math.sin(t * 554) * 0.2 * Math.exp(-t * 3);
    }

    this.sounds.set('kill', buffer);
  }

  private createHealthPickupSound() {
    if (!this.audioContext) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.4;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Create a positive pickup sound
      data[i] = Math.sin(t * 523) * 0.3 * Math.exp(-t * 3) + 
                Math.sin(t * 659) * 0.2 * Math.exp(-t * 4);
    }

    this.sounds.set('health', buffer);
  }

  public async playSound(soundName: string, volume: number = 1.0) {
    try {
      // Initialize audio if not already done
      if (!this.isInitialized) {
        await this.initializeAudio();
      }

      if (!this.audioContext || !this.isInitialized) {
        console.warn('Audio not initialized, cannot play sound:', soundName);
        return;
      }

      // Resume context if suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      const buffer = this.sounds.get(soundName);
      if (!buffer) {
        console.warn('Sound not found:', soundName);
        return;
      }

      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();
      
      source.buffer = buffer;
      gainNode.gain.value = volume;
      
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      source.start();
    } catch (error) {
      console.warn('Failed to play sound:', soundName, error);
    }
  }

  public async playShoot() {
    await this.playSound('shoot', 0.6); // Increased from 0.3
  }

  public async playReload() {
    await this.playSound('reload', 0.5); // Increased from 0.2
  }

  public async playDamage() {
    await this.playSound('damage', 0.6); // Increased from 0.4
  }

  public async playKill() {
    await this.playSound('kill', 0.8); // Increased from 0.5
  }

  public async playHealthPickup(): Promise<void> {
    await this.playSound('health', 0.5);
  }

  public async playFootstep(): Promise<void> {
    await this.playSound('footstep', 0.3);
  }

  private createFootstepSound() {
    if (!this.audioContext) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.1; // Short footstep sound
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    // Create a footstep sound with grass/ground texture
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      const frequency = 200 + Math.random() * 100; // Random frequency variation
      const amplitude = Math.exp(-t * 10); // Quick decay
      const noise = (Math.random() - 0.5) * 2; // Add some noise for texture
      
      data[i] = (Math.sin(2 * Math.PI * frequency * t) * 0.3 + noise * 0.1) * amplitude;
    }

    this.sounds.set('footstep', buffer);
  }

  public setMasterVolume(volume: number) {
    // Implementation for master volume control
  }
}