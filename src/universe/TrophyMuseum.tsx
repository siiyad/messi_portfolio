import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TROPHY_EXHIBITS } from './exhibitionData';
import type { TrophyCategory, TrophyExhibit } from './types';
import { createMuseumFloorTexture } from './textures';

interface TrophyMuseumProps {
  selectedId: string | null;
  categoryFilter: TrophyCategory | 'all';
  reducedMotion: boolean;
  accentColor: string;
  onSelect: (trophy: TrophyExhibit, pos: [number, number, number]) => void;
}

/**
 * 9 stylized procedural metallic sculptures representing verified honours.
 * Explicitly disclosed as conceptual procedural representations — NOT official
 * licensed FIFA/UEFA/CONMEBOL/MLS CAD scans.
 */
function TrophySculpture({ exhibit }: { exhibit: TrophyExhibit }) {
  const matProps = {
    color: exhibit.metalColor,
    metalness: exhibit.metalness,
    roughness: exhibit.roughness,
  };

  if (exhibit.kind === 'world-cup') {
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.46, 0),
      new THREE.Vector2(0.43, 0.14),
      new THREE.Vector2(0.32, 0.24),
      new THREE.Vector2(0.24, 0.65),
      new THREE.Vector2(0.34, 1.15),
      new THREE.Vector2(0.42, 1.55),
      new THREE.Vector2(0.28, 1.72),
      new THREE.Vector2(0.01, 1.72),
    ];
    return (
      <group>
        <mesh castShadow>
          <latheGeometry args={[profile, 28]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        {[0.12, 0.25].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[y < 0.2 ? 0.43 : 0.34, 0.032, 8, 32]} />
            <meshStandardMaterial color={exhibit.metalAccent} roughness={0.35} metalness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 1.92, 0]} castShadow>
          <icosahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial {...matProps} roughness={0.18} />
        </mesh>
      </group>
    );
  }

  if (exhibit.kind === 'copa-america') {
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.46, 0),
      new THREE.Vector2(0.42, 0.35),
      new THREE.Vector2(0.22, 0.55),
      new THREE.Vector2(0.16, 1.05),
      new THREE.Vector2(0.42, 1.38),
      new THREE.Vector2(0.58, 1.95),
      new THREE.Vector2(0.5, 1.98),
      new THREE.Vector2(0.16, 1.32),
    ];
    return (
      <group>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.48, 0.4, 24]} />
          <meshStandardMaterial color={exhibit.metalAccent} roughness={0.42} metalness={0.28} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <latheGeometry args={[profile, 28]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
      </group>
    );
  }

  if (exhibit.kind === 'finalissima') {
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.36, 0),
      new THREE.Vector2(0.28, 0.25),
      new THREE.Vector2(0.15, 0.72),
      new THREE.Vector2(0.38, 1.25),
      new THREE.Vector2(0.46, 1.82),
      new THREE.Vector2(0.38, 1.85),
      new THREE.Vector2(0.16, 1.22),
    ];
    return (
      <group>
        <mesh castShadow>
          <latheGeometry args={[profile, 28]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.28, 0.036, 10, 28]} />
          <meshStandardMaterial color={exhibit.metalAccent} metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.98, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial {...matProps} roughness={0.14} />
        </mesh>
      </group>
    );
  }

  if (exhibit.kind === 'olympic-gold') {
    return (
      <group>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.52, 0.32, 24]} />
          <meshStandardMaterial color="#181d28" metalness={0.6} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.56, 0.12, 36]} />
          <meshStandardMaterial {...matProps} roughness={0.16} />
        </mesh>
        <mesh position={[0, 1.25, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.58, 0.045, 10, 36]} />
          <meshStandardMaterial color={exhibit.metalAccent} metalness={0.45} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[0.16, 0.72, 0.1]} />
          <meshStandardMaterial color={exhibit.metalAccent} roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (exhibit.kind === 'champions-league') {
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.36, 0.22),
      new THREE.Vector2(0.18, 0.48),
      new THREE.Vector2(0.48, 1.05),
      new THREE.Vector2(0.52, 1.72),
      new THREE.Vector2(0.46, 2.02),
      new THREE.Vector2(0.39, 2.02),
      new THREE.Vector2(0.42, 1.4),
    ];
    return (
      <group>
        <mesh castShadow>
          <latheGeometry args={[profile, 32]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.56, 1.5, 0]} rotation={[0, 0, side * 0.14]} castShadow>
            <torusGeometry args={[0.36, 0.055, 10, 28, Math.PI * 1.15]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        ))}
      </group>
    );
  }

  if (exhibit.kind === 'la-liga') {
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.34, 0.24),
      new THREE.Vector2(0.16, 0.72),
      new THREE.Vector2(0.46, 1.32),
      new THREE.Vector2(0.5, 1.88),
      new THREE.Vector2(0.44, 1.92),
      new THREE.Vector2(0.18, 1.3),
    ];
    return (
      <group>
        <mesh castShadow>
          <latheGeometry args={[profile, 28]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.04, 8, 24]} />
          <meshStandardMaterial color={exhibit.metalAccent} metalness={0.5} roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (exhibit.kind === 'mls-cup') {
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.4, 0),
      new THREE.Vector2(0.34, 0.34),
      new THREE.Vector2(0.24, 0.78),
      new THREE.Vector2(0.44, 1.36),
      new THREE.Vector2(0.52, 1.82),
      new THREE.Vector2(0.45, 1.84),
    ];
    return (
      <group>
        <mesh castShadow>
          <latheGeometry args={[profile, 28]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.48, 1.48, 0]} rotation={[0, 0, side * -0.25]} castShadow>
            <boxGeometry args={[0.14, 0.78, 0.22]} />
            <meshStandardMaterial color={exhibit.metalAccent} metalness={0.55} roughness={0.28} />
          </mesh>
        ))}
      </group>
    );
  }

  if (exhibit.kind === 'ballon-dor') {
    return (
      <group>
        <mesh position={[0, 0.42, 0]} castShadow rotation={[0.18, 0.6, 0.1]}>
          <dodecahedronGeometry args={[0.56, 0]} />
          <meshStandardMaterial color={exhibit.metalAccent} metalness={0.78} roughness={0.42} />
        </mesh>
        <mesh position={[0, 1.24, 0]} castShadow>
          <icosahedronGeometry args={[0.54, 2]} />
          <meshStandardMaterial {...matProps} roughness={0.19} />
        </mesh>
      </group>
    );
  }

  // European Golden Shoe
  return (
    <group>
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[1.05, 0.44, 0.68]} />
        <meshStandardMaterial color={exhibit.metalAccent} roughness={0.35} metalness={0.45} />
      </mesh>
      <group position={[-0.08, 0.56, 0]} rotation={[0, 0.15, 0]}>
        <mesh position={[0.06, 0, 0]} castShadow>
          <boxGeometry args={[0.96, 0.12, 0.34]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        <mesh position={[0.18, 0.18, 0]} rotation={[0, 0, -0.35]} castShadow>
          <capsuleGeometry args={[0.16, 0.52, 8, 16]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
        <mesh position={[-0.32, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.42, 14]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
      </group>
    </group>
  );
}

function TrophyPedestal({
  exhibit,
  position,
  selected,
  dimmed,
  reducedMotion,
  onSelect,
}: {
  exhibit: TrophyExhibit;
  position: [number, number, number];
  selected: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const spinRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_state, delta) => {
    if (!spinRef.current || reducedMotion) return;
    spinRef.current.rotation.y += Math.min(delta, 0.05) * (selected ? 0.85 : hovered ? 0.58 : 0.22);
  });

  return (
    <group
      position={position}
      scale={dimmed ? 0.86 : 1}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.76, 0.9, 1.6, 28]} />
        <meshStandardMaterial color={dimmed ? '#0c0f15' : '#12161f'} roughness={0.32} metalness={0.42} />
      </mesh>
      <mesh position={[0, 1.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.76, 0.032, 8, 36]} />
        <meshStandardMaterial
          color={exhibit.metalColor}
          emissive={selected || hovered ? exhibit.metalColor : '#000000'}
          emissiveIntensity={selected ? 2.0 : hovered ? 1.2 : 0}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>
      <group ref={spinRef} position={[0, 1.66, 0]} scale={selected ? 1.16 : hovered ? 1.08 : 1.0}>
        <TrophySculpture exhibit={exhibit} />
      </group>
    </group>
  );
}

export function TrophyMuseum({
  selectedId,
  categoryFilter,
  reducedMotion,
  accentColor,
  onSelect,
}: TrophyMuseumProps) {
  const floorTex = useMemo(() => createMuseumFloorTexture('#0d1017'), []);
  useEffect(() => () => floorTex.dispose(), [floorTex]);

  return (
    <group name="trophy-museum">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1]} receiveShadow>
        <circleGeometry args={[16.5, 56]} />
        <meshStandardMaterial map={floorTex} roughness={0.22} metalness={0.32} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -0.5]}>
        <ringGeometry args={[7.4, 7.56, 64]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} toneMapped={false} />
      </mesh>

      {TROPHY_EXHIBITS.map((exhibit) => {
        const x = Math.sin(exhibit.angle) * (exhibit.radius + 1.6);
        const z = -Math.cos(exhibit.angle) * exhibit.radius + 1.8;
        const pos: [number, number, number] = [x, 0, z];
        const dimmed = categoryFilter !== 'all' && exhibit.category !== categoryFilter;
        return (
          <TrophyPedestal
            key={exhibit.id}
            exhibit={exhibit}
            position={pos}
            selected={selectedId === exhibit.id}
            dimmed={dimmed}
            reducedMotion={reducedMotion}
            onSelect={() => onSelect(exhibit, pos)}
          />
        );
      })}
    </group>
  );
}
