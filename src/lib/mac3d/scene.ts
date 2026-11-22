import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DESIGN_H, DESIGN_W } from "./screen";

/**
 * A real MacBook Pro 14" (M5) model, lit and rendered with three.js.
 * The lid turns on its hinge, the display shows a canvas we draw, and the camera orbits.
 *
 * Model: "MacBook Pro 14-inch M5" by Apple User on Sketchfab (Free Standard licence),
 * compressed with gltf-transform. Node names below come from that file.
 */
const NODES = {
  lid: "RcexTyyhpuJYATQ",
  hinge: "NdoIIpIgKlxPTfz",
  display: "tfTbkkzhxqpKRgC",
  base: "EhCmdLAMoLoXcIA",
  glass: "nAIWMiVEtSYdjdZ",
};

export type Pose = {
  /** 0 open … 1 closed. */
  lid: number;
  /** Camera height above the desk, in degrees. */
  elevation: number;
  /** Camera turn around the laptop, in degrees (negative: from the left). */
  azimuth: number;
  /** Distance as a multiple of the framing distance. */
  zoom: number;
  /** Look-at point, in metres. */
  target: [number, number, number];
  /** 0…1 display brightness. */
  screen: number;
};

export const OPEN_POSE: Pose = { lid: 0, elevation: 14, azimuth: -4, zoom: 1, target: [0, 0.085, 0], screen: 1 };

export class MacScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(28, 1, 0.01, 10);
  readonly screenCanvas: HTMLCanvasElement;
  private screenTex: THREE.CanvasTexture;
  private displayMat: THREE.MeshBasicMaterial | null = null;
  private pivot = new THREE.Group();
  private closedAngle = THREE.MathUtils.degToRad(110);
  private shadowMat: THREE.MeshBasicMaterial;
  private pose: Pose = { ...OPEN_POSE };
  private width = 1;
  private height = 1;
  loaded = false;

  constructor(canvas: HTMLCanvasElement, opts: { pixelRatio?: number; preserveDrawingBuffer?: boolean } = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: opts.preserveDrawingBuffer });
    this.renderer.setPixelRatio(opts.pixelRatio ?? Math.min(2, window.devicePixelRatio || 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.85;
    pmrem.dispose();

    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-0.6, 1.2, 0.9);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9aa8ff, 1.1);
    rim.position.set(0.8, 0.5, -1.2);
    this.scene.add(rim);
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.15));

    // Soft contact shadow under the laptop.
    this.shadowMat = new THREE.MeshBasicMaterial({ map: radialTexture(), transparent: true, depthWrite: false, opacity: 0.85 });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.36), this.shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -0.0095, 0.004);
    shadow.renderOrder = -1;
    this.scene.add(shadow);

    // The display: a canvas texture at the screen's aspect.
    this.screenCanvas = document.createElement("canvas");
    this.screenCanvas.width = 2048;
    this.screenCanvas.height = Math.round((2048 * DESIGN_H) / DESIGN_W);
    this.screenTex = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;
    this.screenTex.flipY = false;
    this.screenTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.screenTex.generateMipmaps = true;
    this.screenTex.minFilter = THREE.LinearMipmapLinearFilter;
  }

  async load(url: string) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);
    const model = gltf.scene;
    this.scene.add(model);
    model.updateMatrixWorld(true);

    const lid = model.getObjectByName(NODES.lid);
    const hinge = model.getObjectByName(NODES.hinge);
    const display = model.getObjectByName(NODES.display) as THREE.Mesh | undefined;
    const base = model.getObjectByName(NODES.base);
    if (!lid || !hinge || !display || !base) throw new Error("MacBook model is missing a part");

    // The lid hinges about the axis through the hinge barrel.
    const hb = new THREE.Box3().setFromObject(hinge);
    const axis = hb.getCenter(new THREE.Vector3());
    axis.y = hb.max.y - 0.0035;
    this.pivot.position.copy(axis);
    model.add(this.pivot);
    model.updateMatrixWorld(true);
    this.pivot.attach(lid);

    // How far the lid turns to lie flat: its open lean plus 90°, found from the display's slope.
    const db = new THREE.Box3().setFromObject(display);
    const lean = Math.atan2(db.max.z - db.min.z, db.max.y - db.min.y);
    this.closedAngle = Math.PI / 2 + lean - THREE.MathUtils.degToRad(0.4);

    // Aluminium: a little smoother than the file's, so it catches the light like the real finish.
    model.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (!m || !("metalness" in m)) return;
      if (m.metalness > 0.9 && m.roughness > 0.95) {
        m.roughness = 0.42;
        m.color.setRGB(0.11, 0.108, 0.115);
        m.envMapIntensity = 1.1;
      }
    });

    // Our own display: the canvas, unlit like a real panel. The cover glass in front of it
    // becomes a faint reflection instead of an opaque black sheet.
    const mat = new THREE.MeshBasicMaterial({ map: this.screenTex, toneMapped: false, side: THREE.DoubleSide });
    display.material = mat;
    display.renderOrder = 1;
    this.displayMat = mat;
    const glass = model.getObjectByName(NODES.glass) as THREE.Mesh | undefined;
    if (glass) {
      const g = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 0.6 });
      glass.material = g;
      glass.renderOrder = 2;
    }

    this.loaded = true;
    this.apply();
  }

  /** Call after drawing into `screenCanvas`. */
  screenChanged() {
    this.screenTex.needsUpdate = true;
  }

  setSize(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.apply();
  }

  setPose(p: Partial<Pose>) {
    this.pose = { ...this.pose, ...p };
    this.apply();
  }

  private apply() {
    const p = this.pose;
    this.pivot.rotation.x = this.closedAngle * p.lid;
    if (this.displayMat) this.displayMat.color.setScalar(p.screen);
    this.shadowMat.opacity = 0.65 + 0.25 * p.lid;

    // Frame the open laptop (about 0.33 m wide, 0.22 m tall) whatever the viewport's aspect.
    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const fitH = 0.3 / (2 * Math.tan(fov / 2));
    const fitW = 0.42 / (2 * Math.tan(fov / 2) * this.camera.aspect);
    const dist = Math.max(fitH, fitW) * p.zoom;
    const el = THREE.MathUtils.degToRad(p.elevation);
    const az = THREE.MathUtils.degToRad(p.azimuth);
    const [tx, ty, tz] = p.target;
    this.camera.position.set(tx + dist * Math.cos(el) * Math.sin(az), ty + dist * Math.sin(el), tz + dist * Math.cos(el) * Math.cos(az));
    this.camera.lookAt(tx, ty, tz);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
    this.screenTex.dispose();
  }
}

function radialTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  r.addColorStop(0, "rgba(0,0,0,0.9)");
  r.addColorStop(0.55, "rgba(0,0,0,0.45)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
