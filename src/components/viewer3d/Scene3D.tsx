import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useRef, useEffect, useMemo } from 'react';
import GeometryRenderer from './GeometryRenderer';
import CoordinateAxes from './CoordinateAxes';
import ProjectionPlanes from './ProjectionPlanes';
import CameraController from './CameraController';
import SceneOverlay from './SceneOverlay';
import SlicePlane from './SlicePlane';
import CrossSectionMesh from './CrossSectionMesh';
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
  const sectionMode = useAppStore((s) => s.sectionMode);
  const sliceValue = useAppStore((s) => s.sliceValue);
  const sliceRange = useAppStore((s) => s.sliceRange);
  const variableOrder = useAppStore((s) => s.variableOrder);
  const controlsRef = useRef<any>(null);

  const innerVariable = (variableOrder[0] === 'x' || variableOrder[0] === 'y' || variableOrder[0] === 'z') ? variableOrder[0] : 'z';
  const bounds = useMemo(() => {
    const min = Number.isFinite(sliceRange.min) ? sliceRange.min : -1;
    const max = Number.isFinite(sliceRange.max) && sliceRange.max > min ? sliceRange.max : 1;
    return { min: [min, min, min] as [number, number, number], max: [max, max, max] as [number, number, number] };
  }, [sliceRange]);

  useEffect(() => {
    if (sectionMode === 'section') {
      console.log('[Scene3D] section mode active', { innerVariable, sliceValue, bounds });
    }
  }, [sectionMode, innerVariable, sliceValue, bounds]);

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
        {parsedIntegral && sectionMode === 'section' && (
          <>
            <SlicePlane innerVariable={innerVariable} sliceValue={sliceValue} bounds={bounds} />
            <CrossSectionMesh innerVariable={innerVariable} sliceValue={sliceValue} bounds={bounds} />
          </>
        )}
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
        // 保持三维视角可拖动：左键拖动默认就是 OrbitControls 的旋转操作。
        // 为什么这里不再根据 cameraMode 关闭旋转：因为用户需要随时手动调整观察角度，
        // 同时保留原本的自动旋转/高亮逻辑，二者互不冲突。
        enableRotate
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
