import * as THREE from 'three';

type Axis = 'x' | 'y' | 'z';

interface SlicePlaneProps {
  innerVariable: Axis;
  sliceValue: number;
  bounds: { min: [number, number, number]; max: [number, number, number] };
}

function SlicePlane({ innerVariable, sliceValue, bounds }: SlicePlaneProps) {
  console.log('[SlicePlane] render', { innerVariable, sliceValue, bounds });
  const sizeX = Math.max(0.2, bounds.max[0] - bounds.min[0]);
  const sizeY = Math.max(0.2, bounds.max[1] - bounds.min[1]);
  const sizeZ = Math.max(0.2, bounds.max[2] - bounds.min[2]);

  const center = new THREE.Vector3(
    (bounds.min[0] + bounds.max[0]) / 2,
    (bounds.min[1] + bounds.max[1]) / 2,
    (bounds.min[2] + bounds.max[2]) / 2
  );

  let planeArgs: [number, number] = [sizeY * 1.05, sizeZ * 1.05];
  let rotation: [number, number, number] = [0, 0, 0];
  let position: [number, number, number] = [sliceValue, center.y, center.z];

  if (innerVariable === 'y') {
    planeArgs = [sizeX * 1.05, sizeZ * 1.05];
    rotation = [Math.PI / 2, 0, 0];
    position = [center.x, sliceValue, center.z];
  } else if (innerVariable === 'z') {
    planeArgs = [sizeX * 1.05, sizeY * 1.05];
    rotation = [0, 0, 0];
    position = [center.x, center.y, sliceValue];
  } else {
    planeArgs = [sizeY * 1.05, sizeZ * 1.05];
    rotation = [0, Math.PI / 2, 0];
    position = [sliceValue, center.y, center.z];
  }

  return (
    <group>
      <mesh position={position} rotation={rotation} renderOrder={40}>
        <planeGeometry args={planeArgs} />
        <meshBasicMaterial color="#ec4899" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <lineSegments position={position} rotation={rotation} renderOrder={41}>
        <edgesGeometry args={[new THREE.PlaneGeometry(planeArgs[0], planeArgs[1])]} />
        <lineBasicMaterial color="#be185d" transparent opacity={0.95} depthTest={false} />
      </lineSegments>
    </group>
  );
}

export default SlicePlane;
