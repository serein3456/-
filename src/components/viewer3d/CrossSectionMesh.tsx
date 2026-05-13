import { useMemo } from 'react';
import * as THREE from 'three';

type Axis = 'x' | 'y' | 'z';

interface CrossSectionMeshProps {
  innerVariable: Axis;
  sliceValue: number;
  bounds: { min: [number, number, number]; max: [number, number, number] };
}

function pointInsideApprox(x: number, y: number, z: number, bounds: { min: [number, number, number]; max: [number, number, number] }) {
  return x >= bounds.min[0] && x <= bounds.max[0] && y >= bounds.min[1] && y <= bounds.max[1] && z >= bounds.min[2] && z <= bounds.max[2];
}

function CrossSectionMesh({ innerVariable, sliceValue, bounds }: CrossSectionMeshProps) {
  const geometry = useMemo(() => {
    const nx = 64;
    const ny = 64;

    const geom = new THREE.BufferGeometry();
    const positions: number[] = [];
    const indices: number[] = [];

    const min = bounds.min;
    const max = bounds.max;

    const uMin = innerVariable === 'x' ? min[1] : min[0];
    const uMax = innerVariable === 'x' ? max[1] : max[0];
    const vMin = innerVariable === 'z' ? min[1] : min[2];
    const vMax = innerVariable === 'z' ? max[1] : max[2];

    const du = (uMax - uMin) / nx;
    const dv = (vMax - vMin) / ny;

    let vertexOffset = 0;

    for (let i = 0; i < nx; i += 1) {
      for (let j = 0; j < ny; j += 1) {
        const u0 = uMin + i * du;
        const u1 = uMin + (i + 1) * du;
        const v0 = vMin + j * dv;
        const v1 = vMin + (j + 1) * dv;

        let p00: [number, number, number];
        let p10: [number, number, number];
        let p01: [number, number, number];
        let p11: [number, number, number];

        if (innerVariable === 'x') {
          p00 = [sliceValue, u0, v0];
          p10 = [sliceValue, u1, v0];
          p01 = [sliceValue, u0, v1];
          p11 = [sliceValue, u1, v1];
        } else if (innerVariable === 'y') {
          p00 = [u0, sliceValue, v0];
          p10 = [u1, sliceValue, v0];
          p01 = [u0, sliceValue, v1];
          p11 = [u1, sliceValue, v1];
        } else {
          p00 = [u0, v0, sliceValue];
          p10 = [u1, v0, sliceValue];
          p01 = [u0, v1, sliceValue];
          p11 = [u1, v1, sliceValue];
        }

        const inside = pointInsideApprox(p00[0], p00[1], p00[2], bounds)
          || pointInsideApprox(p10[0], p10[1], p10[2], bounds)
          || pointInsideApprox(p01[0], p01[1], p01[2], bounds)
          || pointInsideApprox(p11[0], p11[1], p11[2], bounds);

        if (!inside) continue;

        positions.push(...p00, ...p10, ...p01, ...p11);
        indices.push(vertexOffset, vertexOffset + 1, vertexOffset + 2, vertexOffset + 1, vertexOffset + 3, vertexOffset + 2);
        vertexOffset += 4;
      }
    }

    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }, [innerVariable, sliceValue, bounds]);

  if (!geometry.getAttribute('position') || geometry.getAttribute('position').count === 0) return null;

  return (
    <mesh geometry={geometry} renderOrder={45}>
      <meshBasicMaterial color="#22d3ee" transparent opacity={0.65} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

export default CrossSectionMesh;
