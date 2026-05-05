import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';

const PLANE_SIZE = 1.8;

function ProjectionPlanes() {
  const activeProjection = useAppStore((s) => s.activeProjection);

  if (!activeProjection) return null;

  const configs: Record<string, { rotation: [number, number, number]; position: [number, number, number]; color: string }> = {
    xy: { rotation: [0, 0, 0], position: [PLANE_SIZE / 2, PLANE_SIZE / 2, 0], color: '#3b82f6' },
    yz: { rotation: [0, Math.PI / 2, 0], position: [0, PLANE_SIZE / 2, PLANE_SIZE / 2], color: '#22c55e' },
    xz: { rotation: [-Math.PI / 2, 0, 0], position: [PLANE_SIZE / 2, 0, PLANE_SIZE / 2], color: '#f59e0b' },
  };

  const config = configs[activeProjection];
  if (!config) return null;

  return (
    <mesh rotation={config.rotation} position={config.position}>
      <planeGeometry args={[PLANE_SIZE, PLANE_SIZE]} />
      <meshBasicMaterial
        color={config.color}
        transparent
        opacity={0.08}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

export default ProjectionPlanes;
