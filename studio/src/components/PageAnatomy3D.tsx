import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { anatomyOf, ANATOMY_COLOUR, ANATOMY_LABEL, type AnatomyBlock } from "../pageAnatomy";

/**
 * A page as a stack of blocks you can walk around.
 *
 * This replaces the plate for the question a plate cannot answer. A screenshot
 * tells you a page is blue; it does not tell you the header is a thin band, the
 * sidebar is a third of the width, or that the hero is four times the height of
 * everything under it. So the page is read by `pageAnatomy.ts` — landmarks,
 * headings, card counts — and drawn as extruded boxes: header at the top, nav as
 * a strip, hero as the slab under it, the sidebar standing beside the content,
 * the form and the footer at the bottom.
 *
 * Everything a person needs is in the geometry plus three interactions: drag to
 * turn, wheel to zoom, hover to name a block. Nothing is fetched, so this works
 * on a laptop with no key and no network.
 */

interface Props {
  html: string;
  url?: string;
  /** Called when a block is hovered or clicked, so the panel can describe it. */
  onPick?: (block: AnatomyBlock | null) => void;
  /** The block to light up, chosen from the list beside the stage. */
  picked?: string | null;
}

const WIDTH = 2.6;

function labelSprite(text: string, colour: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = '600 40px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  const shown = text.length > 26 ? `${text.slice(0, 25)}…` : text;
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(shown).width) + 28;
  canvas.height = 56;
  const draw = canvas.getContext("2d")!;
  draw.font = font;
  draw.textBaseline = "middle";
  draw.fillStyle = colour;
  draw.fillText(shown, 14, 30);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set((canvas.width / 56) * 0.19, 0.19, 1);
  return sprite;
}

export function PageAnatomy3D({ html, url = "https://example.test/", onPick }: Props) {
  const host = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [failed, setFailed] = useState("");
  const anatomy = useRef(anatomyOf(html, url).boxes);
  const cameraFit = useRef<() => void>(() => {});

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const model = anatomyOf(html, url);
    anatomy.current = model.boxes;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080b16");
    scene.fog = new THREE.Fog("#080b16", 6, 14);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    /* A machine with no WebGL — an old laptop, a locked-down browser, a headless
       test — must still be told what is on the page. The list beside the stage is
       the reading; the boxes are a second way to see it, never the only way. */
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setFailed("This browser will not draw in three dimensions, so the page is a list here instead of a shape. Everything is still read the same way.");
      return;
    }
    setFailed("");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(element.clientWidth || 480, element.clientHeight || 420, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.cursor = "grab";
    element.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight("#9fb4ff", 0.75));
    const key = new THREE.DirectionalLight("#ffffff", 1.15);
    key.position.set(2.5, 4, 3.5);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#7c5cff", 0.5);
    rim.position.set(-3, -1, -2);
    scene.add(rim);

    /* A grid under the page, so the stack has a floor and a sense of scale. */
    const grid = new THREE.GridHelper(12, 24, "#1d2a4a", "#141d33");
    grid.position.y = (model.height * WIDTH) / -2 - 0.25;
    scene.add(grid);

    const meshes: THREE.Mesh[] = [];
    const scale = WIDTH;
    for (const box of model.boxes) {
      const colour = new THREE.Color(ANATOMY_COLOUR[box.block.kind]);
      const geometry = new THREE.BoxGeometry(Math.max(box.width * scale, 0.05), box.height * scale, box.depth * scale);
      const material = new THREE.MeshStandardMaterial({
        color: colour,
        emissive: colour.clone().multiplyScalar(0.28),
        metalness: 0.18,
        roughness: 0.52,
        transparent: true,
        opacity: 0.93,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(box.x * scale, box.y * scale, box.z * scale);
      mesh.userData.id = box.block.id;
      mesh.userData.base = material.emissive.clone();
      scene.add(mesh);
      meshes.push(mesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({ color: colour.clone().multiplyScalar(0.55), transparent: true, opacity: 0.55 })
      );
      edges.position.copy(mesh.position);
      scene.add(edges);

      /* The label sits at the block's left edge, facing the viewer, so a page
         reads like a diagram in a book rather than a pile of coloured ice. */
      const sprite = labelSprite(`${ANATOMY_LABEL[box.block.kind]}${box.block.label ? ` · ${box.block.label}` : ""}`, ANATOMY_COLOUR[box.block.kind]);
      sprite.position.set(-box.width * scale * 0.5 - 0.06 - sprite.scale.x / 2, mesh.position.y, 0.02);
      scene.add(sprite);
    }

    let yaw = -0.62;
    let pitch = 0.16;
    const radiusFor = () => Math.max(2.6, model.height * scale * 1.05);
    let radius = radiusFor();
    const target = new THREE.Vector3(0, (model.height * scale) / -2, 0);

    const place = () => {
      const x = Math.sin(yaw) * Math.cos(pitch) * radius;
      const z = Math.cos(yaw) * Math.cos(pitch) * radius;
      const y = Math.sin(pitch) * radius;
      camera.position.set(x + target.x, y + target.y, z + target.z);
      camera.lookAt(target);
    };
    place();
    cameraFit.current = () => {
      radius = radiusFor();
      place();
    };

    const resize = () => {
      const width = element.clientWidth || 480;
      const height = element.clientHeight || 420;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);

    /* Drag to turn, wheel to come closer. Pointer events, so a pen works too. */
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const down = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      renderer.domElement.setPointerCapture?.(event.pointerId);
      renderer.domElement.style.cursor = "grabbing";
    };
    const move = (event: PointerEvent) => {
      if (!dragging) return;
      yaw -= (event.clientX - lastX) * 0.006;
      pitch = Math.max(-0.9, Math.min(0.9, pitch + (event.clientY - lastY) * 0.004));
      lastX = event.clientX;
      lastY = event.clientY;
      place();
    };
    const up = (event: PointerEvent) => {
      dragging = false;
      renderer.domElement.releasePointerCapture?.(event.pointerId);
      renderer.domElement.style.cursor = "grab";
    };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      radius = Math.max(1.6, Math.min(radius * (1 + Math.sign(event.deltaY) * 0.09), radiusFor() * 2.2));
      place();
    };
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    renderer.domElement.addEventListener("pointerleave", up);
    renderer.domElement.addEventListener("wheel", wheel, { passive: false });

    /* Hover: a ray through the pointer, so the name of a block follows the mouse. */
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hover = (event: PointerEvent) => {
      if (dragging) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(meshes, false)[0];
      const id = hit ? (hit.object.userData.id as string) : null;
      setHovered((current) => (current === id ? current : id));
      setNote(id ? (model.boxes.find((box) => box.block.id === id)?.block.detail ?? "") : "");
      onPick?.(id ? (model.boxes.find((box) => box.block.id === id)?.block ?? null) : null);
    };
    renderer.domElement.addEventListener("pointermove", hover);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", down);
      renderer.domElement.removeEventListener("pointermove", move);
      renderer.domElement.removeEventListener("pointerup", up);
      renderer.domElement.removeEventListener("pointerleave", up);
      renderer.domElement.removeEventListener("wheel", wheel);
      renderer.domElement.removeEventListener("pointermove", hover);
      for (const mesh of meshes) {
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentElement === element) element.removeChild(renderer.domElement);
    };
    /* Rebuilt on every page, because the boxes are the page. */
  }, [html, url, onPick]);

  return (
    <div className="anatomy-stage" ref={host} role="img" aria-label={`The parts of ${url}, in three dimensions`}>
      <div className="anatomy-legend">
        {anatomy.current.map((box) => (
          <span
            key={box.block.id}
            className={`anatomy-key ${hovered === box.block.id ? "is-on" : ""}`}
            style={{ borderColor: ANATOMY_COLOUR[box.block.kind] }}
            title={box.block.detail}
          >
            {ANATOMY_LABEL[box.block.kind]}
          </span>
        ))}
      </div>
      {failed ? (
        <p className="anatomy-fail">{failed}</p>
      ) : (
        <p className="anatomy-hint">{note || "Drag to turn it. Wheel to come closer. Hover a block to name it."}</p>
      )}
    </div>
  );
}

export default PageAnatomy3D;
