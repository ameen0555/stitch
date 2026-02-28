import React, { useLayoutEffect, useRef, Component, ReactNode } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Center, RoundedBox, Float, Stage, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ChevronUp, ChevronDown, RotateCcw, AlertCircle } from 'lucide-react';

// Fallback global augmentation for R3F elements
// Supporting both global JSX and React.JSX (React 18+) namespaces to prevent TS errors
declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      directionalLight: any;
      mesh: any;
      group: any;
      primitive: any;
      boxGeometry: any;
      cylinderGeometry: any;
      coneGeometry: any;
      torusGeometry: any;
      sphereGeometry: any;
      meshPhysicalMaterial: any;
      meshStandardMaterial: any;
      color: any;
      [elemName: string]: any;
    }
  }

  namespace React {
    namespace JSX {
        interface IntrinsicElements {
            ambientLight: any;
            directionalLight: any;
            mesh: any;
            group: any;
            primitive: any;
            boxGeometry: any;
            cylinderGeometry: any;
            coneGeometry: any;
            torusGeometry: any;
            sphereGeometry: any;
            meshPhysicalMaterial: any;
            meshStandardMaterial: any;
            color: any;
            [elemName: string]: any;
        }
    }
  }
}

// --- CONFIGURATION ---
// SET THIS TO TRUE once you have placed your .glb files in the public/models/ folder
const USE_EXTERNAL_MODELS = false; 

const MODEL_PATHS: Record<string, string> = {
  'senator': '/models/senator.glb',
  'senator-short': '/models/senator_short.glb',
  'agbada': '/models/agbada.glb',
  'kaftan': '/models/kaftan.glb',
  'suit': '/models/suit.glb',
  'tuxedo': '/models/tuxedo.glb',
  'gown': '/models/gown.glb',
  'cocktail-dress': '/models/cocktail.glb',
  'gele': '/models/gele.glb',
  'native-cap': '/models/cap.glb',
};

interface ModelProps {
  textureUrl: string;
  styleType: string;
}

// --- COMPONENT: EXTERNAL GLB LOADER ---
const ExternalGarmentModel: React.FC<ModelProps> = ({ textureUrl, styleType }) => {
  const modelPath = MODEL_PATHS[styleType] || MODEL_PATHS['senator'];
  const { scene } = useGLTF(modelPath);
  const texture = useLoader(THREE.TextureLoader, textureUrl);

  useLayoutEffect(() => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;

    scene.traverse((child: any) => {
      if (child.isMesh) {
        const newMat = child.material.clone();
        newMat.map = texture;
        newMat.roughness = 0.7;
        newMat.metalness = 0.1;
        newMat.needsUpdate = true;
        child.material = newMat;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [scene, texture]);

  return <primitive object={scene} />;
};

// --- COMPONENT: PROCEDURAL FALLBACK MODEL ---
const ProceduralGarmentModel: React.FC<ModelProps> = ({ textureUrl, styleType }) => {
  const texture = useLoader(THREE.TextureLoader, textureUrl);

  useLayoutEffect(() => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    texture.offset.set(0, 0);
    texture.anisotropy = 16;
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  const materialProps = {
    map: texture,
    bumpMap: texture,
    bumpScale: 0.15,
    roughness: 0.8,
    metalness: 0.05,
    envMapIntensity: 0.8,
    side: THREE.DoubleSide,
  };

  const skinMaterial = new THREE.MeshStandardMaterial({ color: '#8d5524', roughness: 0.6 });
  const blackMaterial = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.9 });
  const whiteMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });
  const satinMaterial = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.2, metalness: 0.3 }); // For lapels
  
  const placketMaterial = new THREE.MeshStandardMaterial({ 
      color: '#2a2a2a', 
      roughness: 0.9,
      bumpMap: texture,
      bumpScale: 0.02
  });
  
  const embroideryMaterial = new THREE.MeshStandardMaterial({ 
      color: '#1a1a1a', 
      roughness: 1,
      bumpMap: texture,
      bumpScale: 0.05
  });

  const isShortSleeve = styleType === 'senator-short';
  const isKaftan = styleType === 'kaftan';
  const isSenator = styleType === 'senator' || isShortSleeve || isKaftan;
  const isAgbada = styleType === 'agbada';
  const isSuit = styleType === 'suit' || styleType === 'tuxedo';
  const isTuxedo = styleType === 'tuxedo';
  const isGown = styleType === 'gown' || styleType === 'cocktail-dress';
  const isCocktail = styleType === 'cocktail-dress';
  const isGele = styleType === 'gele';
  const isCap = styleType === 'native-cap';
  const isHeadwear = isGele || isCap;

  // Dynamic dimensions based on style
  const armLength = isShortSleeve || isCocktail ? 0.25 : 0.60;
  const armOffset = (isShortSleeve || isCocktail) ? -0.12 : -0.30; 
  const bodyHeight = isKaftan || isGown ? 2.1 : 1.45; 
  const bodyYPos = isKaftan || (isGown && !isCocktail) ? 0.4 : 0.725; 

  const tPoseRotation = 1.57; 
  
  return (
    <group dispose={null}>
      <Center top>
          
          {/* HEADWEAR VISUALIZATION */}
          {isHeadwear && (
            <group position={[0, 1.4, 0]}>
                {/* Dummy Head Base */}
                <mesh position={[0, 0, 0]}>
                    <sphereGeometry args={[0.13, 32, 32]} />
                    <primitive object={skinMaterial} />
                </mesh>
                
                {/* Neck Base */}
                <mesh position={[0, -0.15, 0]}>
                    <cylinderGeometry args={[0.08, 0.09, 0.2, 32]} />
                    <primitive object={skinMaterial} />
                </mesh>
                
                {/* Shoulders suggestion */}
                <mesh position={[0, -0.3, 0]}>
                   <cylinderGeometry args={[0.2, 0.3, 0.2, 32]} />
                   <meshStandardMaterial color="#333" />
                </mesh>

                {/* GELE (Head Tie) */}
                {isGele && (
                    <group position={[0, 0.05, 0]} rotation={[0.1, 0, 0]}>
                        {/* Base Wrap */}
                        <mesh position={[0, 0, 0]} scale={[1.15, 0.8, 1.1]} castShadow receiveShadow>
                                <torusGeometry args={[0.15, 0.09, 16, 64]} />
                                <meshPhysicalMaterial {...materialProps} />
                        </mesh>
                        {/* Front Pleats */}
                        <mesh position={[0, 0.12, 0.05]} rotation={[-0.2, 0, 0]} scale={[1.1, 0.6, 1]} castShadow>
                                <torusGeometry args={[0.17, 0.07, 16, 64]} />
                                <meshPhysicalMaterial {...materialProps} />
                        </mesh>
                        {/* High Fan Back */}
                        <mesh position={[0, 0.25, -0.1]} rotation={[0.5, 0, 0]} scale={[1.5, 1, 0.4]} castShadow>
                                <torusGeometry args={[0.22, 0.06, 16, 64]} />
                                <meshPhysicalMaterial {...materialProps} />
                        </mesh>
                         <mesh position={[0, 0.35, -0.15]} rotation={[0.6, 0, 0]} scale={[1.8, 1, 0.4]} castShadow>
                                <torusGeometry args={[0.25, 0.06, 16, 64]} />
                                <meshPhysicalMaterial {...materialProps} />
                        </mesh>
                    </group>
                )}

                {/* NATIVE CAP (Fila) */}
                {isCap && (
                    <group position={[0, 0.12, 0]} rotation={[0, 0.1, -0.15]}>
                        {/* Cap Base */}
                        <mesh castShadow receiveShadow>
                            <cylinderGeometry args={[0.13, 0.135, 0.15, 32]} />
                            <meshPhysicalMaterial {...materialProps} />
                        </mesh>
                        {/* Folded Top */}
                        <mesh position={[0.08, 0.08, 0]} rotation={[0, 0, -0.6]} castShadow>
                                <cylinderGeometry args={[0.12, 0.125, 0.18, 32]} />
                                <meshPhysicalMaterial {...materialProps} />
                        </mesh>
                    </group>
                )}
            </group>
          )}

          {/* NATIVE MENSWEAR (Senator, Kaftan) */}
          {isSenator && (
            <group>
               {/* Neck */}
               <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[0.08, 0.085, 0.15, 32]} />
                  <primitive object={skinMaterial} />
               </mesh>
               
               {/* Collar */}
               <mesh position={[0, 1.44, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[0.09, 0.09, 0.02, 32, 1, true]} />
                  <meshPhysicalMaterial {...materialProps} side={THREE.DoubleSide} />
               </mesh>

               {/* Main Body (Torso) */}
               <RoundedBox 
                   args={[0.50, bodyHeight, 0.24]} 
                   position={[0, bodyYPos, 0]}
                   radius={0.05} 
                   smoothness={8} 
                   castShadow 
                   receiveShadow
                >
                 <meshPhysicalMaterial {...materialProps} />
               </RoundedBox>

               {/* Shoulders */}
               <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.51, 0.12, 0.25]} />
                  <meshPhysicalMaterial {...materialProps} />
               </mesh>
               
               {/* Pocket Detail (Only Senator/Short) */}
               {!isKaftan && (
                 <mesh position={[0, 1.35, -0.126]} castShadow>
                     <boxGeometry args={[0.51, 0.005, 0.02]} />
                     <meshStandardMaterial color="#000" opacity={0.2} transparent />
                 </mesh>
               )}

               {/* Placket/Buttons */}
               <mesh position={[0, 1.15, 0.125]} castShadow receiveShadow>
                  <boxGeometry args={[0.04, 0.55, 0.015]} />
                  <primitive object={placketMaterial} />
               </mesh>

               {/* Pocket Mesh */}
               <mesh position={[0.14, 1.15, 0.122]} castShadow receiveShadow>
                   <boxGeometry args={[0.11, 0.12, 0.01]} />
                   <meshPhysicalMaterial {...materialProps} />
               </mesh>

               {/* Left Arm */}
               <group position={[-0.52, 1.35, 0]} rotation={[0, 0, tPoseRotation]}>
                  <mesh castShadow receiveShadow>
                      <cylinderGeometry args={[0.09, 0.08, armLength, 32]} />
                      <meshPhysicalMaterial {...materialProps} />
                  </mesh>
                  <mesh position={[0, armOffset - (armLength/2) - 0.15, 0]} castShadow receiveShadow>
                     <cylinderGeometry args={[0.045, 0.04, isShortSleeve ? 0.6 : 0.3, 32]} />
                     <primitive object={skinMaterial} />
                  </mesh>
               </group>
               
               {/* Right Arm */}
               <group position={[0.52, 1.35, 0]} rotation={[0, 0, -tPoseRotation]}>
                   <mesh castShadow receiveShadow>
                      <cylinderGeometry args={[0.09, 0.08, armLength, 32]} />
                      <meshPhysicalMaterial {...materialProps} />
                  </mesh>
                  <mesh position={[0, armOffset - (armLength/2) - 0.15, 0]} castShadow receiveShadow>
                     <cylinderGeometry args={[0.045, 0.04, isShortSleeve ? 0.6 : 0.3, 32]} />
                     <primitive object={skinMaterial} />
                  </mesh>
               </group>

               {/* Pants/Legs (If not Kaftan) */}
               {!isKaftan && (
                 <group position={[0, -0.5, 0]}>
                     <mesh position={[0, 0.6, 0]}>
                         <boxGeometry args={[0.42, 0.4, 0.22]} />
                         <meshPhysicalMaterial {...materialProps} />
                     </mesh>
                     <mesh position={[-0.11, -0.1, 0]} castShadow receiveShadow>
                        <cylinderGeometry args={[0.115, 0.085, 1.6, 32]} />
                        <meshPhysicalMaterial {...materialProps} />
                     </mesh>
                     <mesh position={[0.11, -0.1, 0]} castShadow receiveShadow>
                        <cylinderGeometry args={[0.115, 0.085, 1.6, 32]} />
                        <meshPhysicalMaterial {...materialProps} />
                     </mesh>
                 </group>
               )}

               {/* Shoes */}
               <group position={[0, isKaftan ? -0.8 : -1.38, 0.08]}>
                   <mesh position={[-0.11, 0, 0]} castShadow receiveShadow>
                        <boxGeometry args={[0.09, 0.05, 0.24]} />
                        <primitive object={skinMaterial} />
                   </mesh>
                   <mesh position={[0.11, 0, 0]} castShadow receiveShadow>
                        <boxGeometry args={[0.09, 0.05, 0.24]} />
                        <primitive object={skinMaterial} />
                   </mesh>
               </group>
            </group>
          )}

          {/* ENGLISH FORMAL SUIT / TUXEDO */}
          {isSuit && (
            <group>
                {/* Neck */}
               <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[0.08, 0.085, 0.15, 32]} />
                  <primitive object={skinMaterial} />
               </mesh>

               {/* Shirt Collar */}
               <mesh position={[0, 1.44, 0.01]} castShadow receiveShadow>
                  <cylinderGeometry args={[0.085, 0.09, 0.04, 32, 1, true]} />
                  <primitive object={whiteMaterial} />
               </mesh>

               {/* Shirt Body (Visible at V-neck) */}
               <mesh position={[0, 1.1, 0.11]} castShadow receiveShadow rotation={[0,0,0]}>
                  <boxGeometry args={[0.2, 0.6, 0.05]} />
                  <primitive object={whiteMaterial} />
               </mesh>

               {/* Bowtie (If Tuxedo) or Tie (If Suit) */}
               {isTuxedo ? (
                   <mesh position={[0, 1.40, 0.14]} castShadow receiveShadow>
                       <boxGeometry args={[0.12, 0.04, 0.02]} />
                       <primitive object={blackMaterial} />
                   </mesh>
               ) : (
                   <mesh position={[0, 1.25, 0.14]} castShadow receiveShadow>
                       <boxGeometry args={[0.06, 0.35, 0.01]} />
                       <meshStandardMaterial color="#800000" />
                   </mesh>
               )}

               {/* Jacket Torso (Open Front) */}
               <group>
                   {/* Left Panel */}
                   <RoundedBox args={[0.26, 0.8, 0.26]} position={[-0.14, 1.05, 0]} radius={0.02} smoothness={4} castShadow receiveShadow>
                       <meshPhysicalMaterial {...materialProps} />
                   </RoundedBox>
                   {/* Right Panel */}
                   <RoundedBox args={[0.26, 0.8, 0.26]} position={[0.14, 1.05, 0]} radius={0.02} smoothness={4} castShadow receiveShadow>
                       <meshPhysicalMaterial {...materialProps} />
                   </RoundedBox>
                   {/* Back Panel */}
                   <RoundedBox args={[0.52, 0.8, 0.1]} position={[0, 1.05, -0.08]} radius={0.02} smoothness={4} castShadow receiveShadow>
                       <meshPhysicalMaterial {...materialProps} />
                   </RoundedBox>
               </group>

               {/* Lapels */}
               <mesh position={[-0.1, 1.2, 0.135]} rotation={[0, 0, -0.2]} castShadow>
                   <boxGeometry args={[0.08, 0.4, 0.01]} />
                   {isTuxedo ? <primitive object={satinMaterial} /> : <meshPhysicalMaterial {...materialProps} />}
               </mesh>
               <mesh position={[0.1, 1.2, 0.135]} rotation={[0, 0, 0.2]} castShadow>
                   <boxGeometry args={[0.08, 0.4, 0.01]} />
                   {isTuxedo ? <primitive object={satinMaterial} /> : <meshPhysicalMaterial {...materialProps} />}
               </mesh>

               {/* Shoulders */}
               <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.54, 0.14, 0.28]} />
                  <meshPhysicalMaterial {...materialProps} />
               </mesh>

               {/* Arms */}
               <group position={[-0.54, 1.35, 0]} rotation={[0, 0, 1.5]}>
                  <mesh castShadow receiveShadow>
                      <cylinderGeometry args={[0.1, 0.09, 0.62, 32]} />
                      <meshPhysicalMaterial {...materialProps} />
                  </mesh>
                  <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
                     <cylinderGeometry args={[0.045, 0.04, 0.3, 32]} />
                     <primitive object={skinMaterial} />
                  </mesh>
               </group>
               <group position={[0.54, 1.35, 0]} rotation={[0, 0, -1.5]}>
                   <mesh castShadow receiveShadow>
                      <cylinderGeometry args={[0.1, 0.09, 0.62, 32]} />
                      <meshPhysicalMaterial {...materialProps} />
                  </mesh>
                  <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
                     <cylinderGeometry args={[0.045, 0.04, 0.3, 32]} />
                     <primitive object={skinMaterial} />
                  </mesh>
               </group>

               {/* Trousers */}
               <group position={[0, -0.5, 0]}>
                     <mesh position={[0, 0.6, 0]}>
                         <boxGeometry args={[0.42, 0.4, 0.22]} />
                         <meshPhysicalMaterial {...materialProps} />
                     </mesh>
                     <mesh position={[-0.11, -0.1, 0]} castShadow receiveShadow>
                        <cylinderGeometry args={[0.115, 0.085, 1.6, 32]} />
                        <meshPhysicalMaterial {...materialProps} />
                     </mesh>
                     <mesh position={[0.11, -0.1, 0]} castShadow receiveShadow>
                        <cylinderGeometry args={[0.115, 0.085, 1.6, 32]} />
                        <meshPhysicalMaterial {...materialProps} />
                     </mesh>
               </group>

               {/* Shoes */}
               <group position={[0, -1.38, 0.08]}>
                   <mesh position={[-0.11, 0, 0]} castShadow receiveShadow>
                        <boxGeometry args={[0.09, 0.05, 0.24]} />
                        <primitive object={blackMaterial} />
                   </mesh>
                   <mesh position={[0.11, 0, 0]} castShadow receiveShadow>
                        <boxGeometry args={[0.09, 0.05, 0.24]} />
                        <primitive object={blackMaterial} />
                   </mesh>
               </group>
            </group>
          )}

          {/* DRESSES / GOWNS */}
          {isGown && (
              <group>
                  {/* Neck/Head */}
                  <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.07, 0.075, 0.15, 32]} />
                    <primitive object={skinMaterial} />
                  </mesh>

                  {/* Bodice */}
                  <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
                      <cylinderGeometry args={[0.18, 0.14, 0.6, 32]} />
                      <meshPhysicalMaterial {...materialProps} />
                  </mesh>

                  {/* Arms */}
                  {isCocktail ? (
                      // Sleeveless / Cap sleeves
                      <group>
                          <mesh position={[-0.25, 1.35, 0]} rotation={[0,0,0.5]}>
                              <cylinderGeometry args={[0.05, 0.04, 0.7, 32]} />
                              <primitive object={skinMaterial} />
                          </mesh>
                          <mesh position={[0.25, 1.35, 0]} rotation={[0,0,-0.5]}>
                              <cylinderGeometry args={[0.05, 0.04, 0.7, 32]} />
                              <primitive object={skinMaterial} />
                          </mesh>
                      </group>
                  ) : (
                      // Long Sleeves
                      <group>
                        <group position={[-0.22, 1.35, 0]} rotation={[0, 0, 1.2]}>
                            <mesh castShadow receiveShadow>
                                <cylinderGeometry args={[0.06, 0.05, 0.55, 32]} />
                                <meshPhysicalMaterial {...materialProps} />
                            </mesh>
                            <mesh position={[0, -0.4, 0]}>
                                <cylinderGeometry args={[0.04, 0.03, 0.25, 32]} />
                                <primitive object={skinMaterial} />
                            </mesh>
                        </group>
                        <group position={[0.22, 1.35, 0]} rotation={[0, 0, -1.2]}>
                            <mesh castShadow receiveShadow>
                                <cylinderGeometry args={[0.06, 0.05, 0.55, 32]} />
                                <meshPhysicalMaterial {...materialProps} />
                            </mesh>
                            <mesh position={[0, -0.4, 0]}>
                                <cylinderGeometry args={[0.04, 0.03, 0.25, 32]} />
                                <primitive object={skinMaterial} />
                            </mesh>
                        </group>
                      </group>
                  )}

                  {/* Skirt */}
                  {isCocktail ? (
                      // Shorter, less flare
                      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
                          <cylinderGeometry args={[0.14, 0.35, 1.0, 32]} />
                          <meshPhysicalMaterial {...materialProps} />
                      </mesh>
                  ) : (
                      // Long, mermaid or A-line flare
                      <group position={[0, 0, 0]}>
                          <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
                              <cylinderGeometry args={[0.14, 0.25, 1.0, 32]} />
                              <meshPhysicalMaterial {...materialProps} />
                          </mesh>
                          <mesh position={[0, -0.6, 0]} castShadow receiveShadow>
                              <coneGeometry args={[0.6, 1.2, 64, 1, true]} />
                              <meshPhysicalMaterial {...materialProps} side={THREE.DoubleSide} />
                          </mesh>
                      </group>
                  )}

                  {/* Legs/Shoes (Visible if Cocktail) */}
                  {isCocktail && (
                      <group position={[0, -0.5, 0]}>
                          <mesh position={[-0.1, 0, 0]}>
                              <cylinderGeometry args={[0.05, 0.04, 0.8, 32]} />
                              <primitive object={skinMaterial} />
                          </mesh>
                          <mesh position={[0.1, 0, 0]}>
                              <cylinderGeometry args={[0.05, 0.04, 0.8, 32]} />
                              <primitive object={skinMaterial} />
                          </mesh>
                          {/* Heels */}
                          <mesh position={[-0.1, -0.42, 0.05]}>
                              <boxGeometry args={[0.06, 0.05, 0.15]} />
                              <primitive object={blackMaterial} />
                          </mesh>
                          <mesh position={[0.1, -0.42, 0.05]}>
                              <boxGeometry args={[0.06, 0.05, 0.15]} />
                              <primitive object={blackMaterial} />
                          </mesh>
                      </group>
                  )}
              </group>
          )}

          {/* AGBADA (Already existing logic) */}
          {isAgbada && (
             <group>
                <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
                   <cylinderGeometry args={[0.09, 0.09, 0.2, 32]} />
                   <primitive object={skinMaterial} />
                </mesh>

                <RoundedBox args={[0.7, 2.0, 0.3]} position={[0, 0.7, 0]} radius={0.1} smoothness={8} castShadow receiveShadow>
                   <meshPhysicalMaterial {...materialProps} />
                </RoundedBox>

                <group position={[0, 0.9, 0]}>
                    <mesh castShadow receiveShadow rotation={[0,0,0]}>
                        <boxGeometry args={[1.8, 1.6, 0.1]} />
                        <meshPhysicalMaterial {...materialProps} />
                    </mesh>
                </group>

                <mesh position={[0, 1.0, 0.16]} castShadow receiveShadow>
                   <boxGeometry args={[0.5, 0.8, 0.02]} />
                   <primitive object={embroideryMaterial} />
                </mesh>

                <mesh position={[0, 1.3, 0]} rotation={[0, 0, 1.57]} castShadow receiveShadow>
                    <cylinderGeometry args={[0.11, 0.11, 1.7, 32]} />
                    <meshPhysicalMaterial {...materialProps} color="#f0f0f0" map={null} /> 
                </mesh>

                <group position={[0, -0.6, 0]}>
                   <mesh position={[-0.15, 0, 0]} castShadow receiveShadow>
                      <cylinderGeometry args={[0.12, 0.1, 0.8, 32]} />
                      <meshPhysicalMaterial {...materialProps} />
                   </mesh>
                   <mesh position={[0.15, 0, 0]} castShadow receiveShadow>
                      <cylinderGeometry args={[0.12, 0.1, 0.8, 32]} />
                      <meshPhysicalMaterial {...materialProps} />
                   </mesh>
               </group>

               <group position={[0, -1.05, 0.05]}>
                   <mesh position={[-0.15, 0, 0]} castShadow receiveShadow>
                      <boxGeometry args={[0.14, 0.1, 0.3]} />
                      <primitive object={blackMaterial} />
                   </mesh>
                   <mesh position={[0.15, 0, 0]} castShadow receiveShadow>
                      <boxGeometry args={[0.14, 0.1, 0.3]} />
                      <primitive object={blackMaterial} />
                   </mesh>
               </group>
             </group>
          )}

      </Center>
    </group>
  );
};

// Error Boundary for Model Loading
class ModelErrorBoundary extends Component<{ fallback: ReactNode, children: ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: any) {
    console.error("3D Model Error detected:", error);
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ThreeDViewerProps {
  textureUrl: string;
  styleType?: string;
}

const ThreeDViewer: React.FC<ThreeDViewerProps> = ({ textureUrl, styleType = 'senator' }) => {
  const controlsRef = useRef<any>(null);

  const handlePan = (direction: 'up' | 'down') => {
    if (controlsRef.current) {
      const step = 0.5;
      controlsRef.current.target.y += direction === 'up' ? step : -step;
      controlsRef.current.update();
    }
  };

  const handleReset = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div className="w-full h-full bg-gray-100 relative overflow-hidden group touch-none">
      <div className="absolute right-4 top-24 md:top-1/2 md:-translate-y-1/2 z-20 flex flex-col gap-2 bg-white/80 backdrop-blur-sm p-1.5 rounded-lg shadow-sm border border-white/40">
        <button 
          onClick={() => handlePan('up')}
          className="p-2 rounded-md hover:bg-white bg-white/50 text-gray-700 transition-colors shadow-sm"
          title="Pan Up"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        <button 
          onClick={handleReset}
          className="p-2 rounded-md hover:bg-white bg-white/50 text-gray-700 transition-colors shadow-sm"
          title="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button 
          onClick={() => handlePan('down')}
          className="p-2 rounded-md hover:bg-white bg-white/50 text-gray-700 transition-colors shadow-sm"
          title="Pan Down"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      <div className="absolute top-4 right-4 z-20 bg-black/70 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm hidden md:block">
         {USE_EXTERNAL_MODELS ? 'IMPORT MODE' : 'GENERATED MODE'}
      </div>
      
      <Canvas shadows dpr={[1, 2]} camera={{ fov: 45, position: [0, 0.5, 4.5] }}>
        <color attach="background" args={['#f5f5f5']} />
        
        {/* Fix: Set environment to null to prevent external HDR fetch errors */}
        <ModelErrorBoundary fallback={
            <mesh>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#ccc" />
                <group position={[0, 1.2, 0]}>
                    {/* Visual indicator of error inside 3D scene */}
                    <mesh>
                       <sphereGeometry args={[0.2]} />
                       <meshBasicMaterial color="red" />
                    </mesh>
                </group>
            </mesh>
        }>
            <Stage 
                intensity={0.6} 
                adjustCamera={false}
                shadows={false}
                environment={null}
            >
                <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2} floatingRange={[-0.1, 0.1]}>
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

        {/* Custom Lighting Rig (Replaces external HDR environment) */}
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 5, 5]} intensity={2} castShadow />
        <directionalLight position={[-5, 5, -5]} intensity={1} />
        <directionalLight position={[0, -2, 2]} intensity={0.5} color="#fff" />

        <ContactShadows 
            position={[0, -1.8, 0]} 
            opacity={0.4} 
            scale={10} 
            blur={2.5} 
            far={1.6}
        />

        <OrbitControls 
          ref={controlsRef}
          minPolarAngle={0} 
          maxPolarAngle={Math.PI / 1.5}
          enableZoom={true}
          enablePan={true}
          panSpeed={0.8}
          autoRotate
          autoRotateSpeed={0.5}
          makeDefault
        />
      </Canvas>
      
      {/* Fallback overlay UI in case of error, though React Error Boundary catches mostly render phase */}
    </div>
  );
};

export default ThreeDViewer;