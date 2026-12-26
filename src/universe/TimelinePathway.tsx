import { useEffect, useMemo, useState } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getImage } from '../data/media/images';
import { TIMELINE_STOPS } from './exhibitionData';
import type { TimelineStop } from './types';
import { WORLD_CONFIGS } from './worldConfig';
import { createMuseumFloorTexture, createYearBadgeTexture } from './textures';

interface TimelinePathwayProps {
  activeIndex: number;
  accentColor: string;
  onSelectStop: (index: number, stop: TimelineStop, pos: [number, number, number]) => void;
}

function TimelineArch({
  stop,
  position,
  isActive,
  onSelect,
}: {
  stop: TimelineStop;
  position: [number, number, number];
  isActive: boolean;
  onSelect: () => void;
}) {
  const image = getImage(stop.imageId);
  const photoTex = useTexture(image?.src ?? '');
  const accent = WORLD_CONFIGS[stop.chapter].palette.primary;
  const yearTex = useMemo(() => createYearBadgeTexture(stop.year, accent), [stop.year, accent]);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    photoTex.colorSpace = THREE.SRGBColorSpace;
    photoTex.anisotropy = 4;
    photoTex.needsUpdate = true;
  }, [photoTex]);

  useEffect(() => () => yearTex.dispose(), [yearTex]);

  const aspect = image ? image.width / image.height : 1.3;
  const frameH = 2.6;
  const frameW = Math.min(3.5, Math.max(1.8, frameH * aspect));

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
      {/* Side support columns */}
      <mesh position={[-(frameW / 2 + 0.3), 2.1, 0]}>
        <boxGeometry args={[0.14, 4.2, 0.18]} />
        <meshStandardMaterial color="#1d222d" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[frameW / 2 + 0.3, 2.1, 0]}>
        <boxGeometry args={[0.14, 4.2, 0.18]} />
        <meshStandardMaterial color="#1d222d" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Overhead accent beam */}
      <mesh position={[0, 4.25, 0]}>
        <boxGeometry args={[frameW + 0.8, 0.12, 0.22]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={isActive || hovered ? 2.1 : 0.7}
          toneMapped={false}
        />
      </mesh>

      {/* Year plaque */}
      <mesh position={[0, 3.68, 0.1]}>
        <planeGeometry args={[1.65, 0.52]} />
        <meshBasicMaterial map={yearTex} />
      </mesh>

      {/* Unique verified photograph */}
      <mesh position={[0, 1.95, 0]}>
        <boxGeometry args={[frameW + 0.12, frameH + 0.12, 0.08]} />
        <meshStandardMaterial color="#141821" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.95, 0.05]}>
        <planeGeometry args={[frameW, frameH]} />
        <meshStandardMaterial
          map={photoTex}
          emissiveMap={photoTex}
          emissive="#ffffff"
          emissiveIntensity={isActive ? 0.38 : 0.2}
          roughness={0.54}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

export function TimelinePathway({
  activeIndex,
  accentColor,
  onSelectStop,
}: TimelinePathwayProps) {
  const floorTex = useMemo(() => createMuseumFloorTexture('#10131a'), []);
  useEffect(() => () => floorTex.dispose(), [floorTex]);

  const spacing = 8.4;
  const totalLen = TIMELINE_STOPS.length * spacing + 12;

  return (
    <group name="timeline-pathway">
      {/* Illuminated career runway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -totalLen / 2 + 8]} receiveShadow>
        <planeGeometry args={[12, totalLen]} />
        <meshStandardMaterial map={floorTex} roughness={0.3} metalness={0.28} />
      </mesh>
      {/* Glowing side guide rails */}
      {[-4.2, 4.2].map((x) => (
        <mesh key={x} position={[x, 0.06, -totalLen / 2 + 8]}>
          <boxGeometry args={[0.08, 0.04, totalLen - 2]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
      ))}

      {TIMELINE_STOPS.map((stop, idx) => {
        const x = idx % 2 === 0 ? -1.8 : 1.8;
        const z = 4 - idx * spacing;
        const pos: [number, number, number] = [x, 0, z];
        return (
          <TimelineArch
            key={stop.id}
            stop={stop}
            position={pos}
            isActive={idx === activeIndex}
            onSelect={() => onSelectStop(idx, stop, pos)}
          />
        );
      })}
    </group>
  );
}
