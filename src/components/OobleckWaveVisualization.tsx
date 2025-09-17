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
  
  // Membrane dimensions
  const membraneWidth = 4.0;
  const membraneHeight = 4.0;
  
  // Particle system
  const particlesRef = useRef<Particle[]>([]);
  const particleMeshesRef = useRef<THREE.Mesh[]>([]);
  const membraneRef = useRef<THREE.Mesh | null>(null);
  
  // Time for animation
  const timeRef = useRef(0);

  // Initialize Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f3ee); // Claude's Pampas
    sceneRef.current = scene;

    // Camera setup - top-down view
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 8, 0);
    camera.lookAt(0, 0, 0);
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

    // Add OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = true;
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
      
      if (controlsRef.current) {
        controlsRef.current.update();
      }
      
      renderer.render(scene, camera);
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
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
    
    // Create a grid of particles
    const particleCount = 400;
    const gridSize = Math.sqrt(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      const x = (i % gridSize) / gridSize * membraneWidth - membraneWidth / 2;
      const z = Math.floor(i / gridSize) / gridSize * membraneHeight - membraneHeight / 2;
      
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

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="text-xs text-gray-600 space-y-1">
          <div>• Adjust Mode M and N to see different Chladni patterns</div>
          <div>• Use frequency and amplitude sliders to control wave</div>
          <div>• Particles cluster at nodes, move from antinodes</div>
          <div>• Mouse to orbit, scroll to zoom</div>
        </div>
      </div>
    </div>
  );
}
