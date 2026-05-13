import { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { generateIntegralRegionGeometry } from '../../utils/geometryGenerator';

// 高亮标识到面索引的映射
// Face 0: outer-min, Face 1: outer-max
// Face 2: middle-lower, Face 3: middle-upper
// Face 4: inner-lower, Face 5: inner-upper
const HIGHLIGHT_TO_FACE: Record<string, number[]> = {
  'outer-boundary': [0, 1],
  'z-axis': [],
  'z-bounds': [4, 5],
  'xy-plane': [4, 5],
  'y-bounds': [2, 3],
  'x-axis': [],
  'x-bounds': [0, 1],
  'yz-plane': [0, 1],
  'xz-plane': [2, 3],
};

const DEFAULT_COLOR = '#60a5fa';
const DEFAULT_WIRE_COLOR = '#334155';
const HIGHLIGHT_SURFACE_COLORS = [
  '#f59e0b', // outer-min - 琥珀
  '#ef4444', // outer-max - 红
  '#22c55e', // middle-lower - 绿
  '#ec4899', // middle-upper - 粉
  '#6366f1', // inner-lower - 靛蓝
  '#14b8a6', // inner-upper - 青
];
const HIGHLIGHT_WIRE_COLOR = '#f59e0b';

function GeometryRenderer() {
  const groupRef = useRef<THREE.Group>(null);
  const parsedIntegral = useAppStore((s) => s.parsedIntegral);
  const highlightObjects = useAppStore((s) => s.highlightObjects);
  const sectionMode = useAppStore((s) => s.sectionMode);
  const sliceValue = useAppStore((s) => s.sliceValue);
  const variableOrder = useAppStore((s) => s.variableOrder);

  const innerVariable = (variableOrder[0] === 'x' || variableOrder[0] === 'y' || variableOrder[0] === 'z') ? variableOrder[0] : 'z';

  const faceGeometries = useMemo(() => {
    if (!parsedIntegral) return null;
    try {
      return generateIntegralRegionGeometry(parsedIntegral, { resolution: 16 });
    } catch (e) {
      console.error('[GeometryRenderer] Failed to generate geometry:', e);
      return null;
    }
  }, [parsedIntegral]);

  // 清理旧几何体
  useEffect(() => {
    return () => {
      if (groupRef.current) {
        groupRef.current.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
            child.geometry?.dispose();
            (child.material as THREE.Material).dispose();
          }
        });
        groupRef.current.clear();
      }
    };
  }, [faceGeometries]);

  // 渲染面
  useEffect(() => {
    if (!faceGeometries || !groupRef.current) return;
    const group = groupRef.current;
    group.clear();

    const highlightedFaces = new Set<number>();
    for (const key of highlightObjects) {
      const faces = HIGHLIGHT_TO_FACE[key];
      if (faces) faces.forEach((f) => highlightedFaces.add(f));
    }

    const hasHighlight = highlightObjects.length > 0;
    const anyFaceHighlighted = highlightedFaces.size > 0;

    faceGeometries.faces.forEach((faceGeom, index) => {
      const isHighlighted = highlightedFaces.has(index);
      const shouldHighlight = hasHighlight && (anyFaceHighlighted ? isHighlighted : true);

      const vertices = faceGeom.surface.getAttribute('position');
      let sectionHit = false;
      if (sectionMode === 'section' && vertices) {
        for (let i = 0; i < vertices.count; i += 1) {
          const x = vertices.getX(i);
          const y = vertices.getY(i);
          const z = vertices.getZ(i);
          const axisVal = innerVariable === 'x' ? x : innerVariable === 'y' ? y : z;
          if (Math.abs(axisVal - sliceValue) < 0.06) {
            sectionHit = true;
            break;
          }
        }
      }

      const surfMat = new THREE.MeshPhysicalMaterial({
        color: sectionHit ? '#f43f5e' : (shouldHighlight ? HIGHLIGHT_SURFACE_COLORS[index] : DEFAULT_COLOR),
        transparent: true,
        opacity: sectionHit ? 0.65 : (shouldHighlight ? 0.5 : 0.25),
        side: THREE.DoubleSide,
        depthWrite: false,
        emissive: sectionHit ? '#f43f5e' : (shouldHighlight ? HIGHLIGHT_SURFACE_COLORS[index] : '#000000'),
        emissiveIntensity: sectionHit ? 0.35 : (shouldHighlight ? 0.2 : 0),
      });
      const surfObj = new THREE.Mesh(faceGeom.surface, surfMat);
      group.add(surfObj);

      const wireMat = new THREE.LineBasicMaterial({
        color: shouldHighlight ? HIGHLIGHT_WIRE_COLOR : DEFAULT_WIRE_COLOR,
        transparent: true,
        opacity: shouldHighlight ? 1 : 0.7,
      });
      const wireObj = new THREE.LineSegments(faceGeom.wireframe, wireMat);
      group.add(wireObj);
    });
  }, [faceGeometries, highlightObjects, sectionMode, sliceValue, innerVariable]);

  if (!parsedIntegral) return null;

  return <group ref={groupRef} />;
}

export default GeometryRenderer;
