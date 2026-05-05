import * as THREE from 'three';
import type { ParsedIntegral } from '../store/types';
import { createEvaluator, safeEval } from './expressionEvaluator';

interface GeometryGenerationOptions {
  resolution?: number;
}

interface FaceGeometry {
  surface: THREE.BufferGeometry;
  wireframe: THREE.BufferGeometry;
  tag: string;
}

interface GeneratedGeometry {
  faces: FaceGeometry[];
  boundingBox: THREE.Box3;
}

/**
 * 从解析结果生成 3D 网格几何体（6 个面独立输出）
 */
export function generateIntegralRegionGeometry(
  parsed: ParsedIntegral,
  options: GeometryGenerationOptions = {}
): GeneratedGeometry | null {
  const resolution = options.resolution || 10;

  const vars = parsed.variables;
  const limits = parsed.limits;

  if (vars.length < 3) {
    console.error('[GeoGen] Need 3 variables');
    return null;
  }

  const outerLowerEval = createEvaluator(limits.outer.lower, vars);
  const outerUpperEval = createEvaluator(limits.outer.upper, vars);
  const middleLowerEval = createEvaluator(limits.middle.lower, vars);
  const middleUpperEval = createEvaluator(limits.middle.upper, vars);
  const innerLowerEval = createEvaluator(limits.inner.lower, vars);
  const innerUpperEval = createEvaluator(limits.inner.upper, vars);

  const outerMin = safeEval(outerLowerEval, {});
  const outerMax = safeEval(outerUpperEval, {});

  if (!isFinite(outerMin) || !isFinite(outerMax) || outerMin >= outerMax) {
    console.error('[GeoGen] Invalid outer bounds:', outerMin, outerMax);
    return null;
  }

  const steps = resolution;

  function makeVars(outerVal: number, middleVal: number, innerVal: number): Record<string, number> {
    return { [vars[0]]: outerVal, [vars[1]]: middleVal, [vars[2]]: innerVal };
  }

  function toXYZ(outerVal: number, middleVal: number, innerVal: number): [number, number, number] {
    const coord: Record<string, number> = { x: 0, y: 0, z: 0 };
    coord[vars[0]] = outerVal;
    coord[vars[1]] = middleVal;
    coord[vars[2]] = innerVal;
    return [coord.x, coord.y, coord.z];
  }

  function getMidLower(ov: number): number {
    return safeEval(middleLowerEval, makeVars(ov, 0, 0));
  }
  function getMidUpper(ov: number): number {
    return safeEval(middleUpperEval, makeVars(ov, 0, 0));
  }
  function getInLower(ov: number, mv: number): number {
    return safeEval(innerLowerEval, makeVars(ov, mv, 0));
  }
  function getInUpper(ov: number, mv: number): number {
    return safeEval(innerUpperEval, makeVars(ov, mv, 0));
  }

  // 生成单个面的几何体
  function buildFaceGeometry(
    vertices: number[],
    indices: number[]
  ): { surface: THREE.BufferGeometry; wireframe: THREE.BufferGeometry } {
    const surfaceGeom = new THREE.BufferGeometry();
    surfaceGeom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    surfaceGeom.setIndex(indices);
    surfaceGeom.computeVertexNormals();

    const edgesGeom = new THREE.EdgesGeometry(surfaceGeom, 15);
    const wirePositions = Array.from(edgesGeom.getAttribute('position').array);
    edgesGeom.dispose();

    const wireframeGeom = new THREE.BufferGeometry();
    wireframeGeom.setAttribute('position', new THREE.Float32BufferAttribute(wirePositions, 3));

    return { surface: surfaceGeom, wireframe: wireframeGeom };
  }

  // 辅助：在一个面上采样并生成四边形
  function sampleFace(
    quadFn: (addQuad: (p00: [number, number, number], p10: [number, number, number], p01: [number, number, number], p11: [number, number, number]) => void) => void
  ): { surface: THREE.BufferGeometry; wireframe: THREE.BufferGeometry } {
    const verts: number[] = [];
    const idxs: number[] = [];
    let offset = 0;

    function addQuad(
      p00: [number, number, number],
      p10: [number, number, number],
      p01: [number, number, number],
      p11: [number, number, number]
    ) {
      for (const p of [p00, p10, p01, p11]) {
        if (!isFinite(p[0]) || !isFinite(p[1]) || !isFinite(p[2])) return;
      }
      verts.push(...p00, ...p10, ...p01, ...p11);
      idxs.push(offset, offset + 1, offset + 2, offset + 1, offset + 3, offset + 2);
      offset += 4;
    }

    quadFn(addQuad);

    return buildFaceGeometry(verts, idxs);
  }

  // === 生成 6 个面 ===

  const faces: FaceGeometry[] = [];

  // Face 1: outer = outerMin
  const face1 = sampleFace((addQuad) => {
    const ov = outerMin;
    const ml = getMidLower(ov);
    const mu = getMidUpper(ov);
    if (!isFinite(ml) || !isFinite(mu) || ml >= mu) return;
    for (let j = 0; j < steps; j++) {
      for (let k = 0; k < steps; k++) {
        const mv0 = ml + (mu - ml) * (j / steps);
        const mv1 = ml + (mu - ml) * ((j + 1) / steps);
        const il0 = getInLower(ov, mv0), iu0 = getInUpper(ov, mv0);
        const il1 = getInLower(ov, mv1), iu1 = getInUpper(ov, mv1);
        if (!isFinite(il0) || !isFinite(iu0) || !isFinite(il1) || !isFinite(iu1)) continue;
        if (il0 >= iu0 || il1 >= iu1) continue;
        const iv00 = il0 + (iu0 - il0) * (k / steps);
        const iv01 = il0 + (iu0 - il0) * ((k + 1) / steps);
        const iv10 = il1 + (iu1 - il1) * (k / steps);
        const iv11 = il1 + (iu1 - il1) * ((k + 1) / steps);
        addQuad(toXYZ(ov, mv0, iv00), toXYZ(ov, mv1, iv10), toXYZ(ov, mv0, iv01), toXYZ(ov, mv1, iv11));
      }
    }
  });
  faces.push({ ...face1, tag: 'outer-min' });

  // Face 2: outer = outerMax
  const face2 = sampleFace((addQuad) => {
    const ov = outerMax;
    const ml = getMidLower(ov);
    const mu = getMidUpper(ov);
    if (!isFinite(ml) || !isFinite(mu) || ml >= mu) return;
    for (let j = 0; j < steps; j++) {
      for (let k = 0; k < steps; k++) {
        const mv0 = ml + (mu - ml) * (j / steps);
        const mv1 = ml + (mu - ml) * ((j + 1) / steps);
        const il0 = getInLower(ov, mv0), iu0 = getInUpper(ov, mv0);
        const il1 = getInLower(ov, mv1), iu1 = getInUpper(ov, mv1);
        if (!isFinite(il0) || !isFinite(iu0) || !isFinite(il1) || !isFinite(iu1)) continue;
        if (il0 >= iu0 || il1 >= iu1) continue;
        const iv00 = il0 + (iu0 - il0) * (k / steps);
        const iv01 = il0 + (iu0 - il0) * ((k + 1) / steps);
        const iv10 = il1 + (iu1 - il1) * (k / steps);
        const iv11 = il1 + (iu1 - il1) * ((k + 1) / steps);
        addQuad(toXYZ(ov, mv0, iv00), toXYZ(ov, mv0, iv01), toXYZ(ov, mv1, iv10), toXYZ(ov, mv1, iv11));
      }
    }
  });
  faces.push({ ...face2, tag: 'outer-max' });

  // Face 3: middle = midLower(outer)
  const face3 = sampleFace((addQuad) => {
    for (let i = 0; i < steps; i++) {
      for (let k = 0; k < steps; k++) {
        const ov0 = outerMin + (outerMax - outerMin) * (i / steps);
        const ov1 = outerMin + (outerMax - outerMin) * ((i + 1) / steps);
        const mv0 = getMidLower(ov0), mv1 = getMidLower(ov1);
        if (!isFinite(mv0) || !isFinite(mv1)) continue;
        const il0 = getInLower(ov0, mv0), iu0 = getInUpper(ov0, mv0);
        const il1 = getInLower(ov1, mv1), iu1 = getInUpper(ov1, mv1);
        if (!isFinite(il0) || !isFinite(iu0) || !isFinite(il1) || !isFinite(iu1)) continue;
        if (il0 >= iu0 || il1 >= iu1) continue;
        const iv00 = il0 + (iu0 - il0) * (k / steps);
        const iv01 = il0 + (iu0 - il0) * ((k + 1) / steps);
        const iv10 = il1 + (iu1 - il1) * (k / steps);
        const iv11 = il1 + (iu1 - il1) * ((k + 1) / steps);
        addQuad(toXYZ(ov0, mv0, iv00), toXYZ(ov1, mv1, iv10), toXYZ(ov0, mv0, iv01), toXYZ(ov1, mv1, iv11));
      }
    }
  });
  faces.push({ ...face3, tag: 'middle-lower' });

  // Face 4: middle = midUpper(outer)
  const face4 = sampleFace((addQuad) => {
    for (let i = 0; i < steps; i++) {
      for (let k = 0; k < steps; k++) {
        const ov0 = outerMin + (outerMax - outerMin) * (i / steps);
        const ov1 = outerMin + (outerMax - outerMin) * ((i + 1) / steps);
        const mv0 = getMidUpper(ov0), mv1 = getMidUpper(ov1);
        if (!isFinite(mv0) || !isFinite(mv1)) continue;
        const il0 = getInLower(ov0, mv0), iu0 = getInUpper(ov0, mv0);
        const il1 = getInLower(ov1, mv1), iu1 = getInUpper(ov1, mv1);
        if (!isFinite(il0) || !isFinite(iu0) || !isFinite(il1) || !isFinite(iu1)) continue;
        if (il0 >= iu0 || il1 >= iu1) continue;
        const iv00 = il0 + (iu0 - il0) * (k / steps);
        const iv01 = il0 + (iu0 - il0) * ((k + 1) / steps);
        const iv10 = il1 + (iu1 - il1) * (k / steps);
        const iv11 = il1 + (iu1 - il1) * ((k + 1) / steps);
        addQuad(toXYZ(ov0, mv0, iv00), toXYZ(ov0, mv0, iv01), toXYZ(ov1, mv1, iv10), toXYZ(ov1, mv1, iv11));
      }
    }
  });
  faces.push({ ...face4, tag: 'middle-upper' });

  // Face 5: inner = inLower(outer, middle)
  const face5 = sampleFace((addQuad) => {
    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < steps; j++) {
        const ov0 = outerMin + (outerMax - outerMin) * (i / steps);
        const ov1 = outerMin + (outerMax - outerMin) * ((i + 1) / steps);
        const ml0 = getMidLower(ov0), mu0 = getMidUpper(ov0);
        const ml1 = getMidLower(ov1), mu1 = getMidUpper(ov1);
        if (!isFinite(ml0) || !isFinite(mu0) || !isFinite(ml1) || !isFinite(mu1)) continue;
        if (ml0 >= mu0 || ml1 >= mu1) continue;
        const mv00 = ml0 + (mu0 - ml0) * (j / steps);
        const mv01 = ml0 + (mu0 - ml0) * ((j + 1) / steps);
        const mv10 = ml1 + (mu1 - ml1) * (j / steps);
        const mv11 = ml1 + (mu1 - ml1) * ((j + 1) / steps);
        const iv0 = getInLower(ov0, mv00), iv1 = getInLower(ov0, mv01);
        const iv2 = getInLower(ov1, mv10), iv3 = getInLower(ov1, mv11);
        if (!isFinite(iv0) || !isFinite(iv1) || !isFinite(iv2) || !isFinite(iv3)) continue;
        addQuad(toXYZ(ov0, mv00, iv0), toXYZ(ov1, mv10, iv2), toXYZ(ov0, mv01, iv1), toXYZ(ov1, mv11, iv3));
      }
    }
  });
  faces.push({ ...face5, tag: 'inner-lower' });

  // Face 6: inner = inUpper(outer, middle)
  const face6 = sampleFace((addQuad) => {
    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < steps; j++) {
        const ov0 = outerMin + (outerMax - outerMin) * (i / steps);
        const ov1 = outerMin + (outerMax - outerMin) * ((i + 1) / steps);
        const ml0 = getMidLower(ov0), mu0 = getMidUpper(ov0);
        const ml1 = getMidLower(ov1), mu1 = getMidUpper(ov1);
        if (!isFinite(ml0) || !isFinite(mu0) || !isFinite(ml1) || !isFinite(mu1)) continue;
        if (ml0 >= mu0 || ml1 >= mu1) continue;
        const mv00 = ml0 + (mu0 - ml0) * (j / steps);
        const mv01 = ml0 + (mu0 - ml0) * ((j + 1) / steps);
        const mv10 = ml1 + (mu1 - ml1) * (j / steps);
        const mv11 = ml1 + (mu1 - ml1) * ((j + 1) / steps);
        const iv0 = getInUpper(ov0, mv00), iv1 = getInUpper(ov0, mv01);
        const iv2 = getInUpper(ov1, mv10), iv3 = getInUpper(ov1, mv11);
        if (!isFinite(iv0) || !isFinite(iv1) || !isFinite(iv2) || !isFinite(iv3)) continue;
        addQuad(toXYZ(ov0, mv00, iv0), toXYZ(ov0, mv01, iv1), toXYZ(ov1, mv10, iv2), toXYZ(ov1, mv11, iv3));
      }
    }
  });
  faces.push({ ...face6, tag: 'inner-upper' });

  // 计算总包围框
  const box = new THREE.Box3();
  for (const face of faces) {
    face.surface.computeBoundingBox();
    if (face.surface.boundingBox) {
      box.union(face.surface.boundingBox);
    }
  }

  const totalVerts = faces.reduce((sum, f) => sum + (f.surface.getAttribute('position')?.count || 0), 0);
  console.log('[GeoGen] Faces:', faces.length, 'Total vertices:', totalVerts);

  if (totalVerts === 0) {
    console.error('[GeoGen] No valid geometry generated');
    return null;
  }

  return { faces, boundingBox: box };
}
