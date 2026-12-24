import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { CAR, CAR_PLACEMENT, carCaption } from "../car";

/**
 * The car, on every screen of the Studio.
 *
 * A real `.gltf` loaded by three's own loader — not a canvas drawing of a car, and
 * not a placeholder box. It is 143 KB of geometry and seven flat materials, so it
 * costs less than the poster image on the same page; that is the whole reason it
 * can sit at the foot of every tab rather than on one showpiece screen.
 *
 * Three things it refuses to do: spin when the visitor asked for less motion, load
 * twice for two tabs (the geometry is cached in the module), or pretend. If the
 * file will not load the strip says so, because a car that is not there should not
 * look like a car that is.
 */

let cached: THREE.Group | null = null;
let loading: Promise<THREE.Group> | null = null;

/** Loaded once per session, cloned per screen — the kit is small but not free. */
function loadCar(): Promise<THREE.Group> {
  if (cached) return Promise.resolve(cached);
  if (loading) return loading;
  loading = new Promise<THREE.Group>((resolve, reject) => {
    new GLTFLoader().load(
      CAR.gltf,
      (gltf) => {
        const model = gltf.scene;
        /* The kit is authored with the car's nose down -Z and its wheels on y=0,
           which is what the placement maths assumes. */
        model.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = false;
          mesh.receiveShadow = false;
        });
        cached = model;
        resolve(model);
      },
      undefined,
      () => reject(new Error(`${CAR.name}.gltf could not be read from ${CAR.gltf}`)),
    );
  });
  return loading;
}

interface Props {
  /** Height of the strip in pixels. The Atlas passes a larger one. */
  height?: number;
  /** Turn slowly. Off when the visitor asked for reduced motion. */
  spin?: boolean;
  /** The credit line under it. Off where the strip is decoration beside a caption. */
  caption?: boolean;
  className?: string;
}

export function Car({ height = 118, spin = true, caption = true, className = "" }: Props) {
  const host = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const width = element.clientWidth || 260;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 400);
    camera.position.set(CAR_PLACEMENT.strip.distance * 0.85, CAR_PLACEMENT.strip.distance * 0.42, CAR_PLACEMENT.strip.distance);

    /* Lit like a showroom rather than a street: one key light over the near
       shoulder, one fill from the opposite side, and a dim hemisphere so the
       underside of the car is not black. */
    scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x1a1424, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(6, 9, 7);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xff2bd6, 0.5);
    fill.position.set(-7, 4, -5);
    scene.add(fill);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(CAR_PLACEMENT.strip.height * 2.4, 48),
      new THREE.MeshStandardMaterial({ color: 0x14101f, roughness: 0.9, metalness: 0 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    scene.add(floor);

    let car: THREE.Object3D | null = null;
    let frame = 0;
    let alive = true;

    void loadCar()
      .then((model) => {
        if (disposed) return;
        car = model.clone(true);
        car.position.y = 0;
        scene.add(car);
        setState("ready");
      })
      .catch((error: Error) => {
        if (disposed) return;
        setState("failed");
        setMessage(error.message);
      });

    const draw = () => {
      if (!alive) return;
      if (car && spin && !reduce) car.rotation.y += 0.0022;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    };
    /* One frame is enough when nothing moves: no animation loop for a still. */
    if (spin && !reduce) draw();
    else {
      const still = () => {
        if (!car) {
          frame = requestAnimationFrame(still);
          return;
        }
        renderer.render(scene, camera);
      };
      frame = requestAnimationFrame(still);
    }

    const onResize = () => {
      const next = element.clientWidth || width;
      renderer.setSize(next, height, false);
      camera.aspect = next / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    return () => {
      alive = false;
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [height, spin]);

  return (
    <figure className={`car-strip ${className}`.trim()}>
      <div className="car-stage" ref={host} style={{ height }} aria-hidden="true" />
      {state === "ready" && caption ? <figcaption className="car-credit">{carCaption()}</figcaption> : null}
      {state === "failed" ? (
        <figcaption className="car-credit car-failed">
          The car would not load: {message}. It is a file, not a drawing, so there is nothing to show in its place.
        </figcaption>
      ) : null}
    </figure>
  );
}
