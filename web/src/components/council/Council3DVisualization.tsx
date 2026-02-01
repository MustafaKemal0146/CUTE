// C.U.T.E 3D Council Visualization - Three.js Powered
// Created by: Mustafa Kemal Çıngıl
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { SwarmPhase } from '../../types';

export interface Council3DAgent {
  id: string;
  name: string;
  status: 'idle' | 'thinking' | 'speaking' | 'complete';
  content?: string;
}

interface Council3DVisualizationProps {
  agents: Council3DAgent[];
  activePhase: SwarmPhase | null;
  activeAgentId?: string;
  communications: Array<{ from: string; to: string; type: 'critique' | 'support' | 'question' }>;
  onAgentClick?: (agentId: string) => void;
}

// Agent configuration with colors
const AGENT_CONFIGS: Record<string, { color: string; emissive: string; emoji: string }> = {
  architect: { color: '#f59e0b', emissive: '#f59e0b', emoji: '🏗️' },
  devils_advocate: { color: '#ef4444', emissive: '#ef4444', emoji: '😈' },
  visionary: { color: '#8b5cf6', emissive: '#8b5cf6', emoji: '🔮' },
  pragmatist: { color: '#10b981', emissive: '#10b981', emoji: '⚖️' },
  moderator: { color: '#eab308', emissive: '#eab308', emoji: '👑' },
};

// Calculate 3D positions in a circle
function getAgentPosition3D(index: number, total: number, radius: number = 3): [number, number, number] {
  const angle = (index * 2 * Math.PI) / total - Math.PI / 2;
  return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
}

// Animated particle beam between agents
function ParticleBeam({ 
  start, 
  end, 
  color, 
  active 
}: { 
  start: [number, number, number]; 
  end: [number, number, number]; 
  color: string;
  active: boolean;
}) {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 50;
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const t = i / particleCount;
      positions[i * 3] = start[0] + (end[0] - start[0]) * t;
      positions[i * 3 + 1] = start[1] + (end[1] - start[1]) * t + Math.sin(t * Math.PI) * 0.3;
      positions[i * 3 + 2] = start[2] + (end[2] - start[2]) * t;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [start, end]);

  useFrame((state) => {
    if (particlesRef.current && active) {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      const time = state.clock.elapsedTime;
      
      for (let i = 0; i < particleCount; i++) {
        const t = ((i / particleCount) + time * 0.5) % 1;
        positions[i * 3] = start[0] + (end[0] - start[0]) * t;
        positions[i * 3 + 1] = start[1] + (end[1] - start[1]) * t + Math.sin(t * Math.PI) * 0.5;
        positions[i * 3 + 2] = start[2] + (end[2] - start[2]) * t;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  if (!active) return null;

  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial
        size={0.08}
        color={color}
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}


// Connection line between agents
function ConnectionLine({ 
  start, 
  end, 
  active,
  color 
}: { 
  start: [number, number, number]; 
  end: [number, number, number];
  active: boolean;
  color: string;
}) {
  const lineRef = useRef<THREE.Line>(null);
  
  const geometry = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(...start),
      new THREE.Vector3(
        (start[0] + end[0]) / 2,
        0.5,
        (start[2] + end[2]) / 2
      ),
      new THREE.Vector3(...end)
    );
    const points = curve.getPoints(30);
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    return geo;
  }, [start, end]);

  const material = useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: active ? color : '#ffffff',
      transparent: true,
      opacity: active ? 0.8 : 0.15,
    });
  }, [active, color]);

  useFrame((state) => {
    if (lineRef.current) {
      const mat = lineRef.current.material as THREE.LineBasicMaterial;
      if (active) {
        mat.opacity = 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
      }
    }
  });

  return <primitive object={new THREE.Line(geometry, material)} ref={lineRef} />;
}

// Animated agent sphere
function AgentNode({ 
  agent, 
  position, 
  isActive, 
  onClick 
}: { 
  agent: Council3DAgent;
  position: [number, number, number];
  isActive: boolean;
  onClick?: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const config = AGENT_CONFIGS[agent.id] || AGENT_CONFIGS.architect;
  
  useFrame((state) => {
    if (meshRef.current) {
      // Floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.1;
      
      // Rotation when thinking
      if (agent.status === 'thinking') {
        meshRef.current.rotation.y += 0.02;
      }
      
      // Scale pulse when active
      if (isActive) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.1;
        meshRef.current.scale.setScalar(scale);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
    
    // Glow effect
    if (glowRef.current) {
      const glowScale = isActive ? 1.8 + Math.sin(state.clock.elapsedTime * 3) * 0.3 : 1.3;
      glowRef.current.scale.setScalar(glowScale);
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = isActive ? 0.3 : 0.1;
    }
  });

  const statusColor = agent.status === 'thinking' ? '#fbbf24' : 
                      agent.status === 'complete' ? '#22c55e' : 
                      agent.status === 'speaking' ? '#3b82f6' : '#6b7280';

  return (
    <group position={position}>
      {/* Glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshBasicMaterial 
          color={config.color} 
          transparent 
          opacity={0.1}
        />
      </mesh>
      
      {/* Main sphere */}
      <mesh 
        ref={meshRef} 
        onClick={onClick}
        onPointerOver={() => document.body.style.cursor = 'pointer'}
        onPointerOut={() => document.body.style.cursor = 'default'}
      >
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshStandardMaterial 
          color={config.color}
          emissive={config.emissive}
          emissiveIntensity={isActive ? 0.5 : 0.2}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
      
      {/* Status ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <ringGeometry args={[0.5, 0.55, 32]} />
        <meshBasicMaterial color={statusColor} transparent opacity={0.8} />
      </mesh>
      
      {/* Agent name label */}
      <Html position={[0, -0.9, 0]} center>
        <div className="text-center whitespace-nowrap pointer-events-none">
          <span className="text-2xl">{config.emoji}</span>
          <p className="text-xs text-white/80 font-medium mt-1 bg-black/50 px-2 py-0.5 rounded">
            {agent.name}
          </p>
          {agent.status !== 'idle' && (
            <p className={`text-[10px] mt-0.5 px-1.5 py-0.5 rounded ${
              agent.status === 'thinking' ? 'bg-yellow-500/30 text-yellow-300' :
              agent.status === 'complete' ? 'bg-green-500/30 text-green-300' :
              'bg-blue-500/30 text-blue-300'
            }`}>
              {agent.status === 'thinking' ? '🤔 Düşünüyor...' :
               agent.status === 'complete' ? '✓ Tamamlandı' :
               '💬 Konuşuyor'}
            </p>
          )}
        </div>
      </Html>
    </group>
  );
}


// Center hub with phase indicator
function CenterHub({ activePhase }: { activePhase: SwarmPhase | null }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += 0.01;
    }
  });

  const phaseColor = activePhase?.includes('POLLINATION') ? '#f472b6' :
                     activePhase?.includes('BUZZ') ? '#fbbf24' :
                     activePhase?.includes('GROUNDING') ? '#22c55e' :
                     activePhase?.includes('ROYAL') ? '#a855f7' : '#6b7280';

  const phaseEmoji = activePhase?.includes('POLLINATION') ? '🌸' :
                     activePhase?.includes('BUZZ') ? '🐝' :
                     activePhase?.includes('GROUNDING') ? '🌍' :
                     activePhase?.includes('ROYAL') ? '👑' : '🐝';

  const phaseText = activePhase?.includes('POLLINATION') ? 'Pollination' :
                    activePhase?.includes('BUZZ') ? 'Buzz' :
                    activePhase?.includes('GROUNDING') ? 'Grounding' :
                    activePhase?.includes('ROYAL') ? 'Royal Jelly' : 'Ready';

  return (
    <group>
      {/* Central sphere */}
      <mesh ref={meshRef}>
        <dodecahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial 
          color={phaseColor}
          emissive={phaseColor}
          emissiveIntensity={0.3}
          metalness={0.5}
          roughness={0.3}
          wireframe
        />
      </mesh>
      
      {/* Rotating ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.02, 16, 100]} />
        <meshBasicMaterial color={phaseColor} transparent opacity={0.6} />
      </mesh>
      
      {/* Phase label */}
      <Html position={[0, 0, 0]} center>
        <div className="text-center pointer-events-none">
          <span className="text-3xl">{phaseEmoji}</span>
          <p className="text-xs text-white/80 font-bold mt-1">{phaseText}</p>
        </div>
      </Html>
    </group>
  );
}

// Starfield background
function Starfield() {
  const starsRef = useRef<THREE.Points>(null);
  const starCount = 1000;
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    
    for (let i = 0; i < starCount; i++) {
      // Distribute stars in a sphere around the scene
      const radius = 20 + Math.random() * 30;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      
      // Random star colors (white, blue-white, yellow)
      const colorChoice = Math.random();
      if (colorChoice < 0.6) {
        colors[i * 3] = 1; colors[i * 3 + 1] = 1; colors[i * 3 + 2] = 1; // White
      } else if (colorChoice < 0.8) {
        colors[i * 3] = 0.8; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 1; // Blue-white
      } else {
        colors[i * 3] = 1; colors[i * 3 + 1] = 0.95; colors[i * 3 + 2] = 0.8; // Yellow
      }
      
      sizes[i] = Math.random() * 0.1 + 0.02;
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, []);

  useFrame((state) => {
    if (starsRef.current) {
      starsRef.current.rotation.y = state.clock.elapsedTime * 0.005;
      starsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.1;
    }
  });

  return (
    <points ref={starsRef} geometry={geometry}>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
      />
    </points>
  );
}

// Ambient particles (honey colored)
function AmbientParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 100;
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial
        size={0.04}
        color="#f59e0b"
        transparent
        opacity={0.5}
        sizeAttenuation
      />
    </points>
  );
}

// Main 3D Scene
function Scene({ 
  agents, 
  activePhase, 
  activeAgentId, 
  communications,
  onAgentClick 
}: Council3DVisualizationProps) {
  const positions = useMemo(() => 
    agents.map((_, i) => getAgentPosition3D(i, agents.length)),
    [agents.length]
  );

  // Generate all connection pairs
  const connections = useMemo(() => {
    const pairs: Array<{ from: number; to: number; fromId: string; toId: string }> = [];
    for (let i = 0; i < agents.length; i++) {
      for (let j = i + 1; j < agents.length; j++) {
        pairs.push({ 
          from: i, 
          to: j, 
          fromId: agents[i].id, 
          toId: agents[j].id 
        });
      }
    }
    return pairs;
  }, [agents]);

  return (
    <>
      {/* Starfield background */}
      <Starfield />
      
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#f59e0b" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8b5cf6" />
      <spotLight position={[0, 10, 0]} intensity={0.8} angle={0.5} penumbra={1} />
      
      {/* Ambient particles */}
      <AmbientParticles />
      
      {/* Center hub */}
      <CenterHub activePhase={activePhase} />
      
      {/* Connection lines */}
      {connections.map(({ from, to, fromId, toId }) => {
        const isActive = communications.some(
          c => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
        );
        const activeComm = communications.find(
          c => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
        );
        const color = activeComm?.type === 'critique' ? '#ef4444' :
                      activeComm?.type === 'support' ? '#22c55e' : '#f59e0b';
        
        return (
          <group key={`${fromId}-${toId}`}>
            <ConnectionLine 
              start={positions[from]} 
              end={positions[to]}
              active={isActive}
              color={color}
            />
            {isActive && (
              <ParticleBeam 
                start={positions[from]} 
                end={positions[to]}
                color={color}
                active={isActive}
              />
            )}
          </group>
        );
      })}
      
      {/* Agent nodes */}
      {agents.map((agent, index) => (
        <AgentNode
          key={agent.id}
          agent={agent}
          position={positions[index]}
          isActive={agent.id === activeAgentId}
          onClick={() => onAgentClick?.(agent.id)}
        />
      ))}
      
      {/* Camera controls */}
      <OrbitControls 
        enablePan={false}
        minDistance={5}
        maxDistance={12}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
}

// Main component export
export function Council3DVisualization(props: Council3DVisualizationProps) {
  return (
    <div className="w-full h-[500px] rounded-xl overflow-hidden bg-gradient-to-b from-gray-900 to-black">
      <Canvas
        camera={{ position: [0, 5, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene {...props} />
      </Canvas>
    </div>
  );
}

export default Council3DVisualization;
