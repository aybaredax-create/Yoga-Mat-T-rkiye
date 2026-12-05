import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CatalogProduct, MatEndShape } from '../data/catalog';
import { buildProduct3D, BuiltProduct3D } from '../three/productBuilder';
import { detectSoftwareGl, setupVirtualPhotoStudio } from '../three/studioEngine';

interface Product3DViewerProps {
  product: CatalogProduct;
  selectedColorHex: string;
  endShape?: MatEndShape;
  onSelectColor?: (hex: string) => void;
  heightClass?: string;
}

const _targetLook = new THREE.Vector3(0, 0.16, 0);

const SPRING_ELASTIC_TYPES = new Set([
  'pilates-ring',
  'gym-ball',
  'fabric-glute-band',
  'mini-loop-band',
  'flat-band',
  'long-band',
  'band-set-5',
  'resistance-tube',
  'balance-pad',
]);

export const Product3DViewer: React.FC<Product3DViewerProps> = ({
  product,
  selectedColorHex,
  endShape = 'rect',
  heightClass = 'h-[420px] sm:h-[520px]',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [animActive, setAnimActive] = useState(false);

  const animTargetRef = useRef(0);
  const animCurrentRef = useRef(0);
  const builtRef = useRef<BuiltProduct3D | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const releaseTimeoutRef = useRef<number | null>(null);

  const isElasticSpring = SPRING_ELASTIC_TYPES.has(product.model3dType);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    animTargetRef.current = 0;
    animCurrentRef.current = 0;
    setAnimActive(false);

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    const disposeStudio = setupVirtualPhotoStudio(scene, renderer, isSoftwareGl);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 0.85;
    controls.maxDistance = 5.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.copy(_targetLook);

    const built = buildProduct3D(product, selectedColorHex, endShape);
    builtRef.current = built;
    scene.add(built.group);

    const d = built.recommendedDistance;
    camera.position.set(d * 0.68, d * 0.54, d * 0.88);
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    setIsReady(true);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsMore = false;

        if (Math.abs(animCurrentRef.current - animTargetRef.current) > 0.003) {
          animCurrentRef.current = THREE.MathUtils.damp(
            animCurrentRef.current,
            animTargetRef.current,
            6.5,
            delta
          );
          built.update(animCurrentRef.current, now / 1000);
          needsMore = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    controls.addEventListener('change', () => {
      requestRender();
    });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    requestRender();

    return () => {
      if (releaseTimeoutRef.current) window.clearTimeout(releaseTimeoutRef.current);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      controls.dispose();
      built.dispose();
      disposeStudio();
      renderer.dispose();
    };
  }, [product.id, selectedColorHex, endShape]);

  const pointerDownRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    if (isElasticSpring) {
      if (releaseTimeoutRef.current) window.clearTimeout(releaseTimeoutRef.current);
      animTargetRef.current = 0.55;
      requestRenderRef.current();
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!pointerDownRef.current) {
      if (isElasticSpring) {
        animTargetRef.current = 0;
        requestRenderRef.current();
      }
      return;
    }
    const dx = Math.abs(e.clientX - pointerDownRef.current.x);
    const dy = Math.abs(e.clientY - pointerDownRef.current.y);
    const dt = performance.now() - pointerDownRef.current.time;
    pointerDownRef.current = null;

    if (isElasticSpring) {
      if (dx < 6 && dy < 6 && dt < 280) {
        animTargetRef.current = 0.65;
        requestRenderRef.current();
        releaseTimeoutRef.current = window.setTimeout(() => {
          animTargetRef.current = 0;
          requestRenderRef.current();
        }, 260);
      } else {
        animTargetRef.current = 0;
        requestRenderRef.current();
      }
      return;
    }

    if (dx < 6 && dy < 6 && dt < 400) {
      const next = !animActive;
      setAnimActive(next);
      animTargetRef.current = next ? 1 : 0;
      requestRenderRef.current();
    }
  };

  const handlePointerLeave = () => {
    if (isElasticSpring) {
      animTargetRef.current = 0;
      requestRenderRef.current();
    }
    pointerDownRef.current = null;
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full ${heightClass} overflow-hidden bg-[#FAF9F7] select-none`}
    >
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {!isReady && !contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF9F7] z-10 pointer-events-none">
          <div className="w-8 h-8 rounded-full border-2 border-[#31254D]/25 border-t-[#31254D] animate-spin mb-2" />
          <p className="text-xs font-medium text-[#57534E]">Ürün hazırlanıyor...</p>
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF9F7] z-10 p-6 text-center">
          <p className="text-xs font-medium text-[#57534E]">Görünüm yenileniyor.</p>
        </div>
      )}
    </div>
  );
};
