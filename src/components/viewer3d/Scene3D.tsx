import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useRef, useEffect } from 'react';
import GeometryRenderer from './GeometryRenderer';
import CoordinateAxes from './CoordinateAxes';
import ProjectionPlanes from './ProjectionPlanes';
import CameraController from './CameraController';
import SceneOverlay from './SceneOverlay';
import { useAppStore } from '../../store/useAppStore';

function SceneFallback() {
  return (
    <mesh>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#94a3b8" wireframe />
    </mesh>
  );
}

const DEFAULT_TARGET: [number, number, number] = [0.5, 0.5, 0.5];

function Scene3DInner() {
  const parsedIntegral = useAppStore((s) => s.parsedIntegral);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const controlsRef = useRef<any>(null);

  // 监听复位事件
  useEffect(() => {
    const handler = () => {
      if (controlsRef.current) {
        controlsRef.current.reset();
      }
    };
    window.addEventListener('reset-camera', handler);
    return () => window.removeEventListener('reset-camera', handler);
  }, []);

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 5]} intensity={0.8} />
      <directionalLight position={[-3, -3, -3]} intensity={0.3} />

      <Suspense fallback={<SceneFallback />}>
        {parsedIntegral && <GeometryRenderer />}
        <CoordinateAxes />
        <ProjectionPlanes />
      </Suspense>

      <CameraController />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.1}
        minDistance={0.5}
        maxDistance={15}
        enablePan
        target={DEFAULT_TARGET}
        enableRotate={cameraMode !== 'highlight'}
      />
    </>
  );
}

function Scene3D() {
  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [2.5, 2.5, 2.5], fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: '#fafafa' }}
      >
        <Scene3DInner />
      </Canvas>

      <SceneOverlay />
    </div>
  );
}

export default Scene3D;
