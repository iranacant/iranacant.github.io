import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Hero3DProps {
  className?: string;
}

/**
 * Lightweight Three.js scene for the hero: a floating glass crystal, water rings
 * and small orbs. It follows the pointer slightly and stops on reduced motion.
 */
export default function Hero3D({ className = '' }: Hero3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const lightA = new THREE.DirectionalLight(0xa855f7, 3);
    lightA.position.set(4, 5, 6);
    scene.add(lightA);
    const lightB = new THREE.DirectionalLight(0x38bdf8, 2.6);
    lightB.position.set(-5, -3, 4);
    scene.add(lightB);
    const lightC = new THREE.PointLight(0xf472b6, 2.4, 22);
    lightC.position.set(0, -4, 2);
    scene.add(lightC);

    const group = new THREE.Group();
    scene.add(group);

    // Glass crystal
    const gemGeo = new THREE.IcosahedronGeometry(1.35, 1);
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      metalness: 0.15,
      roughness: 0.08,
      transmission: 0.35,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      flatShading: true,
    });
    const gem = new THREE.Mesh(gemGeo, gemMat);
    group.add(gem);

    // Wireframe overlay for a retro-tech look
    const wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(gemGeo),
      new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.3 }),
    );
    wire.scale.setScalar(1.03);
    gem.add(wire);

    // Water rings
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.045, 16, 120),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.45,
        metalness: 0.6,
        roughness: 0.2,
        transparent: true,
        opacity: 0.75,
      }),
    );
    ring.rotation.x = Math.PI / 2.6;
    ring.rotation.y = 0.4;
    group.add(ring);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.02, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.5 }),
    );
    ring2.rotation.x = Math.PI / 1.9;
    ring2.rotation.z = 0.6;
    group.add(ring2);

    // Small floating orbs
    const orbGeo = new THREE.SphereGeometry(0.1, 18, 18);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.8,
      roughness: 0.25,
    });
    const orbs: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const orb = new THREE.Mesh(orbGeo, orbMat);
      const angle = (i / 7) * Math.PI * 2;
      orb.position.set(
        Math.cos(angle) * (2.1 + (i % 3) * 0.25),
        Math.sin(angle * 1.3) * 1.6,
        Math.sin(angle) * 1.2 - 0.5,
      );
      group.add(orb);
      orbs.push(orb);
    }

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0;
    let running = true;
    const startedAt = performance.now();
    const tick = () => {
      if (!running) return;
      const t = (performance.now() - startedAt) / 1000;
      pointer.x += (target.x - pointer.x) * 0.05;
      pointer.y += (target.y - pointer.y) * 0.05;

      gem.rotation.y = t * 0.35 + pointer.x * 0.5;
      gem.rotation.x = t * 0.18 + pointer.y * 0.35;
      gem.position.y = Math.sin(t * 0.9) * 0.16;

      ring.rotation.z = t * 0.25;
      ring.rotation.y = 0.4 + Math.sin(t * 0.35) * 0.25;
      ring2.rotation.z = -t * 0.2;
      ring2.rotation.x = Math.PI / 1.9 + Math.sin(t * 0.28) * 0.15;

      group.rotation.y = pointer.x * 0.25;
      group.rotation.x = pointer.y * 0.15;

      orbs.forEach((orb, i) => {
        orb.position.y += Math.sin(t * 1.3 + i) * 0.002;
        orb.scale.setScalar(0.85 + Math.sin(t * 2 + i * 1.7) * 0.15);
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      ro.disconnect();
      const disposed = new Set<unknown>();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !disposed.has(mesh.geometry)) {
          disposed.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        const list = Array.isArray(mat) ? mat : mat ? [mat] : [];
        list.forEach((m) => {
          if (!disposed.has(m)) {
            disposed.add(m);
            m.dispose();
          }
        });
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
