import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getImage } from '../data/media/images';
import { JERSEY_EXHIBITS } from './exhibitionData';
import type { JerseyExhibit } from './types';
import { createMuseumFloorTexture } from './textures';

interface JerseyExhibitionProps {
  selectedId: string | null;
  flipped: boolean;
  reducedMotion: boolean;
  onSelect: (exhibit: JerseyExhibit, pos: [number, number, number]) => void;
}

function applyCoverFit(
  tex: THREE.Texture,
  imgW: number,
  imgH: number,
  frameW: number,
  frameH: number,
  focusY = 0.82
) {
  const imgAspect = imgW / Math.max(1, imgH);
  const frameAspect = frameW / Math.max(1, frameH);
  if (imgAspect > frameAspect) {
    const scaleX = frameAspect / imgAspect;
    tex.repeat.set(scaleX, 1);
    tex.offset.set((1 - scaleX) / 2, 0);
  } else {
    const scaleY = imgAspect / frameAspect;
    const maxOffset = 1 - scaleY;
    tex.repeat.set(1, scaleY);
    tex.offset.set(0, Math.max(0, Math.min(maxOffset, focusY * maxOffset)));
  }
  tex.needsUpdate = true;
}

function JerseyVitrine({
  exhibit,
  position,
  selected,
  flipped,
  reducedMotion,
  onSelect,
}: {
  exhibit: JerseyExhibit;
  position: [number, number, number];
  selected: boolean;
  flipped: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const frontAsset = getImage(exhibit.primaryImageId);
  const backAsset = getImage(exhibit.secondaryImageId);
  const [rawFrontTex, rawBackTex] = useTexture([frontAsset?.src ?? '', backAsset?.src ?? '']);
  const frontTex = useMemo(() => rawFrontTex.clone(), [rawFrontTex]);
  const backTex = useMemo(() => rawBackTex.clone(), [rawBackTex]);
  const bladeRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const frameH = 4.6;
  const frameW = 2.95;

  useEffect(() => {
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = 4;
    if (frontAsset) {
      applyCoverFit(frontTex, frontAsset.width, frontAsset.height, frameW, frameH, 0.82);
    }
    backTex.colorSpace = THREE.SRGBColorSpace;
    backTex.anisotropy = 4;
    if (backAsset) {
      applyCoverFit(backTex, backAsset.width, backAsset.height, frameW, frameH, 0.72);
    }
    return () => {
      frontTex.dispose();
      backTex.dispose();
    };
  }, [frontTex, backTex, frontAsset, backAsset]);

  useFrame((state, delta) => {
    if (!bladeRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetRotY =
      (selected && flipped ? Math.PI : 0) +
      (reducedMotion || selected ? 0 : Math.sin(state.clock.elapsedTime * 0.42 + position[0]) * 0.09);
    bladeRef.current.rotation.y += (targetRotY - bladeRef.current.rotation.y) * Math.min(1, dt * 5.2);
  });

  return (
    <group
      position={position}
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
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.45, 0.5, 1.5]} />
        <meshStandardMaterial color="#11141b" roughness={0.34} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.51, 0.72]}>
        <boxGeometry args={[3.25, 0.055, 0.06]} />
        <meshStandardMaterial
          color={exhibit.colors[0]}
          emissive={exhibit.colors[0]}
          emissiveIntensity={selected || hovered ? 2.2 : 0.95}
          toneMapped={false}
        />
      </mesh>

      <group ref={bladeRef} position={[0, 0.52 + frameH / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[frameW + 0.16, frameH + 0.16, 0.16]} />
          <meshStandardMaterial color={selected ? '#262b38' : '#181c26'} metalness={0.78} roughness={0.28} />
        </mesh>

        {/* Crisp luminous photographic kit faces */}
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[frameW, frameH]} />
          <meshStandardMaterial
            map={frontTex}
            emissiveMap={frontTex}
            emissive="#ffffff"
            emissiveIntensity={0.24}
            roughness={0.5}
            metalness={0.04}
          />
        </mesh>
        <mesh position={[0, 0, -0.09]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[frameW, frameH]} />
          <meshStandardMaterial
            map={backTex}
            emissiveMap={backTex}
            emissive="#ffffff"
            emissiveIntensity={0.24}
            roughness={0.5}
            metalness={0.04}
          />
        </mesh>

        <mesh position={[-frameW / 2 - 0.085, 0, 0]}>
          <boxGeometry args={[0.035, frameH + 0.14, 0.18]} />
          <meshStandardMaterial color={exhibit.colors[2]} emissive={exhibit.colors[0]} emissiveIntensity={selected || hovered ? 1.1 : 0.3} />
        </mesh>
        <mesh position={[frameW / 2 + 0.085, 0, 0]}>
          <boxGeometry args={[0.035, frameH + 0.14, 0.18]} />
          <meshStandardMaterial color={exhibit.colors[2]} emissive={exhibit.colors[0]} emissiveIntensity={selected || hovered ? 1.1 : 0.3} />
        </mesh>
      </group>
    </group>
  );
}

export function JerseyExhibition({
  selectedId,
  flipped,
  reducedMotion,
  onSelect,
}: JerseyExhibitionProps) {
  const floorTex = useMemo(() => createMuseumFloorTexture('#101319'), []);
  useEffect(() => () => floorTex.dispose(), [floorTex]);

  const positions: Array<[number, number, number]> = [
    [-5.8, 0, -1.2],
    [-1.95, 0, -2.1],
    [1.95, 0, -2.1],
    [5.8, 0, -1.2],
  ];

  return (
    <group name="jersey-exhibition">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1]} receiveShadow>
        <circleGeometry args={[16, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.28} metalness={0.24} />
      </mesh>
      {JERSEY_EXHIBITS.map((exhibit, idx) => (
        <JerseyVitrine
          key={exhibit.id}
          exhibit={exhibit}
          position={positions[idx]}
          selected={selectedId === exhibit.id}
          flipped={flipped}
          reducedMotion={reducedMotion}
          onSelect={() => onSelect(exhibit, positions[idx])}
        />
      ))}
    </group>
  );
}
