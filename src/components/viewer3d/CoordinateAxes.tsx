import { Text } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

const AXIS_LENGTH = 1.5;

function AxisLine({ end, color }: { end: [number, number, number]; color: string }) {
  const geometry = useMemo(() => {
    const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...end)];
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [end]);

  return (
    <primitive object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color }))} />
  );
}

function CoordinateAxes() {
  return (
    <group>
      <AxisLine end={[AXIS_LENGTH, 0, 0]} color="#ef4444" />
      <AxisLine end={[0, AXIS_LENGTH, 0]} color="#22c55e" />
      <AxisLine end={[0, 0, AXIS_LENGTH]} color="#3b82f6" />

      <Text position={[AXIS_LENGTH + 0.1, 0, 0]} fontSize={0.12} color="#ef4444">
        x
      </Text>
      <Text position={[0, AXIS_LENGTH + 0.1, 0]} fontSize={0.12} color="#22c55e">
        y
      </Text>
      <Text position={[0, 0, AXIS_LENGTH + 0.1]} fontSize={0.12} color="#3b82f6">
        z
      </Text>

      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.02, 16, 16]} />
        <meshBasicMaterial color="#333" />
      </mesh>
    </group>
  );
}

export default CoordinateAxes;
