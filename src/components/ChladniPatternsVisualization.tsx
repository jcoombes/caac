'use client';

/**
 * Chladni Patterns Visualization
 * 
 * Simulates Chladni patterns - the nodal patterns formed by sand or particles
 * on a vibrating plate. Named after Ernst Chladni who first studied these patterns.
 * 
 * Wikipedia: https://en.wikipedia.org/wiki/Chladni_figures
 * 
 * The patterns show the standing wave modes of a rectangular membrane,
 * with particles clustering at the nodes (zero displacement) and moving
 * away from the antinodes (maximum displacement).
 */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  originalPosition: THREE.Vector3;
  mass: number;
}

export default function ChladniPatternsVisualization() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationRef = useRef<number | null>(null);
  
  // Wave parameters
  const [frequency, setFrequency] = useState(1.0);
  const [amplitude, setAmplitude] = useState(2.0);
  const [damping, setDamping] = useState(0.95);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Normal mode parameters (m, n) for rectangular membrane
  const [modeM, setModeM] = useState(1);
  const [modeN, setModeN] = useState(1);
  
  // Camera scene management
  const [currentScene, setCurrentScene] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // 6 KENDRICK HUMBLE VIBE camera scenes - Optimized for 4x4 membrane
  const cameraScenes = [
    {
      name: "God's Eye",
      position: new THREE.Vector3(0, 12, 0),
      target: new THREE.Vector3(0, 0, 0),
      description: "Birds eye view - Perfect pattern overview"
    },
    {
      name: "Dramatic Low",
      position: new THREE.Vector3(0, 2, 6),
      target: new THREE.Vector3(0, 0, 0),
      description: "Low angle - Show me somethin' natural"
    },
    {
      name: "Dutch Tilt",
      position: new THREE.Vector3(4, 4, 4),
      target: new THREE.Vector3(0, 0, 0),
      description: "Cinematic angle - Be humble, sit down"
    },
    {
      name: "Intimate Close",
      position: new THREE.Vector3(0, 1, 3),
      target: new THREE.Vector3(0, 0, 0),
      description: "Particle level - I'm so fuckin' sick and tired of the Photoshop"
    },
    {
      name: "Wide Cinematic",
      position: new THREE.Vector3(0, 6, 8),
      target: new THREE.Vector3(0, 0, 0),
      description: "Epic wide - Show me somethin' real"
    },
    {
      name: "Orbital Chaos",
      position: new THREE.Vector3(6, 3, -6),
      target: new THREE.Vector3(0, 0, 0),
      description: "Dynamic orbit - Be humble, bitch"
    }
  ];
  
  // Membrane dimensions
  const membraneWidth = 4.0;
  const membraneHeight = 4.0;
  
  // Particle system
  const particlesRef = useRef<Particle[]>([]);
  const particleMeshesRef = useRef<THREE.Mesh[]>([]);
  const membraneRef = useRef<THREE.Mesh | null>(null);
  
  // Time for animation
  const timeRef = useRef(0);
  
  // Camera transition state - HUMBLE VIBE
  const transitionStartTimeRef = useRef(0);
  const transitionDuration = 1500; // 1.5 seconds - faster, more dynamic
  const startPositionRef = useRef(new THREE.Vector3());
  const startTargetRef = useRef(new THREE.Vector3());
  const targetPositionRef = useRef(new THREE.Vector3());
  const targetTargetRef = useRef(new THREE.Vector3());
  
  // Auto-rotation and dynamic movement
  const [autoRotate, setAutoRotate] = useState(false);
  const rotationSpeedRef = useRef(0.002);
  const baseTimeRef = useRef(0);

  // Initialize Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f3ee); // Claude's Pampas
    sceneRef.current = scene;

    // Camera setup - optimized for half-width canvas
    const camera = new THREE.PerspectiveCamera(
      60, // Slightly narrower FOV for better framing
      (window.innerWidth / 2) / window.innerHeight, // Half-width aspect ratio
      0.1,
      1000
    );
    const initialScene = cameraScenes[0];
    camera.position.copy(initialScene.position);
    camera.lookAt(initialScene.target);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(0, 1, 0);
    scene.add(directionalLight);

    // Add OrbitControls - HUMBLE STYLE
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.02; // More responsive
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.autoRotate = false; // We'll control this manually
    controls.autoRotateSpeed = 2.0;
    controls.enableKeys = true;
    controls.keys = {
      LEFT: 'ArrowLeft',
      UP: 'ArrowUp', 
      RIGHT: 'ArrowRight',
      BOTTOM: 'ArrowDown'
    };
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    // Create membrane
    createMembrane(scene);
    
    // Create Chladni pattern particles
    createChladniParticles(scene);

    // Animation loop
    const animate = () => {
      timeRef.current += 0.016; // ~60fps
      
      if (isPlaying) {
        updateWave();
        updateParticles();
      }
      
      // Handle camera transitions
      updateCameraTransition();
      
      // Handle auto-rotation and dynamic movement
      updateDynamicCamera();
      
      if (controlsRef.current) {
        controlsRef.current.update();
      }
      
      renderer.render(scene, camera);
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Handle resize - maintain half-width aspect ratio
    const handleResize = () => {
      camera.aspect = (window.innerWidth / 2) / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth / 2, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (controlsRef.current) {
        controlsRef.current.dispose();
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isPlaying, modeM, modeN, frequency, amplitude]);

  // Create the membrane surface (invisible - only for wave calculations)
  const createMembrane = (scene: THREE.Scene) => {
    const geometry = new THREE.PlaneGeometry(membraneWidth, membraneHeight, 64, 64);
    const material = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      wireframe: false,
      transparent: true,
      opacity: 0.0 // Completely invisible
    });
    
    const membrane = new THREE.Mesh(geometry, material);
    membrane.rotation.x = -Math.PI / 2; // Lay flat
    // Don't add to scene - keep invisible
    membraneRef.current = membrane;
  };

  // Create Chladni pattern particles
  const createChladniParticles = (scene: THREE.Scene) => {
    const particles: Particle[] = [];
    const particleMeshes: THREE.Mesh[] = [];
    
    // Create a grid of particles - optimized for 4x4 membrane
    const particleCount = 400;
    const gridSize = Math.sqrt(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      const x = (i % gridSize) / (gridSize - 1) * membraneWidth - membraneWidth / 2;
      const z = Math.floor(i / gridSize) / (gridSize - 1) * membraneHeight - membraneHeight / 2;
      
      const particle: Particle = {
        position: new THREE.Vector3(x, 0, z),
        velocity: new THREE.Vector3(0, 0, 0),
        originalPosition: new THREE.Vector3(x, 0, z),
        mass: 1.0
      };
      
      particles.push(particle);
      
      // Create particle mesh
      const particleGeometry = new THREE.SphereGeometry(0.02, 8, 6);
      const particleMaterial = new THREE.MeshLambertMaterial({ 
        color: 0xc15f3c, // Claude's Crail orange
        emissive: new THREE.Color(0xc15f3c).multiplyScalar(0.1)
      });
      
      const particleMesh = new THREE.Mesh(particleGeometry, particleMaterial);
      particleMesh.position.copy(particle.position);
      scene.add(particleMesh);
      particleMeshes.push(particleMesh);
    }
    
    particlesRef.current = particles;
    particleMeshesRef.current = particleMeshes;
  };

  // Calculate wave displacement at a point (x, z) and time t
  const calculateWaveDisplacement = (x: number, z: number, t: number): number => {
    const Lx = membraneWidth;
    const Lz = membraneHeight;
    
    // Normal mode frequency calculation
    const c = 1.0; // Wave speed
    const omega = c * Math.PI * Math.sqrt(
      (modeM / Lx) ** 2 + (modeN / Lz) ** 2
    );
    
    // Standing wave solution
    const displacement = amplitude * Math.sin(modeM * Math.PI * x / Lx) * 
                        Math.sin(modeN * Math.PI * z / Lz) * 
                        Math.sin(omega * t * frequency);
    
    return displacement;
  };

  // Update the membrane wave
  const updateWave = () => {
    if (!membraneRef.current) return;
    
    const geometry = membraneRef.current.geometry as THREE.PlaneGeometry;
    const positions = geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 2];
      const y = calculateWaveDisplacement(x, z, timeRef.current);
      positions[i + 1] = y;
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
  };

  // Update particle positions based on wave
  const updateParticles = () => {
    particlesRef.current.forEach((particle, index) => {
      const x = particle.originalPosition.x;
      const z = particle.originalPosition.z;
      
      // Calculate wave displacement at particle position
      const waveY = calculateWaveDisplacement(x, z, timeRef.current);
      
      // Calculate wave gradient for particle movement
      const dx = 0.01;
      const dz = 0.01;
      const gradX = (calculateWaveDisplacement(x + dx, z, timeRef.current) - 
                    calculateWaveDisplacement(x - dx, z, timeRef.current)) / (2 * dx);
      const gradZ = (calculateWaveDisplacement(x, z + dz, timeRef.current) - 
                    calculateWaveDisplacement(x, z - dz, timeRef.current)) / (2 * dz);
      
      // Apply wave forces to particles
      const forceX = -gradX * 0.1;
      const forceZ = -gradZ * 0.1;
      
      particle.velocity.x += forceX;
      particle.velocity.z += forceZ;
      
      // Update position
      particle.position.x = x + particle.velocity.x;
      particle.position.z = z + particle.velocity.z;
      particle.position.y = waveY + 0.1; // Slightly above surface
      
      // Apply damping
      particle.velocity.multiplyScalar(damping);
      
      // Update mesh
      if (particleMeshesRef.current[index]) {
        particleMeshesRef.current[index].position.copy(particle.position);
      }
    });
  };

  const startSimulation = () => {
    setIsPlaying(true);
  };

  const stopSimulation = () => {
    setIsPlaying(false);
  };

  const resetSimulation = () => {
    setIsPlaying(false);
    timeRef.current = 0;
    
    // Reset particles to original positions
    particlesRef.current.forEach((particle, index) => {
      particle.position.copy(particle.originalPosition);
      particle.velocity.set(0, 0, 0);
      
      if (particleMeshesRef.current[index]) {
        particleMeshesRef.current[index].position.copy(particle.position);
      }
    });
  };

  // Smooth camera transition function - HUMBLE STYLE
  const updateCameraTransition = () => {
    if (!isTransitioning || !cameraRef.current || !controlsRef.current) return;
    
    const elapsed = Date.now() - transitionStartTimeRef.current;
    const progress = Math.min(elapsed / transitionDuration, 1);
    
    // SICK easing function - more dramatic than basic ease-in-out
    const easedProgress = progress < 0.5 
      ? 4 * progress * progress * progress 
      : 1 - Math.pow(-2 * progress + 2, 4) / 2;
    
    // Interpolate camera position with some bounce
    const currentPos = cameraRef.current.position;
    currentPos.lerpVectors(startPositionRef.current, targetPositionRef.current, easedProgress);
    
    // Interpolate camera target
    const currentTarget = controlsRef.current.target;
    currentTarget.lerpVectors(startTargetRef.current, targetTargetRef.current, easedProgress);
    
    // Update camera to look at target
    cameraRef.current.lookAt(currentTarget);
    
    // End transition
    if (progress >= 1) {
      setIsTransitioning(false);
    }
  };

  // Dynamic camera movement - HUMBLE VIBE
  const updateDynamicCamera = () => {
    if (!cameraRef.current || !controlsRef.current || isTransitioning) return;
    
    baseTimeRef.current += 0.016;
    
    if (autoRotate) {
      // Smooth orbital rotation
      const radius = cameraRef.current.position.length();
      const angle = baseTimeRef.current * rotationSpeedRef.current;
      
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = cameraRef.current.position.y;
      
      cameraRef.current.position.set(x, y, z);
      cameraRef.current.lookAt(0, 0, 0);
    }
    
    // Add subtle camera shake when simulation is running
    if (isPlaying && amplitude > 2.0) {
      const shakeIntensity = (amplitude - 2.0) * 0.01;
      const shakeX = (Math.random() - 0.5) * shakeIntensity;
      const shakeY = (Math.random() - 0.5) * shakeIntensity;
      const shakeZ = (Math.random() - 0.5) * shakeIntensity;
      
      cameraRef.current.position.add(new THREE.Vector3(shakeX, shakeY, shakeZ));
    }
  };

  // Transition to a specific camera scene
  const transitionToScene = (sceneIndex: number) => {
    if (isTransitioning || sceneIndex === currentScene) return;
    
    const targetScene = cameraScenes[sceneIndex];
    if (!targetScene || !cameraRef.current || !controlsRef.current) return;
    
    // Store current camera state
    startPositionRef.current.copy(cameraRef.current.position);
    startTargetRef.current.copy(controlsRef.current.target);
    
    // Set target camera state
    targetPositionRef.current.copy(targetScene.position);
    targetTargetRef.current.copy(targetScene.target);
    
    // Start transition
    setIsTransitioning(true);
    transitionStartTimeRef.current = Date.now();
    setCurrentScene(sceneIndex);
  };

  // Next scene
  const nextScene = () => {
    const nextIndex = (currentScene + 1) % cameraScenes.length;
    transitionToScene(nextIndex);
  };

  // Previous scene
  const prevScene = () => {
    const prevIndex = (currentScene - 1 + cameraScenes.length) % cameraScenes.length;
    transitionToScene(prevIndex);
  };

  // Toggle auto-rotation
  const toggleAutoRotate = () => {
    setAutoRotate(!autoRotate);
  };

  // Random scene - HUMBLE STYLE
  const randomScene = () => {
    const randomIndex = Math.floor(Math.random() * cameraScenes.length);
    transitionToScene(randomIndex);
  };

  // Keyboard controls - HUMBLE VIBE
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      switch(event.key) {
        case 'ArrowLeft':
          prevScene();
          break;
        case 'ArrowRight':
          nextScene();
          break;
        case ' ':
          event.preventDefault();
          if (isPlaying) {
            stopSimulation();
          } else {
            startSimulation();
          }
          break;
        case 'r':
        case 'R':
          randomScene();
          break;
        case 'a':
        case 'A':
          toggleAutoRotate();
          break;
        case 'Escape':
          setAutoRotate(false);
          setIsPlaying(false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentScene, isPlaying, autoRotate, isTransitioning]);

  return (
    <div className="relative w-screen h-screen">
      {/* Three.js canvas */}
      <div ref={mountRef} className="absolute inset-0" />
      
      {/* UI Overlay */}
      <div className="absolute top-4 left-4 z-20">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          <span className="text-[#C15F3C]">
            CHLADNI PATTERNS
          </span>
        </h1>
        
        {/* Controls */}
        <div className="space-y-3">
          <div className="flex space-x-2">
            <button
              onClick={startSimulation}
              disabled={isPlaying}
              className="px-3 py-1 text-sm bg-[#C15F3C] hover:bg-[#A04F32] disabled:bg-[#B1ADA1] text-white rounded transition-all duration-300"
            >
              {isPlaying ? 'Playing' : 'Start'}
            </button>
            <button
              onClick={stopSimulation}
              disabled={!isPlaying}
              className="px-3 py-1 text-sm bg-[#B1ADA1] hover:bg-[#9A9689] disabled:bg-[#B1ADA1] text-white rounded transition-colors"
            >
              Stop
            </button>
            <button
              onClick={resetSimulation}
              className="px-3 py-1 text-sm bg-[#B1ADA1] hover:bg-[#9A9689] text-white rounded transition-colors"
            >
              Reset
            </button>
          </div>
          
          {/* Camera Scene Controls - HUMBLE VIBE */}
          <div className="space-y-2">
            <div className="text-sm text-gray-700 font-medium">
              🎥 {cameraScenes[currentScene].name}
            </div>
            <div className="flex space-x-1">
              <button
                onClick={prevScene}
                disabled={isTransitioning}
                className="px-2 py-1 text-xs bg-[#B1ADA1] hover:bg-[#9A9689] disabled:bg-[#B1ADA1] text-white rounded transition-colors"
              >
                ←
              </button>
              <button
                onClick={nextScene}
                disabled={isTransitioning}
                className="px-2 py-1 text-xs bg-[#B1ADA1] hover:bg-[#9A9689] disabled:bg-[#B1ADA1] text-white rounded transition-colors"
              >
                →
              </button>
              <button
                onClick={randomScene}
                disabled={isTransitioning}
                className="px-2 py-1 text-xs bg-[#C15F3C] hover:bg-[#A04F32] text-white rounded transition-colors"
              >
                🎲
              </button>
              <button
                onClick={toggleAutoRotate}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  autoRotate 
                    ? 'bg-[#C15F3C] hover:bg-[#A04F32] text-white' 
                    : 'bg-[#B1ADA1] hover:bg-[#9A9689] text-white'
                }`}
              >
                🔄
              </button>
            </div>
            <div className="text-xs text-gray-600 italic">
              {cameraScenes[currentScene].description}
            </div>
          </div>
          
          {/* Normal Mode Controls */}
          <div className="space-y-2">
            <div className="text-sm text-gray-700">
              <label className="block">Mode M: {modeM}</label>
              <input
                type="range"
                min="1"
                max="5"
                value={modeM}
                onChange={(e) => setModeM(parseInt(e.target.value))}
                className="w-24 accent-[#C15F3C]"
              />
            </div>
            <div className="text-sm text-gray-700">
              <label className="block">Mode N: {modeN}</label>
              <input
                type="range"
                min="1"
                max="5"
                value={modeN}
                onChange={(e) => setModeN(parseInt(e.target.value))}
                className="w-24 accent-[#C15F3C]"
              />
            </div>
          </div>
          
          {/* Wave Parameters */}
          <div className="space-y-2">
            <div className="text-sm text-gray-700">
              <label className="block">Frequency: {frequency.toFixed(1)}</label>
              <input
                type="range"
                min="0.1"
                max="3.0"
                step="0.1"
                value={frequency}
                onChange={(e) => setFrequency(parseFloat(e.target.value))}
                className="w-24 accent-[#C15F3C]"
              />
            </div>
            <div className="text-sm text-gray-700">
              <label className="block">Amplitude: {amplitude.toFixed(1)}</label>
              <input
                type="range"
                min="0.5"
                max="4.0"
                step="0.1"
                value={amplitude}
                onChange={(e) => setAmplitude(parseFloat(e.target.value))}
                className="w-24 accent-[#C15F3C]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Info Panel */}
      <div className="absolute top-4 right-4 z-20">
        <div className="text-right text-sm text-gray-700 space-y-1">
          <div>Mode: ({modeM}, {modeN})</div>
          <div>Frequency: {frequency.toFixed(1)} Hz</div>
          <div>Amplitude: {amplitude.toFixed(1)}</div>
          <div>Status: {isPlaying ? 'Playing' : 'Stopped'}</div>
        </div>
      </div>

      {/* Instructions - HUMBLE STYLE */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="text-xs text-gray-600 space-y-1">
          <div className="font-medium text-[#C15F3C]">🎬 HUMBLE CONTROLS:</div>
          <div>• ← → Arrow keys: Switch camera angles</div>
          <div>• SPACE: Play/Pause simulation</div>
          <div>• R: Random camera scene</div>
          <div>• A: Toggle auto-rotation</div>
          <div>• ESC: Stop everything</div>
          <div>• Mouse: Manual orbit & zoom</div>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="absolute bottom-4 right-4 z-20">
        <div className="text-xs text-gray-600 space-y-1 text-right">
          <div className={`font-medium ${autoRotate ? 'text-[#C15F3C]' : 'text-gray-500'}`}>
            🔄 Auto-rotate: {autoRotate ? 'ON' : 'OFF'}
          </div>
          <div className={`font-medium ${isTransitioning ? 'text-[#C15F3C]' : 'text-gray-500'}`}>
            🎥 Transition: {isTransitioning ? 'ACTIVE' : 'READY'}
          </div>
        </div>
      </div>
    </div>
  );
}
