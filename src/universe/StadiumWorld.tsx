import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getImage } from '../data/media/images';
import type { DeviceProfile, StationId, WorldConfig } from './types';
import {
  createLedBannerTexture,
  createNetTexture,
  createPitchTexture,
} from './textures';
import { createLightBeamMaterial } from './shaders';

interface StadiumWorldProps {
  config: WorldConfig;
  profile: DeviceProfile;
  station: StationId;
  reducedMotion: boolean;
  onHeroReady?: () => void;
}

function GoalAssembly({
  position,
  rotationY = 0,
  netTexture,
}: {
  position: [number, number, number];
  rotationY?: number;
  netTexture: THREE.CanvasTexture;
}) {
  const width = 7.32;
  const height = 2.44;
  const depth = 2.15;
  const postR = 0.095;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[-width / 2, height / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, height, 10]} />
        <meshStandardMaterial color="#f5f6f8" metalness={0.35} roughness={0.32} />
      </mesh>
      <mesh position={[width / 2, height / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, height, 10]} />
        <meshStandardMaterial color="#f5f6f8" metalness={0.35} roughness={0.32} />
      </mesh>
      <mesh position={[0, height, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[postR, postR, width + postR * 2, 10]} />
        <meshStandardMaterial color="#f5f6f8" metalness={0.35} roughness={0.32} />
      </mesh>

      <mesh position={[-width / 2, height / 2, -depth]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, height * 1.02, 6]} />
        <meshStandardMaterial color="#cfd6de" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[width / 2, height / 2, -depth]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, height * 1.02, 6]} />
        <meshStandardMaterial color="#cfd6de" metalness={0.5} roughness={0.45} />
      </mesh>

      <mesh position={[0, height / 2, -depth]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={netTexture} transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, height, -depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial map={netTexture} transparent opacity={0.62} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[-width / 2, height / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height]} />
        <meshBasicMaterial map={netTexture} transparent opacity={0.68} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[width / 2, height / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height]} />
        <meshBasicMaterial map={netTexture} transparent opacity={0.68} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Corner flags and pitchside technical dugouts adding authentic stadium scale.
 */
function PitchFurniture({ accent, primary }: { accent: string; primary: string }) {
  const corners: Array<[number, number]> = [
    [-22.2, -32.2],
    [22.2, -32.2],
    [-22.2, 32.2],
    [22.2, 32.2],
  ];

  return (
    <group>
      {corners.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0, cz]}>
          <mesh position={[0, 0.78, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 1.56, 6]} />
            <meshStandardMaterial color="#f5f5f0" roughness={0.35} />
          </mesh>
          <mesh position={[cx < 0 ? 0.24 : -0.24, 1.38, 0]}>
            <boxGeometry args={[0.48, 0.3, 0.025]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.65} />
          </mesh>
        </group>
      ))}
      {/* Subtle pitchside team dugouts along the far touchline */}
      {[-11, 11].map((z) => (
        <group key={z} position={[-25.4, 0, z]}>
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[1.8, 1.9, 6.4]} />
            <meshStandardMaterial color="#121722" metalness={0.5} roughness={0.38} transparent opacity={0.88} />
          </mesh>
          <mesh position={[0.92, 1.88, 0]}>
            <boxGeometry args={[0.08, 0.08, 6.4]} />
            <meshStandardMaterial color={primary} emissive={primary} emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Architectural photographic monolith displaying authentic Messi photography.
 * Positioned thoughtfully to balance against the left-aligned editorial headline
 * and illuminated via calibrated emissiveMap so portraits stay crisp inside night bowls.
 */
function HeroPortraitMonolith({
  imageUrl,
  aspect,
  accent,
  primary,
  positionX,
  onReady,
}: {
  imageUrl: string;
  aspect: number;
  accent: string;
  primary: string;
  positionX: number;
  onReady?: () => void;
}) {
  const texture = useTexture(imageUrl);
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    onReady?.();
  }, [texture, onReady]);

  const height = 7.6;
  const width = height * Math.min(0.88, Math.max(0.56, aspect));

  return (
    <group position={[positionX, 0, -4.4]} rotation={[0, positionX > 0 ? -0.14 : 0.14, 0]}>
      {/* Grounded contact halo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[width * 0.56, width * 0.72, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.42} />
      </mesh>

      {/* Dark obsidian stepped plinth */}
      <mesh position={[0, 0.36, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 1.9, 0.72, 2.3]} />
        <meshStandardMaterial color="#0e121a" roughness={0.34} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.74, 1.1]}>
        <boxGeometry args={[width + 1.75, 0.06, 0.06]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.9} toneMapped={false} />
      </mesh>

      {/* Brushed titanium architectural frame + vertical accent blades */}
      <mesh position={[0, 0.74 + height / 2, -0.11]} castShadow>
        <boxGeometry args={[width + 0.42, height + 0.42, 0.2]} />
        <meshStandardMaterial color="#181e29" metalness={0.82} roughness={0.24} />
      </mesh>
      {[-width / 2 - 0.19, width / 2 + 0.19].map((x) => (
        <mesh key={x} position={[x, 0.74 + height / 2, 0.01]}>
          <boxGeometry args={[0.07, height + 0.26, 0.07]} />
          <meshStandardMaterial color={primary} emissive={primary} emissiveIntensity={1.55} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0.74 + height + 0.14, 0.01]}>
        <boxGeometry args={[width + 0.44, 0.07, 0.08]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} toneMapped={false} />
      </mesh>

      {/* Crisp luminous photograph plane (never muddy inside dark stadiums!) */}
      <mesh position={[0, 0.74 + height / 2, 0.02]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.34}
          roughness={0.55}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

/**
 * Solid continuous stepped stadium bowl terracing underneath the colored instanced seats.
 * Guarantees lush, monumental stadium geometry even on mobile/software tiers!
 */
function SteppedBowlTerraces({
  architectureStyle,
  seatA,
  seatB,
  seatC,
  concrete,
}: {
  architectureStyle: WorldConfig['architectureStyle'];
  seatA: string;
  seatB: string;
  seatC: string;
  concrete: string;
}) {
  const tiers = architectureStyle === 'grand-cantilever' ? 12 : 9;
  const isModular = architectureStyle === 'modular-vice';

  return (
    <group name="continuous-bowl-terraces">
      {Array.from({ length: tiers }, (_, t) => {
        const y = 1.65 + t * (architectureStyle === 'grand-cantilever' ? 1.82 : 1.56);
        const rBottom = 31.2 + t * 1.9;
        const rTop = rBottom + 1.85;
        const bandColor = t % 3 === 0 ? seatA : t % 3 === 1 ? seatB : seatC;
        return (
          <mesh key={t} position={[0, y, 0]} scale={[isModular ? 0.92 : 0.88, 1, 1.12]}>
            <cylinderGeometry args={[rTop, rBottom, 1.48, isModular ? 8 : 48, 1, true]} />
            <meshStandardMaterial
              color={t === 0 ? concrete : bandColor}
              side={THREE.BackSide}
              roughness={0.82}
              metalness={0.14}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function StadiumWorld({ config, profile, station, reducedMotion, onHeroReady }: StadiumWorldProps) {
  const { palette, architectureStyle } = config;
  const heroAsset = getImage(config.heroImageId);
  const seatsRef = useRef<THREE.InstancedMesh>(null);
  const ledMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const pitchTexture = useMemo(() => createPitchTexture(palette), [palette]);
  const ledTexture = useMemo(
    () => createLedBannerTexture(config.ledBannerText, palette.ledA, palette.ledB),
    [config.ledBannerText, palette.ledA, palette.ledB]
  );
  const netTexture = useMemo(() => createNetTexture(), []);
  const beamMat = useMemo(
    () => createLightBeamMaterial(palette.floodlight, config.wetPitch ? 0.13 : 0.085),
    [palette.floodlight, config.wetPitch]
  );

  useEffect(() => {
    return () => {
      pitchTexture.dispose();
      ledTexture.dispose();
      netTexture.dispose();
      beamMat.dispose();
    };
  }, [pitchTexture, ledTexture, netTexture, beamMat]);

  // Dense instanced seat accents layered directly onto the continuous bowl terraces
  const seatCount = Math.max(0, profile.seatCount);
  useEffect(() => {
    const mesh = seatsRef.current;
    if (!mesh || seatCount === 0) return;

    const dummy = new THREE.Object3D();
    const colorA = new THREE.Color(palette.seatA);
    const colorB = new THREE.Color(palette.seatB);
    const colorC = new THREE.Color(palette.seatC);

    const tiers = architectureStyle === 'grand-cantilever' ? 12 : 9;
    const perTier = Math.max(1, Math.floor(seatCount / tiers));

    let idx = 0;
    for (let t = 0; t < tiers && idx < seatCount; t += 1) {
      const radiusX = (architectureStyle === 'modular-vice' ? 29.5 : 28.4) + t * 1.72;
      const radiusZ = (architectureStyle === 'modular-vice' ? 37.5 : 36.2) + t * 2.1;
      const y = 1.9 + t * (architectureStyle === 'grand-cantilever' ? 1.82 : 1.56);

      for (let i = 0; i < perTier && idx < seatCount; i += 1) {
        const theta = (i / perTier) * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        if (t < 3 && Math.abs(cosT) < 0.14 && sinT > 0.88) {
          dummy.position.set(0, -100, 0);
          dummy.scale.set(0.001, 0.001, 0.001);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);
          idx += 1;
          continue;
        }

        let x = cosT * radiusX;
        let z = sinT * radiusZ;
        if (architectureStyle === 'modular-vice') {
          x = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.6) * radiusX;
          z = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.6) * radiusZ;
        }

        const scallop = architectureStyle === 'scalloped-rib' ? Math.sin(theta * 12) * 0.42 : 0;
        dummy.position.set(x, y + scallop * 0.16, z);
        dummy.lookAt(0, y - 3.5, 0);
        dummy.scale.set(1.35, 0.88, 1.4);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        const band = (t + Math.floor(i / 5)) % 3;
        mesh.setColorAt(idx, band === 0 ? colorA : band === 1 ? colorB : colorC);
        idx += 1;
      }
    }

    while (idx < seatCount) {
      dummy.position.set(0, -100, 0);
      dummy.scale.set(0.001, 0.001, 0.001);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, colorA);
      idx += 1;
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [seatCount, architectureStyle, palette.seatA, palette.seatB, palette.seatC]);

  useFrame((_state, delta) => {
    if (reducedMotion || !ledMatRef.current?.map) return;
    ledMatRef.current.map.offset.x -= Math.min(delta, 0.05) * 0.028;
  });

  const towers: Array<[number, number, number]> =
    architectureStyle === 'modular-vice'
      ? [
          [-32, 0, -40],
          [32, 0, -40],
          [-32, 0, 40],
          [32, 0, 40],
        ]
      : [
          [-36, 0, -44],
          [36, 0, -44],
          [-36, 0, 44],
          [36, 0, 44],
        ];

  const ribs = useMemo(() => {
    const count =
      architectureStyle === 'scalloped-rib'
        ? 28
        : architectureStyle === 'grand-cantilever'
          ? 24
          : 20;
    return Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2);
  }, [architectureStyle]);

  const stadiumDimmed = station !== 'stadium' && station !== 'ball';
  const showStadiumBowl = station === 'stadium' || station === 'ball' || station === 'cinema';
  const showGoalsAndMonolith = station === 'stadium';
  // Keep hero monolith cleanly positioned on the RIGHT side for balanced framing vs left editorial headlines
  const monolithX = config.id === 'barcelona' || config.id === 'inter-miami' ? 2.4 : 2.0;

  return (
    <group name={`stadium-${config.id}`}>
      {/* Surrounding infinity slab (dark obsidian inside dedicated museum wings) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <circleGeometry args={[148, 48]} />
        <meshStandardMaterial color={showStadiumBowl ? '#141922' : '#060910'} roughness={0.9} metalness={0.12} />
      </mesh>

      {/* Football pitch */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        visible={showStadiumBowl}
      >
        <planeGeometry args={[52, 74]} />
        <meshStandardMaterial
          map={pitchTexture}
          roughness={config.pitchRoughness}
          metalness={config.wetPitch ? 0.24 : 0.03}
        />
      </mesh>

      <group name="stadium-architecture" visible={showStadiumBowl}>
      {/* Outer perimeter track border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <ringGeometry args={[30, 58, 48]} />
        <meshStandardMaterial color={palette.concrete} roughness={0.86} metalness={0.08} />
      </mesh>

      {/* Goals, corner flags, dugouts */}
      {showGoalsAndMonolith && (
        <>
          <GoalAssembly position={[0, 0, -33.2]} netTexture={netTexture} />
          <GoalAssembly position={[0, 0, 33.2]} rotationY={Math.PI} netTexture={netTexture} />
          <PitchFurniture accent={palette.accent} primary={palette.primary} />
        </>
      )}

      {/* South Tunnel Mouth (Argentina opening entrance) */}
      <group position={[0, 0, 39.2]}>
        <mesh position={[-3.3, 2.3, 0]} castShadow>
          <boxGeometry args={[1.4, 4.6, 5.4]} />
          <meshStandardMaterial color="#10141d" roughness={0.68} />
        </mesh>
        <mesh position={[3.3, 2.3, 0]} castShadow>
          <boxGeometry args={[1.4, 4.6, 5.4]} />
          <meshStandardMaterial color="#10141d" roughness={0.68} />
        </mesh>
        <mesh position={[0, 4.75, 0]} castShadow>
          <boxGeometry args={[8.0, 0.95, 5.4]} />
          <meshStandardMaterial color={palette.concrete} roughness={0.58} />
        </mesh>
        <mesh position={[0, 4.28, -2.6]}>
          <boxGeometry args={[5.4, 0.16, 0.18]} />
          <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={1.85} toneMapped={false} />
        </mesh>
      </group>

      {/* Lower-tier LED perimeter ribbon */}
      <mesh position={[0, 1.05, 0]} rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[30.5, 30.5, 1.38, 56, 1, true]} />
        <meshBasicMaterial ref={ledMatRef} map={ledTexture} side={THREE.BackSide} toneMapped={false} />
      </mesh>

      {/* Mid & Upper glowing stadium LED fascia rings */}
      <mesh position={[0, architectureStyle === 'grand-cantilever' ? 11.2 : 9.6, 0]} scale={[0.88, 1, 1.12]}>
        <torusGeometry args={[39.2, 0.2, 8, 72]} />
        <meshStandardMaterial
          color={palette.ledB}
          emissive={palette.ledB}
          emissiveIntensity={stadiumDimmed ? 0.35 : 1.05}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, architectureStyle === 'grand-cantilever' ? 16.8 : 13.8, 0]} scale={[0.88, 1, 1.12]}>
        <torusGeometry args={[43.5, 0.26, 8, 72]} />
        <meshStandardMaterial
          color={palette.ledA}
          emissive={palette.ledA}
          emissiveIntensity={stadiumDimmed ? 0.45 : 1.25}
          toneMapped={false}
        />
      </mesh>

      {/* Continuous stepped bowl terraces + instanced colored seat accents */}
      <SteppedBowlTerraces
        architectureStyle={architectureStyle}
        seatA={palette.seatA}
        seatB={palette.seatB}
        seatC={palette.seatC}
        concrete={palette.concrete}
      />

      {seatCount > 0 && (
        <instancedMesh ref={seatsRef} args={[undefined, undefined, seatCount]} frustumCulled={false}>
          <boxGeometry args={[1.55, 0.85, 1.2]} />
          <meshStandardMaterial roughness={0.7} metalness={0.1} />
        </instancedMesh>
      )}

      {/* Outer concrete bowl backing shell */}
      <mesh position={[0, 11.2, 0]} scale={[0.92, 1, 1.14]}>
        <cylinderGeometry args={[architectureStyle === 'grand-cantilever' ? 56 : 52, 34, 24, 40, 1, true]} />
        <meshStandardMaterial color={palette.concrete} side={THREE.BackSide} roughness={0.88} metalness={0.12} />
      </mesh>

      {/* Distinct Club Architectural Superstructures */}
      {architectureStyle === 'oval-bowl' && (
        <>
          <mesh position={[0, 22.8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1.12, 1]}>
            <torusGeometry args={[44, 3.0, 12, 72]} />
            <meshStandardMaterial color={palette.steel} roughness={0.36} metalness={0.6} />
          </mesh>
          {/* Argentina golden Sun-of-May arch framing the north goal */}
          <mesh position={[0, 14.5, -47]}>
            <torusGeometry args={[16.2, 0.52, 12, 64, Math.PI]} />
            <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={1.1} metalness={0.78} roughness={0.25} />
          </mesh>
          {/* Sky blue roof trim ring */}
          <mesh position={[0, 21.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1.12, 1]}>
            <torusGeometry args={[41.2, 0.34, 10, 72]} />
            <meshStandardMaterial color={palette.primary} emissive={palette.primary} emissiveIntensity={1.05} toneMapped={false} />
          </mesh>
        </>
      )}

      {architectureStyle === 'grand-cantilever' && (
        <>
          <mesh position={[0, 26.2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1.12, 1]}>
            <torusGeometry args={[46, 4.0, 10, 64]} />
            <meshStandardMaterial color="#15233d" roughness={0.44} metalness={0.55} />
          </mesh>
          <mesh position={[0, 25.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1.12, 1]}>
            <torusGeometry args={[42.2, 0.42, 8, 64]} />
            <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={1.45} toneMapped={false} />
          </mesh>
          <mesh position={[0, 23.8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1.12, 1]}>
            <torusGeometry args={[43.4, 0.32, 8, 64]} />
            <meshStandardMaterial color={palette.primary} emissive={palette.primary} emissiveIntensity={1.35} toneMapped={false} />
          </mesh>
        </>
      )}

      {architectureStyle === 'scalloped-rib' && (
        <>
          <mesh position={[0, 22.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1.12, 1]}>
            <torusGeometry args={[42.5, 2.6, 12, 64]} />
            <meshStandardMaterial color="#121a2d" roughness={0.36} metalness={0.65} />
          </mesh>
          <mesh position={[0, 20.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 1.12, 1]}>
            <torusGeometry args={[39.6, 0.42, 10, 64]} />
            <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={1.75} toneMapped={false} />
          </mesh>
        </>
      )}

      {architectureStyle === 'modular-vice' && (
        <>
          {[-34, 34].map((x) => (
            <group key={x} position={[x, 20.5, 0]}>
              <mesh>
                <boxGeometry args={[12.5, 0.9, 78]} />
                <meshStandardMaterial color="#17131d" roughness={0.4} metalness={0.58} />
              </mesh>
              <mesh position={[x > 0 ? -6.1 : 6.1, -0.34, 0]}>
                <boxGeometry args={[0.38, 0.28, 77]} />
                <meshStandardMaterial color={palette.primary} emissive={palette.primary} emissiveIntensity={1.9} toneMapped={false} />
              </mesh>
            </group>
          ))}
          {towers.map(([tx, , tz], idx) => (
            <group key={idx} position={[tx * 0.9, 0, tz * 0.9]}>
              <mesh position={[0, 9.8, 0]} rotation={[0, 0, tx > 0 ? 0.14 : -0.14]}>
                <cylinderGeometry args={[0.38, 0.65, 19.6, 8]} />
                <meshStandardMaterial color="#231c26" metalness={0.65} roughness={0.35} />
              </mesh>
              <mesh position={[tx > 0 ? -1.5 : 1.5, 19.2, 0]} rotation={[0, 0, tx > 0 ? 0.55 : -0.55]}>
                <boxGeometry args={[4.8, 0.24, 0.68]} />
                <meshStandardMaterial color={palette.primary} emissive={palette.primary} emissiveIntensity={1.7} toneMapped={false} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* Exterior structural ribs */}
      {ribs.map((theta, idx) => {
        const r = architectureStyle === 'modular-vice' ? 46 : 47;
        const x = Math.cos(theta) * r;
        const z = Math.sin(theta) * (r * 1.12);
        return (
          <mesh
            key={idx}
            position={[x, 12.2, z]}
            rotation={[0, -theta, architectureStyle === 'scalloped-rib' ? 0.18 : 0.08]}
          >
            <boxGeometry
              args={[
                architectureStyle === 'grand-cantilever' ? 1.55 : 0.95,
                25,
                architectureStyle === 'scalloped-rib' ? 2.5 : 1.1,
              ]}
            />
            <meshStandardMaterial color={palette.concrete} roughness={0.76} metalness={0.22} />
          </mesh>
        );
      })}

      {/* 4 Monumental Floodlight Towers + Soft Volumetric Cones */}
      {towers.map(([tx, , tz], idx) => {
        const h = architectureStyle === 'grand-cantilever' ? 35 : 31;
        return (
          <group key={idx} position={[tx, 0, tz]}>
            <mesh position={[0, h / 2, 0]}>
              <cylinderGeometry args={[0.38, 0.72, h, 8]} />
              <meshStandardMaterial color={palette.steel} metalness={0.72} roughness={0.34} />
            </mesh>
            <group position={[0, h, 0]} rotation={[tz < 0 ? 0.55 : -0.55, tx < 0 ? 0.6 : -0.6, 0]}>
              <mesh>
                <boxGeometry args={[6.4, 2.2, 0.55]} />
                <meshStandardMaterial color="#181c24" metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, tz < 0 ? 0.34 : -0.34]}>
                <planeGeometry args={[5.8, 1.7]} />
                <meshBasicMaterial color={palette.floodlight} toneMapped={false} />
              </mesh>
              {profile.enableShaders && !stadiumDimmed && (
                <mesh
                  position={[0, -14, tz < 0 ? 11 : -11]}
                  rotation={[tz < 0 ? -0.65 : 0.65, 0, 0]}
                  material={beamMat}
                >
                  <coneGeometry args={[12.5, 34, 16, 1, true]} />
                </mesh>
              )}
            </group>
          </group>
        );
      })}
      </group>

      {/* Authentic Hero Portrait Monolith inside its OWN Suspense boundary */}
      {showGoalsAndMonolith && heroAsset && (
        <Suspense fallback={null}>
          <HeroPortraitMonolith
            imageUrl={heroAsset.src}
            aspect={heroAsset.width / heroAsset.height}
            accent={palette.accent}
            primary={palette.primary}
            positionX={monolithX}
            onReady={onHeroReady}
          />
        </Suspense>
      )}
    </group>
  );
}
