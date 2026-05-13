import { Billboard, Text } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

const AXIS_LENGTH = 1.5;

function AxisLine({ end, color }: { end: [number, number, number]; color: string }) {
  const geometry = useMemo(() => {
    const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...end)];
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [end]);

  return <primitive object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color }))} />;
}

function AxisLabel({ text, position, color }: { text: string; position: [number, number, number]; color: string }) {
  return (
    // 文字标签单独包一层 Billboard，这样它会始终朝向摄像机。
    // 为什么只包文字：坐标轴线条要留在三维空间里正常旋转，只有文字需要保持可读。
    <Billboard follow lockX={false} lockY={false} lockZ={false} position={position}>
      <Text fontSize={0.12} color={color}>
        {text}
      </Text>
    </Billboard>
  );
}

function CoordinateAxes() {
  return (
    <group>
      {/* 正半轴和负半轴长度保持一致，方便学生把它看成完整坐标系。 */}
      <AxisLine end={[AXIS_LENGTH, 0, 0]} color="#ef4444" />
      <AxisLine end={[-AXIS_LENGTH, 0, 0]} color="#ef4444" />
      <AxisLine end={[0, AXIS_LENGTH, 0]} color="#22c55e" />
      <AxisLine end={[0, -AXIS_LENGTH, 0]} color="#22c55e" />
      <AxisLine end={[0, 0, AXIS_LENGTH]} color="#3b82f6" />
      <AxisLine end={[0, 0, -AXIS_LENGTH]} color="#3b82f6" />

      {/* 只保留文字，不加箭头；文字始终朝向镜头，避免旋转时看不清。 */}
      <AxisLabel text="x" position={[AXIS_LENGTH + 0.1, 0, 0]} color="#ef4444" />
      <AxisLabel text="-x" position={[-AXIS_LENGTH - 0.18, 0, 0]} color="#ef4444" />
      <AxisLabel text="y" position={[0, AXIS_LENGTH + 0.1, 0]} color="#22c55e" />
      <AxisLabel text="-y" position={[0, -AXIS_LENGTH - 0.18, 0]} color="#22c55e" />
      <AxisLabel text="z" position={[0, 0, AXIS_LENGTH + 0.1]} color="#3b82f6" />
      <AxisLabel text="-z" position={[0, 0, -AXIS_LENGTH - 0.18]} color="#3b82f6" />

      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.02, 16, 16]} />
        <meshBasicMaterial color="#333" />
      </mesh>
    </group>
  );
}

export default CoordinateAxes;
