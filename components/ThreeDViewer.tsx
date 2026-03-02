import React, { useLayoutEffect, useMemo, useRef, memo, Component, ReactNode } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Center, Float, Stage, RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';
import { ModelStyleType } from '../types';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}


interface FabricMaterialOptions {
  roughness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  sheen?: number;
}

const useFabricMaterial = (
  texture: THREE.Texture,
  options: FabricMaterialOptions = {}
) => useMemo(() => new THREE.MeshPhysicalMaterial({
  map: texture,
  roughness: options.roughness ?? 0.72,
  metalness: 0.04,
  clearcoat: options.clearcoat ?? 0.08,
  clearcoatRoughness: options.clearcoatRoughness ?? 0.65,
  sheen: options.sheen ?? 0.35,
  side: THREE.DoubleSide,
}), [
  texture,
  options.roughness,
  options.clearcoat,
  options.clearcoatRoughness,
  options.sheen,
]);

const skinMaterial = new THREE.MeshPhysicalMaterial({
  color: '#d2a079',
  roughness: 0.75,
  metalness: 0.0,
  clearcoat: 0.04,
  clearcoatRoughness: 0.8,
});

const blackMaterial = new THREE.MeshStandardMaterial({
  color: '#111111',
  roughness: 0.7,
  metalness: 0.08,
});

const whiteMaterial = new THREE.MeshStandardMaterial({
  color: '#f5f5f5',
  roughness: 0.78,
  metalness: 0.02,
});

const satinMaterial = new THREE.MeshPhysicalMaterial({
  color: '#131313',
  roughness: 0.26,
  metalness: 0.2,
  clearcoat: 0.42,
  clearcoatRoughness: 0.2,
  sheen: 1,
});

interface HeadwearProps {
  texture: THREE.Texture;
  styleType: string;
}

const Headwear = memo(({ texture, styleType }: HeadwearProps) => {
  const fabricMaterial = useFabricMaterial(texture, {
    roughness: 0.68,
    clearcoat: 0.1,
    clearcoatRoughness: 0.55,
    sheen: 0.5,
  });

  const isNativeCap = styleType === 'native-cap';

  return (
    <group position={[0, 1.2, 0]}>
      {isNativeCap ? (
        <>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.22, 0.18, 16]} />
            <primitive object={fabricMaterial} attach="material" />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.09, 0]}>
            <torusGeometry args={[0.18, 0.03, 12, 16]} />
            <primitive object={fabricMaterial} attach="material" />
          </mesh>
        </>
      ) : (
        <>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.24, 0.07, 16, 24]} />
            <primitive object={fabricMaterial} attach="material" />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.16, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2.2]} />
            <primitive object={fabricMaterial} attach="material" />
          </mesh>
        </>
      )}
    </group>
  );
});

/* =====================================================
   CONFIG
===================================================== */

const USE_EXTERNAL_MODELS = true;

const MODEL_PATHS: Record<'senator' | 'suit' | 'gown' | 'agbada', string> = {
  senator: '/models/senator.glb',
  suit: '/models/suit.glb',
  gown: '/models/gown.glb',
  agbada: '/models/agbada.glb',
};

const STYLE_MODEL_MAP: Record<ModelStyleType, keyof typeof MODEL_PATHS> = {
  senator: 'senator',
  'senator-short': 'senator',
  kaftan: 'senator',
  agbada: 'agbada',
  suit: 'suit',
  tuxedo: 'suit',
  gown: 'gown',
  'cocktail-dress': 'gown',
  gele: 'gown',
  'native-cap': 'senator',
};

interface ModelProps {
  textureUrl: string;
  styleType: ModelStyleType;
}

/* =====================================================
   ✅ CLO PIPELINE GARMENT LOADER
===================================================== */

const ExternalGarmentModel: React.FC<ModelProps> = ({
  textureUrl,
  styleType,
}) => {

  const modelPath = MODEL_PATHS[STYLE_MODEL_MAP[styleType]];

  const { scene } = useGLTF(modelPath);

  const fabricTexture = useLoader(
    THREE.TextureLoader,
    textureUrl
  );

  useLayoutEffect(() => {

    fabricTexture.flipY = false;
    fabricTexture.colorSpace =
      THREE.SRGBColorSpace;

    fabricTexture.anisotropy = 16;
    fabricTexture.wrapS =
      fabricTexture.wrapT =
      THREE.RepeatWrapping;

    scene.traverse((child: any) => {

      if (!child.isMesh) return;

      /*
        KEEP ORIGINAL MATERIAL
        Replace ONLY fabric
      */

      const original =
        child.material as THREE.MeshStandardMaterial;

      const upgraded = original.clone();

      upgraded.map = fabricTexture;

      upgraded.roughness =
        original.roughness ?? 0.8;

      upgraded.metalness =
        original.metalness ?? 0.05;

      upgraded.envMapIntensity = 1.2;

      upgraded.needsUpdate = true;

      child.material = upgraded;

      child.castShadow = true;
      child.receiveShadow = true;
    });

  }, [scene, fabricTexture]);

  return <primitive object={scene} />;
};

/* =====================================================
   PROCEDURAL FALLBACK
   (kept for safety)
===================================================== */

interface GarmentPieceProps {
  texture: THREE.Texture;
  styleType: ModelStyleType;
}


const NativeMenswear = memo(({ texture, styleType }: GarmentPieceProps) => {
  const fabricMaterial = useFabricMaterial(texture, {
    roughness: 0.74,
    clearcoat: 0.12,
    clearcoatRoughness: 0.6,
    sheen: 0.45,
  });

  const isShort = styleType === 'senator-short';
  const isKaftan = styleType === 'kaftan';

  const bodyHeight = isShort ? 1.2 : isKaftan ? 1.95 : 1.7;
  const armLength = isKaftan ? 1.35 : isShort ? 0.9 : 1.15;
  const placketHeight = isShort ? 0.55 : 0.78;
  const trouserY = isKaftan ? -1.35 : -1.18;

  return (
    <group>
      {/* Neck */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.2, 16]} />
        <primitive object={skinMaterial} attach="material" />
      </mesh>

      {/* Collar */}
      <mesh position={[0, 0.9, 0.22]} rotation={[0.4, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.2, 0.22, 16, 1, true]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Body */}
      <RoundedBox
        args={[1.06, bodyHeight, 0.5]}
        radius={0.08}
        smoothness={3}
        position={[0, 0.05, 0]}
        castShadow
        receiveShadow
      >
        <primitive object={fabricMaterial} attach="material" />
      </RoundedBox>

      {/* Shoulders */}
      <mesh position={[-0.48, 0.62, 0]} rotation={[0, 0, Math.PI / 24]} castShadow receiveShadow>
        <capsuleGeometry args={[0.08, 0.36, 6, 12]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>
      <mesh position={[0.48, 0.62, 0]} rotation={[0, 0, -Math.PI / 24]} castShadow receiveShadow>
        <capsuleGeometry args={[0.08, 0.36, 6, 12]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Placket */}
      <mesh position={[0, 0.25, 0.27]} castShadow receiveShadow>
        <boxGeometry args={[0.08, placketHeight, 0.02]} />
        <primitive object={blackMaterial} attach="material" />
      </mesh>

      {/* Chest Pocket */}
      <mesh position={[0.25, 0.35, 0.27]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.16, 0.02]} />
        <primitive object={satinMaterial} attach="material" />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.72, 0.12, 0]} rotation={[0, 0, Math.PI / 24]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.11, armLength, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>
      <mesh position={[0.72, 0.12, 0]} rotation={[0, 0, -Math.PI / 24]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.11, armLength, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Pants */}
      <mesh position={[-0.18, trouserY, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.14, 1.0, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>
      <mesh position={[0.18, trouserY, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.14, 1.0, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Shoes */}
      <RoundedBox args={[0.24, 0.12, 0.45]} radius={0.04} smoothness={2} position={[-0.18, -1.72, 0.08]} castShadow receiveShadow>
        <primitive object={blackMaterial} attach="material" />
      </RoundedBox>
      <RoundedBox args={[0.24, 0.12, 0.45]} radius={0.04} smoothness={2} position={[0.18, -1.72, 0.08]} castShadow receiveShadow>
        <primitive object={blackMaterial} attach="material" />
      </RoundedBox>
    </group>
  );
});

const SuitTuxedo = memo(({ texture, styleType }: GarmentPieceProps) => {
  const fabricMaterial = useFabricMaterial(texture, {
    roughness: 0.52,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
    sheen: 0.62,
  });

  const isTuxedo = styleType === 'tuxedo';
  const lapelMaterial = isTuxedo ? satinMaterial : fabricMaterial;

  return (
    <group>
      {/* Neck */}
      <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.2, 16]} />
        <primitive object={skinMaterial} attach="material" />
      </mesh>

      {/* Shirt Collar */}
      <mesh position={[0, 0.86, 0.19]} rotation={[0.42, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.2, 0.2, 16, 1, true]} />
        <primitive object={whiteMaterial} attach="material" />
      </mesh>

      {/* Shirt Front */}
      <mesh position={[0, 0.18, 0.21]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 1.15, 0.02]} />
        <primitive object={whiteMaterial} attach="material" />
      </mesh>

      {/* Tie / Bowtie */}
      {isTuxedo ? (
        <>
          <mesh position={[-0.08, 0.78, 0.24]} rotation={[0, 0, Math.PI / 8]} castShadow receiveShadow>
            <boxGeometry args={[0.12, 0.08, 0.04]} />
            <primitive object={satinMaterial} attach="material" />
          </mesh>
          <mesh position={[0.08, 0.78, 0.24]} rotation={[0, 0, -Math.PI / 8]} castShadow receiveShadow>
            <boxGeometry args={[0.12, 0.08, 0.04]} />
            <primitive object={satinMaterial} attach="material" />
          </mesh>
          <mesh position={[0, 0.78, 0.25]} castShadow receiveShadow>
            <boxGeometry args={[0.04, 0.06, 0.04]} />
            <primitive object={blackMaterial} attach="material" />
          </mesh>
        </>
      ) : (
        <mesh position={[0, 0.56, 0.24]} castShadow receiveShadow>
          <cylinderGeometry args={[0.04, 0.02, 0.52, 16]} />
          <primitive object={blackMaterial} attach="material" />
        </mesh>
      )}

      {/* Jacket Panels */}
      <RoundedBox args={[0.96, 1.68, 0.42]} radius={0.06} smoothness={3} position={[0, 0.0, 0]} castShadow receiveShadow>
        <primitive object={fabricMaterial} attach="material" />
      </RoundedBox>

      {/* Lapels */}
      <mesh position={[-0.16, 0.33, 0.24]} rotation={[0, 0.22, 0.05]} castShadow receiveShadow>
        <coneGeometry args={[0.16, 0.62, 16]} />
        <primitive object={lapelMaterial} attach="material" />
      </mesh>
      <mesh position={[0.16, 0.33, 0.24]} rotation={[0, -0.22, -0.05]} castShadow receiveShadow>
        <coneGeometry args={[0.16, 0.62, 16]} />
        <primitive object={lapelMaterial} attach="material" />
      </mesh>

      {/* Shoulders */}
      <mesh position={[-0.46, 0.58, 0]} rotation={[0, 0, Math.PI / 24]} castShadow receiveShadow>
        <capsuleGeometry args={[0.08, 0.3, 6, 12]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>
      <mesh position={[0.46, 0.58, 0]} rotation={[0, 0, -Math.PI / 24]} castShadow receiveShadow>
        <capsuleGeometry args={[0.08, 0.3, 6, 12]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.72, 0.06, 0]} rotation={[0, 0, Math.PI / 18]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.11, 1.18, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>
      <mesh position={[0.72, 0.06, 0]} rotation={[0, 0, -Math.PI / 18]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.11, 1.18, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Trousers */}
      <mesh position={[-0.18, -1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.14, 1.02, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>
      <mesh position={[0.18, -1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.14, 1.02, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Shoes */}
      <RoundedBox args={[0.24, 0.12, 0.45]} radius={0.04} smoothness={2} position={[-0.18, -1.7, 0.08]} castShadow receiveShadow>
        <primitive object={blackMaterial} attach="material" />
      </RoundedBox>
      <RoundedBox args={[0.24, 0.12, 0.45]} radius={0.04} smoothness={2} position={[0.18, -1.7, 0.08]} castShadow receiveShadow>
        <primitive object={blackMaterial} attach="material" />
      </RoundedBox>
    </group>
  );
});

const DressGown = memo(({ texture, styleType }: GarmentPieceProps) => {
  const fabricMaterial = useFabricMaterial(texture, {
    roughness: 0.58,
    clearcoat: 0.18,
    clearcoatRoughness: 0.38,
    sheen: 0.9,
  });

  const isCocktailDress = styleType === 'cocktail-dress';
  const armLength = isCocktailDress ? 0.38 : 1.05;
  const skirtHeight = isCocktailDress ? 0.85 : 1.45;
  const skirtTopRadius = isCocktailDress ? 0.34 : 0.38;
  const skirtBottomRadius = isCocktailDress ? 0.62 : 0.98;

  return (
    <group>
      {/* Head */}
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.2, 24, 24]} />
        <primitive object={skinMaterial} attach="material" />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.18, 16]} />
        <primitive object={skinMaterial} attach="material" />
      </mesh>

      {/* Bodice */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.34, 0.82, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.42, 0.52, 0]} rotation={[0, 0, Math.PI / 16]} castShadow receiveShadow>
        <cylinderGeometry args={[0.08, 0.07, armLength, 16]} />
        <primitive object={skinMaterial} attach="material" />
      </mesh>
      <mesh position={[0.42, 0.52, 0]} rotation={[0, 0, -Math.PI / 16]} castShadow receiveShadow>
        <cylinderGeometry args={[0.08, 0.07, armLength, 16]} />
        <primitive object={skinMaterial} attach="material" />
      </mesh>

      {/* Skirt */}
      <mesh position={[0, isCocktailDress ? -0.15 : -0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[skirtTopRadius, skirtBottomRadius, skirtHeight, 24]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Cocktail-only legs and shoes */}
      {isCocktailDress && (
        <>
          <mesh position={[-0.14, -1.02, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.09, 0.08, 0.72, 16]} />
            <primitive object={skinMaterial} attach="material" />
          </mesh>
          <mesh position={[0.14, -1.02, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.09, 0.08, 0.72, 16]} />
            <primitive object={skinMaterial} attach="material" />
          </mesh>
          <RoundedBox args={[0.22, 0.1, 0.36]} radius={0.03} smoothness={2} position={[-0.14, -1.42, 0.05]} castShadow receiveShadow>
            <primitive object={blackMaterial} attach="material" />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.1, 0.36]} radius={0.03} smoothness={2} position={[0.14, -1.42, 0.05]} castShadow receiveShadow>
            <primitive object={blackMaterial} attach="material" />
          </RoundedBox>
        </>
      )}
    </group>
  );
});

const Agbada = memo(({ texture }: GarmentPieceProps) => {
  const fabricMaterial = useFabricMaterial(texture, {
    roughness: 0.76,
    clearcoat: 0.08,
    clearcoatRoughness: 0.68,
    sheen: 0.32,
  });

  const embroideryMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#d8c7a2',
    roughness: 0.48,
    metalness: 0.12,
    clearcoat: 0.22,
    clearcoatRoughness: 0.36,
    sheen: 0.7,
  }), []);

  return (
    <group>
      {/* Neck */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.2, 16]} />
        <primitive object={skinMaterial} attach="material" />
      </mesh>

      {/* Main body */}
      <RoundedBox args={[1.15, 1.55, 0.44]} radius={0.08} smoothness={3} position={[0, 0.12, 0]} castShadow receiveShadow>
        <primitive object={fabricMaterial} attach="material" />
      </RoundedBox>

      {/* Flowing robe */}
      <RoundedBox args={[1.62, 1.76, 0.4]} radius={0.11} smoothness={3} position={[0, -0.03, 0]} castShadow receiveShadow>
        <primitive object={fabricMaterial} attach="material" />
      </RoundedBox>
      <mesh position={[0, -0.42, 0.06]} castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 1.08, 0.95, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Embroidery patch */}
      <RoundedBox args={[0.3, 0.72, 0.03]} radius={0.02} smoothness={2} position={[0, 0.22, 0.24]} castShadow receiveShadow>
        <primitive object={embroideryMaterial} attach="material" />
      </RoundedBox>
      <mesh position={[0, -0.12, 0.255]} castShadow receiveShadow>
        <torusGeometry args={[0.14, 0.015, 12, 20, Math.PI]} />
        <primitive object={embroideryMaterial} attach="material" />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.83, 0.06, 0]} rotation={[0, 0, Math.PI / 24]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.13, 1.2, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>
      <mesh position={[0.83, 0.06, 0]} rotation={[0, 0, -Math.PI / 24]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.13, 1.2, 16]} />
        <primitive object={fabricMaterial} attach="material" />
      </mesh>

      {/* Shoes */}
      <RoundedBox args={[0.25, 0.12, 0.46]} radius={0.04} smoothness={2} position={[-0.19, -1.72, 0.09]} castShadow receiveShadow>
        <primitive object={blackMaterial} attach="material" />
      </RoundedBox>
      <RoundedBox args={[0.25, 0.12, 0.46]} radius={0.04} smoothness={2} position={[0.19, -1.72, 0.09]} castShadow receiveShadow>
        <primitive object={blackMaterial} attach="material" />
      </RoundedBox>
    </group>
  );
});

const getGarmentCategory = (styleType: string): 'headwear' | 'native' | 'suit' | 'dress' | 'agbada' => {
  const normalizedStyle = styleType.toLowerCase();

  if (normalizedStyle.includes('gele') || normalizedStyle.includes('cap')) {
    return 'headwear';
  }
  if (normalizedStyle.includes('senator') || normalizedStyle.includes('kaftan')) {
    return 'native';
  }
  if (normalizedStyle.includes('suit') || normalizedStyle.includes('tuxedo')) {
    return 'suit';
  }
  if (normalizedStyle.includes('gown') || normalizedStyle.includes('cocktail')) {
    return 'dress';
  }
  if (normalizedStyle.includes('agbada')) {
    return 'agbada';
  }

  return 'native';
};

const ProceduralGarmentModel: React.FC<ModelProps> = ({
  textureUrl,
  styleType,
}) => {

  const texture = useLoader(
    THREE.TextureLoader,
    textureUrl
  );

  useLayoutEffect(() => {
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
  }, [texture]);

  const garmentCategory = getGarmentCategory(styleType);

  return (
    <group dispose={null}>
      <Center top>
        {garmentCategory === 'headwear' && (
          <Headwear texture={texture} styleType={styleType} />
        )}
        {garmentCategory === 'native' && (
          <NativeMenswear texture={texture} styleType={styleType} />
        )}
        {garmentCategory === 'suit' && (
          <SuitTuxedo
            texture={texture}
            styleType={styleType}
          />
        )}
        {garmentCategory === 'dress' && (
          <DressGown texture={texture} styleType={styleType} />
        )}
        {garmentCategory === 'agbada' && (
          <Agbada texture={texture} styleType={styleType} />
        )}
      </Center>
    </group>
  );
};

/* =====================================================
   ERROR BOUNDARY
===================================================== */

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError)
      return this.props.fallback;

    return this.props.children;
  }
}

/* =====================================================
   VIEWER
===================================================== */

interface ThreeDViewerProps {
  textureUrl: string;
  styleType?: ModelStyleType;
}

const ThreeDViewer: React.FC<ThreeDViewerProps> = ({
  textureUrl,
  styleType = 'senator',
}) => {

  const controlsRef = useRef<any>(null);

  const handlePan = (dir: 'up' | 'down') => {
    if (!controlsRef.current) return;

    const step = 0.5;
    controlsRef.current.target.y +=
      dir === 'up' ? step : -step;

    controlsRef.current.update();
  };

  const handleReset = () =>
    controlsRef.current?.reset();

  return (
    <div className="w-full h-full bg-gray-100 relative">

      {/* CONTROLS */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2 bg-white/80 p-2 rounded-lg">

        <button onClick={() => handlePan('up')}>
          <ChevronUp />
        </button>

        <button onClick={handleReset}>
          <RotateCcw />
        </button>

        <button onClick={() => handlePan('down')}>
          <ChevronDown />
        </button>

      </div>

      {/* CANVAS */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 45, position: [0, 0.5, 4.5] }}
      >

        <color attach="background" args={['#f5f5f5']} />

        <ModelErrorBoundary
          fallback={
            <mesh>
              <boxGeometry />
              <meshStandardMaterial color="red" />
            </mesh>
          }
        >

          <Stage
            intensity={0.6}
            environment={null}
            adjustCamera={false}
            shadows={false}
          >
            <Float
              speed={2}
              rotationIntensity={0.2}
              floatIntensity={0.2}
            >
              <React.Suspense fallback={null}>

                {USE_EXTERNAL_MODELS ? (
                  <ExternalGarmentModel textureUrl={textureUrl} styleType={styleType} />
                ) : (
                  <ProceduralGarmentModel textureUrl={textureUrl} styleType={styleType} />
                )}

              </React.Suspense>
            </Float>
          </Stage>

        </ModelErrorBoundary>

        {/* LIGHTING */}
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[5, 5, 5]}
          intensity={2}
          castShadow
        />

        <directionalLight
          position={[-5, 5, -5]}
          intensity={1}
        />

        <ContactShadows
          position={[0, -1.8, 0]}
          opacity={0.4}
          scale={10}
          blur={2.5}
        />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan
          enableZoom
          autoRotate
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI / 1.5}
        />

      </Canvas>
    </div>
  );
};

export default ThreeDViewer;
