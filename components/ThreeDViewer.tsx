@ -0,0 +1,754 @@
import React, { useLayoutEffect, useRef, Component, ReactNode } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Center, Float, Stage, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';

/* =====================================================
   CONFIG
===================================================== */

const USE_EXTERNAL_MODELS = true;

const MODEL_PATHS: Record<string, string> = {
  senator: '/models/senator.glb',
  suit: '/models/suit.glb',
  gown: '/models/gown.glb',
  agbada: '/models/agbada.glb',
};

interface ModelProps {
  textureUrl: string;
  styleType: string;
}

/* =====================================================
   ✅ CLO PIPELINE GARMENT LOADER
===================================================== */

const ExternalGarmentModel: React.FC<ModelProps> = ({
  textureUrl,
  styleType,
}) => {

  const modelPath =
    MODEL_PATHS[styleType] || MODEL_PATHS['senator'];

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

const ProceduralGarmentModel: React.FC<ModelProps> = ({
  textureUrl,
}) => {

  const texture = useLoader(
    THREE.TextureLoader,
    textureUrl
  );

  useLayoutEffect(() => {
    texture.flipY = false;
    texture.colorSpace =
      THREE.SRGBColorSpace;
  }, [texture]);

  return (
    <Center>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1, 2, 0.5]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </Center>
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
  styleType?: string;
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
                  <ExternalGarmentModel
                    textureUrl={textureUrl}
                    styleType={styleType}
                  />
                ) : (
                  <ProceduralGarmentModel
                    textureUrl={textureUrl}
                    styleType={styleType}
                  />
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