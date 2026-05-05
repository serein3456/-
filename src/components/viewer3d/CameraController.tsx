import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';

const DEFAULT_POSITION = new THREE.Vector3(2.5, 2.5, 2.5);
const DEFAULT_TARGET = new THREE.Vector3(0.3, 0.3, 0.3);
const ROTATE_SPEED = 0.3; // rad/s

function CameraController() {
  const cameraMode = useAppStore((s) => s.cameraMode);
  const { camera } = useThree();
  const angleRef = useRef(0);

  // 记录初始角度（从当前位置推算）
  useEffect(() => {
    const dir = new THREE.Vector3().subVectors(camera.position, DEFAULT_TARGET);
    angleRef.current = Math.atan2(dir.x, dir.z);
  }, []);

  // rotate 模式下自动旋转
  useFrame((_, delta) => {
    if (cameraMode !== 'rotate') return;

    const radius = camera.position.distanceTo(DEFAULT_TARGET);
    angleRef.current += ROTATE_SPEED * delta;

    camera.position.x = DEFAULT_TARGET.x + radius * Math.sin(angleRef.current);
    camera.position.z = DEFAULT_TARGET.z + radius * Math.cos(angleRef.current);
    camera.lookAt(DEFAULT_TARGET);
  });

  return null;
}

/**
 * 一键复位相机（供外部调用，通过 store 触发）
 */
export function resetCameraToDefault() {
  const store = useAppStore.getState();
  // 切换到 highlight 模式（停止自动旋转）
  store.setCameraMode('highlight');
}

export { DEFAULT_POSITION, DEFAULT_TARGET };
export default CameraController;
