import { useMemo } from 'react';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { generateIntegralRegionGeometry } from '../../utils/geometryGenerator';

const PROJECTION_EPSILON = 0.01;

function ProjectionPlanes() {
  const activeProjection = useAppStore((s) => s.activeProjection);
  const highlightObjects = useAppStore((s) => s.highlightObjects);
  const parsedIntegral = useAppStore((s) => s.parsedIntegral);

  const projectedGeometry = useMemo(() => {
    if (!parsedIntegral || !activeProjection) return null;
    const generated = generateIntegralRegionGeometry(parsedIntegral, { resolution: 12 });
    if (!generated) return null;

    const axisMap: Record<'xy' | 'yz' | 'xz', { dropAxisIndex: 0 | 1 | 2; liftAxisIndex: 0 | 1 | 2 }> = {
      xy: { dropAxisIndex: 2, liftAxisIndex: 2 },
      yz: { dropAxisIndex: 0, liftAxisIndex: 0 },
      xz: { dropAxisIndex: 1, liftAxisIndex: 1 },
    };
    const { dropAxisIndex, liftAxisIndex } = axisMap[activeProjection as 'xy' | 'yz' | 'xz'];
    const liftSign = 1;

    const group = new THREE.Group();
    group.renderOrder = 20;

    for (const face of generated.faces) {
      const surfaceGeometry = face.surface.clone();
      const surfacePositions = surfaceGeometry.getAttribute('position');
      const temp = new THREE.Vector3();

      for (let i = 0; i < surfacePositions.count; i++) {
        temp.fromBufferAttribute(surfacePositions, i);
        temp.setComponent(dropAxisIndex, 0);
        temp.setComponent(liftAxisIndex, liftSign * PROJECTION_EPSILON);
        surfacePositions.setXYZ(i, temp.x, temp.y, temp.z);
      }
      surfacePositions.needsUpdate = true;
      surfaceGeometry.computeVertexNormals();

      const mesh = new THREE.Mesh(
        surfaceGeometry,
        new THREE.MeshBasicMaterial({
          color: '#60a5fa',
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
          depthWrite: false,
          depthTest: true,
        })
      );
      mesh.renderOrder = 20;
      group.add(mesh);

      const wireGeometry = face.wireframe.clone();
      const wirePositions = wireGeometry.getAttribute('position');
      for (let i = 0; i < wirePositions.count; i++) {
        temp.fromBufferAttribute(wirePositions, i);
        temp.setComponent(dropAxisIndex, 0);
        temp.setComponent(liftAxisIndex, liftSign * PROJECTION_EPSILON);
        wirePositions.setXYZ(i, temp.x, temp.y, temp.z);
      }
      wirePositions.needsUpdate = true;

      const lineMesh = new THREE.LineSegments(
        wireGeometry,
        new THREE.LineBasicMaterial({
          color: '#2563eb',
          transparent: true,
          opacity: 1,
          depthTest: false,
          depthWrite: false,
        })
      );
      lineMesh.renderOrder = 21;
      group.add(lineMesh);
    }

    return group;
  }, [activeProjection, parsedIntegral]);

  // 只有在投影法教学的第一步，或者需要显式高亮投影区域时才显示。
  if (!activeProjection && !highlightObjects.includes('projection-region')) return null;
  if (!projectedGeometry) return null;

  return <primitive object={projectedGeometry} />;
}

export default ProjectionPlanes;
