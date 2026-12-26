import { useEffect, useMemo, useState } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getImages, type ChapterId, type ImageAsset } from '../data/media/images';
import { SPATIAL_GALLERY_IDS } from './exhibitionData';
import { createMuseumFloorTexture } from './textures';

interface SpatialGalleryProps {
  chapter: ChapterId;
  accentColor: string;
  selectedImageId: string | null;
  onSelectImage: (image: ImageAsset, index: number, pos: [number, number, number]) => void;
}

function GalleryFrame({
  image,
  position,
  rotationY,
  selected,
  accentColor,
  onSelect,
}: {
  image: ImageAsset;
  position: [number, number, number];
  rotationY: number;
  selected: boolean;
  accentColor: string;
  onSelect: () => void;
}) {
  const texture = useTexture(image.src);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }, [texture]);

  // Preserve exact intrinsic aspect ratio — zero stretched or squashed photographs!
  const aspect = image.width / Math.max(1, image.height);
  const isPortrait = aspect < 1;
  const height = isPortrait ? 3.9 : 2.85;
  const width = Math.min(4.4, Math.max(1.9, height * aspect));

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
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
      {/* Anodized frame bezel */}
      <mesh castShadow>
        <boxGeometry args={[width + 0.24, height + 0.24, 0.14]} />
        <meshStandardMaterial
          color={selected || hovered ? '#272e3b' : '#141820'}
          metalness={0.78}
          roughness={0.28}
        />
      </mesh>
      {/* Subtle rim glow when hovered or selected */}
      {(selected || hovered) && (
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[width + 0.34, height + 0.34, 0.04]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      )}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.26}
          roughness={0.52}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

export function SpatialGallery({
  chapter,
  accentColor,
  selectedImageId,
  onSelectImage,
}: SpatialGalleryProps) {
  const images = useMemo(() => getImages(SPATIAL_GALLERY_IDS[chapter]), [chapter]);
  const floorTex = useMemo(() => createMuseumFloorTexture('#101319'), []);
  useEffect(() => () => floorTex.dispose(), [floorTex]);

  const count = images.length;
  const arcSpread = count <= 4 ? 1.55 : 2.15;
  const radius = 9.2;

  return (
    <group name={`spatial-gallery-${chapter}`}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -2]} receiveShadow>
        <circleGeometry args={[14, 56]} />
        <meshStandardMaterial map={floorTex} roughness={0.26} metalness={0.26} />
      </mesh>

      {/* Curved architectural backdrop wall */}
      <mesh position={[0, 2.8, 1.5]} rotation={[0, Math.PI, 0]}>
        <cylinderGeometry
          args={[radius + 0.85, radius + 0.85, 5.8, 40, 1, true, -arcSpread / 2 - 0.18, arcSpread + 0.36]}
        />
        <meshStandardMaterial
          color="#131720"
          side={THREE.DoubleSide}
          roughness={0.8}
          metalness={0.18}
        />
      </mesh>

      {images.map((image, idx) => {
        const t = count === 1 ? 0.5 : idx / (count - 1);
        const angle = (t - 0.5) * arcSpread;
        const x = Math.sin(angle) * radius;
        const z = 1.5 - Math.cos(angle) * radius;
        const pos: [number, number, number] = [x, 2.65, z];
        return (
          <GalleryFrame
            key={image.id}
            image={image}
            position={pos}
            rotationY={-angle}
            selected={selectedImageId === image.id}
            accentColor={accentColor}
            onSelect={() => onSelectImage(image, idx, pos)}
          />
        );
      })}
    </group>
  );
}
