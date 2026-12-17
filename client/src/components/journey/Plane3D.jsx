import { useEffect, useRef } from 'react';

// 3D aeroplane seen from above, flying left to right across the sky scene.
// three.js and the model load lazily, only when `active` first becomes true.
// Drive it with apiRef.current.set(t) where t goes 0..1 across the flyover.
//
// Model: "Aeroplane" by dhiren-sah (https://sketchfab.com/dhiren-sah), CC BY 4.0,
// compressed for the web (meshopt geometry, WebP textures). Credited in the footer of
// the home page (the only page that shows it) while the CC BY licence applies.
export const PLANE_CREDIT = {
  title: 'Aeroplane',
  author: 'dhiren-sah',
  url: 'https://sketchfab.com/3d-models/aeroplane-4eeef5e57f0b42a4ae14964d9360e016',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
};

// Shared flight maths so the page can follow the plane before three.js loads.
const VISIBLE_W = 10 / 1.05; // world units across the screen (plane is 10 long)
const SPAN = VISIBLE_W / 2 + 6;
export const planeX = (t) => -SPAN + t * SPAN * 2;
// Screen position (0 = left edge, 1 = right edge) of the plane's tail.
export const planeTailFrac = (t) => (planeX(t) - 4.4) / VISIBLE_W + 0.5;

export default function Plane3D({ apiRef, active, className = '' }) {
  const canvasRef = useRef(null);
  const started = useRef(false);
  const tRef = useRef(0);

  // keep the latest t even before three.js has loaded
  if (apiRef && !apiRef.current) {
    apiRef.current = { set: (t) => { tRef.current = t; } };
  }

  useEffect(() => {
    if (!active || started.current) return undefined;
    started.current = true;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js');
      if (disposed || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 500);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x6f7fb0, 2.4));
      const sun = new THREE.DirectionalLight(0xffffff, 2.6);
      sun.position.set(-6, 12, 5);
      scene.add(sun);

      const pivot = new THREE.Group(); // moves across the sky
      const bank = new THREE.Group(); // gentle roll/pitch
      pivot.add(bank);
      scene.add(pivot);

      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const gltf = await loader.loadAsync('/models/plane.glb');
      if (disposed) return;
      const model = gltf.scene;
      // Normalise: centre it, make its longest side 10 units, nose towards +X.
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const centre = box.getCenter(new THREE.Vector3());
      model.position.sub(centre);
      const holder = new THREE.Group();
      holder.add(model);
      holder.scale.setScalar(10 / Math.max(size.x, size.y, size.z));
      // orientation for this model (checked visually): see NOSE_FIX below
      holder.rotation.set(NOSE_FIX.x, NOSE_FIX.y, NOSE_FIX.z);
      bank.add(holder);

      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // camera straight above; plane ~1.35x the screen width
        const dist = VISIBLE_W / 2 / (Math.tan(((camera.fov / 2) * Math.PI) / 180) * camera.aspect);
        camera.position.set(0, dist, 0);
        camera.up.set(0, 0, -1);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
        draw();
      };

      let lastT = -1;
      const draw = () => {
        const t = tRef.current;
        pivot.position.x = planeX(t);
        bank.rotation.x = Math.sin(t * Math.PI * 1.5) * 0.18; // roll
        bank.rotation.z = Math.sin(t * Math.PI) * 0.05; // pitch
        renderer.render(scene, camera);
        lastT = t;
      };

      apiRef.current = {
        set: (t) => {
          tRef.current = t;
          if (t !== lastT) draw();
        },
      };

      resize();
      window.addEventListener('resize', resize);
      cleanup = () => {
        window.removeEventListener('resize', resize);
        renderer.dispose();
      };
    })().catch((err) => {
      // The 2D scene still works without the 3D plane.
      console.warn('3D plane could not load', err);
    });

    return () => {
      disposed = true;
      started.current = false;
      cleanup();
    };
  }, [active, apiRef]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}

// Rotation that turns this model's nose to +X with its top facing the camera (+Y).
const NOSE_FIX = { x: 0, y: Math.PI / 2, z: 0 };
