import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useEssio } from '../store';

function Gem({ active }: { active: boolean }) {
  const mesh = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * (active ? 2.4 : 0.8);
    mesh.current.rotation.x += delta * 0.3;
    mesh.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.08;
  });
  return (
    <mesh ref={mesh}>
      <octahedronGeometry args={[0.85, 0]} />
      <meshStandardMaterial
        color="#8a5614"
        emissive={active ? '#ffa12e' : '#6e3f0c'}
        emissiveIntensity={active ? 1.3 : 0.65}
        metalness={0.45}
        roughness={0.25}
        flatShading
      />
    </mesh>
  );
}

export function EssioTrigger({ postId }: { postId: string }) {
  const togglePanel = useEssio((s) => s.togglePanel);
  const active = useEssio((s) => s.activePostId === postId && s.view !== 'closed');

  return (
    <button
      className={`essio-trigger ${active ? 'active' : ''}`}
      title="Essio"
      aria-label="Open Essio for this post"
      onClick={() => togglePanel(postId)}
    >
      <Canvas
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 3], fov: 40 }}
        style={{ pointerEvents: 'none' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[2, 2, 3]} intensity={12} color="#ffd9a0" />
        <Gem active={active} />
      </Canvas>
    </button>
  );
}
