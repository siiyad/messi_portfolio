import { useEffect, useMemo, useRef } from 'react';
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
  const postR = 0.09;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Posts & crossbar */}
      <mesh position={[-width / 2, height / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, height, 10]} />
        <meshStandardMaterial color="#f5f6f8" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[width / 2, height / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, height, 10]} />
        <meshStandardMaterial color="#f5f6f8" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, height, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[postR, postR, width + postR * 2, 10]} />
        <meshStandardMaterial color="#f5f6f8" metalness={0.35} roughness={0.35} />
      </mesh>

      {/* Rear support stanchions */}
      <mesh position={[-width / 2, height / 2, -depth]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, height * 1.02, 6]} />
        <meshStandardMaterial color="#cfd6de" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[width / 2, height / 2, -depth]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, height * 1.02, 6]} />
        <meshStandardMaterial color="#cfd6de" metalness={0.5} roughness={0.45} />
      </mesh>

      {/* Back net */}
      <mesh position={[0, height / 2, -depth]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Top net */}
      <mesh position={[0, height, -depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.62}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Side nets */}
      <mesh position={[-width / 2, height / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.68}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[width / 2, height / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.68}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Hero portrait monolith featuring the verified club photograph.
 * Explicitly a photographic architectural display, NEVER claimed as a 3D Messi mesh.
 */
function HeroPortraitMonolith({
  imageUrl,
  aspect,
  accent,
  primary,
  visible,
}: {
  imageUrl: string;
  aspect: number;
  accent: string;
  primary: string;
  visible: boolean;
}) {
  const texture = useTexture(imageUrl);
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }, [texture]);

  if (!visible) return null;

  const height = 7.4;
  const width = height * Math.min(0.88, Math.max(0.56, aspect));

  return (
    <group position={[-1.4, 0, -4.6]}>
      {/* Dark marble plinth */}
      <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 1.8, 0.7, 2.2]} />
        <meshStandardMaterial color="#101319" roughness={0.42} metalness={0.35} />
      </mesh>
      {/* Accent light strip on plinth */}
      <mesh position={[0, 0.71, 1.04]}>
        <boxGeometry args={[width + 1.6, 0.05, 0.05]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </mesh>

      {/* Architectural steel frame */}
      <mesh position={[0, 0.72 + height / 2, -0.09]} castShadow>
        <boxGeometry args={[width + 0.34, height + 0.34, 0.16]} />
        <meshStandardMaterial color="#1b2029" metalness={0.78} roughness={0.26} />
      </mesh>
      {/* Subtle perimeter trim glow */}
      <mesh position={[0, 0.72 + height / 2, -0.02]}>
        <boxGeometry args={[width + 0.12, height + 0.12, 0.04]} />
        <meshStandardMaterial
          color={primary}
          emissive={primary}
          emissiveIntensity={0.48}
          roughness={0.4}
        />
      </mesh>

      {/* Verified Messi club photograph */}
      <mesh position={[0, 0.72 + height / 2, 0.02]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.62}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

export function StadiumWorld({ config, profile, station, reducedMotion }: StadiumWorldProps) {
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
    () => createLightBeamMaterial(palette.floodlight, config.wetPitch ? 0.11 : 0.075),
    [palette.floodlight, config.wetPitch]
  );

  // Dispose procedural textures and shaders cleanly when switching worlds
  useEffect(() => {
    return () => {
      pitchTexture.dispose();
      ledTexture.dispose();
      netTexture.dispose();
      beamMat.dispose();
    };
  }, [pitchTexture, ledTexture, netTexture, beamMat]);

  // Build instanced stadium seating tiers tailored per club architecture
  const seatCount = Math.max(0, profile.seatCount);
  useEffect(() => {
    const mesh = seatsRef.current;
    if (!mesh || seatCount === 0) return;

    const dummy = new THREE.Object3D();
    const colorA = new THREE.Color(palette.seatA);
    const colorB = new THREE.Color(palette.seatB);
    const colorC = new THREE.Color(palette.seatC);

    const tiers = architectureStyle === 'grand-cantilever' ? 14 : 11;
    const perTier = Math.max(1, Math.floor(seatCount / tiers));

    let idx = 0;
    for (let t = 0; t < tiers && idx < seatCount; t += 1) {
      const tierRatio = t / Math.max(1, tiers - 1);
      const radiusX = architectureStyle === 'modular-vice' ? 29 + t * 1.45 : 31 + t * 1.65;
      const radiusZ = architectureStyle === 'modular-vice' ? 39 + t * 1.35 : 41 + t * 1.55;
      const y = 1.6 + t * (architectureStyle === 'grand-cantilever' ? 1.58 : 1.32);

      for (let i = 0; i < perTier && idx < seatCount; i += 1) {
        const theta = (i / perTier) * Math.PI * 2;

        // Keep an opening at the South tunnel mouth (theta ≈ PI/2)
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        if (t < 3 && Math.abs(cosT) < 0.14 && sinT > 0.9) {
          dummy.position.set(0, -100, 0);
          dummy.scale.set(0.001, 0.001, 0.001);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);
          idx += 1;
          continue;
        }

        let x = cosT * radiusX;
        let z = sinT * radiusZ;

        // Flatten sides for rectangular modular Miami arena
        if (architectureStyle === 'modular-vice') {
          x = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.58) * radiusX;
          z = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.58) * radiusZ;
        }

        // Scalloped subtle wave rhythm for Paris bowl
        const scallop =
          architectureStyle === 'scalloped-rib' ? Math.sin(theta * 12) * 0.45 : 0;

        dummy.position.set(x, y + scallop * 0.18, z);
        dummy.lookAt(0, y - 4, 0);
        dummy.scale.set(1.15, 0.72 + tierRatio * 0.25, 1.35);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        // Patterned club seating bands
        const band = (t + Math.floor(i / 6)) % 3;
        const chosen =
          band === 0 ? colorA : band === 1 ? colorB : colorC;
        mesh.setColorAt(idx, chosen);
        idx += 1;
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [seatCount, architectureStyle, palette.seatA, palette.seatB, palette.seatC]);

  // Smooth LED banner marquee motion (scrolls left-to-right cleanly on BackSide cylinder)
  useFrame((_state, delta) => {
    if (reducedMotion || !ledMatRef.current?.map) return;
    ledMatRef.current.map.offset.x -= Math.min(delta, 0.05) * 0.028;
  });

  // Floodlight tower positions tailored per club architecture
  const towers: Array<[number, number, number]> =
    architectureStyle === 'modular-vice'
      ? [
          [-32, 0, -40],
          [32, 0, -40],
          [-32, 0, 40],
          [32, 0, 40],
        ]
      : [
          [-35, 0, -44],
          [35, 0, -44],
          [-35, 0, 44],
          [35, 0, 44],
        ];

  // Exterior structural rib count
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
  const showGoalsAndMonolith = station === 'stadium';

  return (
    <group name={`stadium-${config.id}`}>
      {/* Surrounding arena floor slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <circleGeometry args={[120, 48]} />
        <meshStandardMaterial
          color={stadiumDimmed ? '#0c0f15' : '#1b2029'}
          roughness={0.92}
          metalness={0.08}
        />
      </mesh>

      {/* Football pitch (hidden subtly when inside dedicated museum rooms so floor reads cleanly) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        visible={station === 'stadium' || station === 'ball' || station === 'cinema'}
      >
        <planeGeometry args={[52, 74]} />
        <meshStandardMaterial
          map={pitchTexture}
          roughness={config.pitchRoughness}
          metalness={config.wetPitch ? 0.14 : 0.02}
        />
      </mesh>

      {/* Outer perimeter track border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <ringGeometry args={[30, 56, 48]} />
        <meshStandardMaterial color={palette.concrete} roughness={0.9} metalness={0.06} />
      </mesh>

      {/* Two authentic 3D goals with real diamond net geometry */}
      {showGoalsAndMonolith && (
        <>
          <GoalAssembly position={[0, 0, -33.2]} netTexture={netTexture} />
          <GoalAssembly position={[0, 0, 33.2]} rotationY={Math.PI} netTexture={netTexture} />
        </>
      )}

      {/* South Tunnel Entrance (cinematic intro start!) */}
      <group position={[0, 0, 39.2]}>
        <mesh position={[-3.2, 2.2, 0]} castShadow>
          <boxGeometry args={[1.4, 4.4, 5.2]} />
          <meshStandardMaterial color="#12161f" roughness={0.7} />
        </mesh>
        <mesh position={[3.2, 2.2, 0]} castShadow>
          <boxGeometry args={[1.4, 4.4, 5.2]} />
          <meshStandardMaterial color="#12161f" roughness={0.7} />
        </mesh>
        <mesh position={[0, 4.6, 0]} castShadow>
          <boxGeometry args={[7.8, 0.9, 5.2]} />
          <meshStandardMaterial color={palette.concrete} roughness={0.62} />
        </mesh>
        <mesh position={[0, 4.18, -2.5]}>
          <boxGeometry args={[5.2, 0.14, 0.18]} />
          <meshStandardMaterial
            color={palette.accent}
            emissive={palette.accent}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Lower-tier LED perimeter ribbon */}
      <mesh position={[0, 1.05, 0]} rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[30.5, 30.5, 1.35, 56, 1, true]} />
        <meshBasicMaterial
          ref={ledMatRef}
          map={ledTexture}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>

      {/* Upper-tier accent LED ring */}
      <mesh position={[0, architectureStyle === 'grand-cantilever' ? 14.5 : 11.4, 0]}>
        <torusGeometry args={[39.2, 0.24, 8, 72]} />
        <meshStandardMaterial
          color={palette.ledA}
          emissive={palette.ledA}
          emissiveIntensity={stadiumDimmed ? 0.5 : 1.15}
          toneMapped={false}
        />
      </mesh>

      {/* Instanced Stadium Seating Bowl (single draw call!) */}
      {seatCount > 0 && (
        <instancedMesh
          ref={seatsRef}
          args={[undefined, undefined, seatCount]}
          frustumCulled={false}
        >
          <boxGeometry args={[1.65, 0.95, 1.3]} />
          <meshStandardMaterial roughness={0.72} metalness={0.08} />
        </instancedMesh>
      )}

      {/* Concrete backing shell behind the seating bowl */}
      <mesh position={[0, 10.5, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry
          args={[
            architectureStyle === 'grand-cantilever' ? 54 : 50,
            34,
            23,
            40,
            1,
            true,
          ]}
        />
        <meshStandardMaterial
          color={palette.concrete}
          side={THREE.BackSide}
          roughness={0.88}
          metalness={0.12}
        />
      </mesh>

      {/* Distinct Stadium Architecture Features per Club */}
      {architectureStyle === 'oval-bowl' && (
        <>
          {/* Argentina: Sweeping Sun-of-May golden arch & tensile roof halo */}
          <mesh position={[0, 22.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[43, 2.8, 12, 72]} />
            <meshStandardMaterial color={palette.steel} roughness={0.4} metalness={0.55} />
          </mesh>
          <mesh position={[0, 14, -46]}>
            <torusGeometry args={[14.5, 0.48, 12, 64, Math.PI]} />
            <meshStandardMaterial
              color={palette.accent}
              emissive={palette.accent}
              emissiveIntensity={0.85}
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
        </>
      )}

      {architectureStyle === 'grand-cantilever' && (
        <>
          {/* Barcelona: Soaring asymmetric cantilevered upper roof deck & Camp Nou glow fascia */}
          <mesh position={[0, 25.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[45, 3.8, 10, 64]} />
            <meshStandardMaterial color="#192842" roughness={0.48} metalness={0.5} />
          </mesh>
          <mesh position={[0, 24.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[41.5, 0.36, 8, 64]} />
            <meshStandardMaterial
              color={palette.secondary}
              emissive={palette.secondary}
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
        </>
      )}

      {architectureStyle === 'scalloped-rib' && (
        <>
          {/* PSG: Iconic Parisian scalloped concrete fins + glowing crimson halo roof */}
          <mesh position={[0, 21.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[41.5, 2.4, 12, 64]} />
            <meshStandardMaterial color="#141c2f" roughness={0.38} metalness={0.62} />
          </mesh>
          <mesh position={[0, 20.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[38.8, 0.38, 10, 64]} />
            <meshStandardMaterial
              color={palette.secondary}
              emissive={palette.secondary}
              emissiveIntensity={1.55}
              toneMapped={false}
            />
          </mesh>
        </>
      )}

      {architectureStyle === 'modular-vice' && (
        <>
          {/* Inter Miami: Flat rectangular cantilevered canopies + neon pink perimeter beams */}
          {[-34, 34].map((x) => (
            <group key={x} position={[x, 20.5, 0]}>
              <mesh>
                <boxGeometry args={[12, 0.85, 76]} />
                <meshStandardMaterial color="#18151d" roughness={0.44} metalness={0.55} />
              </mesh>
              <mesh position={[x > 0 ? -5.8 : 5.8, -0.32, 0]}>
                <boxGeometry args={[0.35, 0.25, 75]} />
                <meshStandardMaterial
                  color={palette.primary}
                  emissive={palette.primary}
                  emissiveIntensity={1.7}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
          {/* Stylized architectural light pylons framing the four South Florida corners */}
          {towers.map(([tx, , tz], idx) => (
            <group key={idx} position={[tx * 0.9, 0, tz * 0.9]}>
              <mesh position={[0, 9.5, 0]} rotation={[0, 0, tx > 0 ? 0.14 : -0.14]}>
                <cylinderGeometry args={[0.35, 0.6, 19, 8]} />
                <meshStandardMaterial color="#231c26" metalness={0.65} roughness={0.35} />
              </mesh>
              <mesh position={[tx > 0 ? -1.4 : 1.4, 18.8, 0]} rotation={[0, 0, tx > 0 ? 0.55 : -0.55]}>
                <boxGeometry args={[4.5, 0.22, 0.65]} />
                <meshStandardMaterial
                  color={palette.primary}
                  emissive={palette.primary}
                  emissiveIntensity={1.5}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* Structural outer ribs / trusses */}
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
                architectureStyle === 'grand-cantilever' ? 1.5 : 0.95,
                25,
                architectureStyle === 'scalloped-rib' ? 2.4 : 1.1,
              ]}
            />
            <meshStandardMaterial
              color={palette.concrete}
              roughness={0.78}
              metalness={0.22}
            />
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
              <meshStandardMaterial color={palette.steel} metalness={0.7} roughness={0.35} />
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
                  <coneGeometry args={[12, 34, 16, 1, true]} />
                </mesh>
              )}
            </group>
          </group>
        );
      })}

      {/* Authentic Messi Hero Photographic Monolith (explicitly NOT a fake 3D human mesh) */}
      {heroAsset && (
        <HeroPortraitMonolith
          imageUrl={heroAsset.src}
          aspect={heroAsset.width / heroAsset.height}
          accent={palette.accent}
          primary={palette.primary}
          visible={showGoalsAndMonolith}
        />
      )}
    </group>
  );
}
