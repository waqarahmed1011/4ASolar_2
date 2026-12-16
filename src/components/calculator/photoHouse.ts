// The real house and street from Google's Photorealistic 3D Tiles, lined up with our roof model.
// The roof position comes from the Solar API; nothing is measured from the 3D photo itself.
import * as THREE from "three";
import { TilesRenderer } from "3d-tiles-renderer/three";
import { GoogleCloudAuthPlugin } from "3d-tiles-renderer/core/plugins";
import { GLTFExtensionsPlugin, ReorientationPlugin } from "3d-tiles-renderer/three/plugins";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import type { RoofModel } from "@/lib/roofModel";

interface Events {
  redraw: () => void;
  /** The view is sharp enough to show. */
  ready: () => void;
  /** Google has no detailed 3D photo here. */
  missing: () => void;
  credits: (text: string) => void;
}

export function photoHouse(root: string, geo: NonNullable<RoofModel["geo"]>, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, on: Events) {
  const tiles = new TilesRenderer(new URL(root, window.location.origin).toString());
  tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: "" }));
  tiles.registerPlugin({
    name: "OUR_SERVER",
    preprocessURL: (url: string) => url.toString().replace("/v1/3dtiles/", "/api/tiles3d/"),
  });
  const draco = new DRACOLoader().setDecoderPath("/draco/");
  tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader: draco }));
  const rad = Math.PI / 180;
  tiles.registerPlugin(new ReorientationPlugin({ lat: geo.lat * rad, lon: geo.lng * rad, height: geo.height }));
  tiles.errorTarget = 5;
  tiles.setCamera(camera);

  // The tiles come out facing west and north; our model faces east and south, on map-grid north.
  const group = new THREE.Group();
  group.rotation.y = Math.PI + geo.turn * rad;
  group.add(tiles.group);

  let shown = false;
  let failed = false;
  const fail = () => {
    if (failed || shown) return;
    failed = true;
    on.missing();
  };
  const show = () => {
    if (shown || failed) return;
    // Countryside without 3D coverage only ever loads coarse ground tiles.
    let finest = Infinity;
    tiles.visibleTiles.forEach((t) => (finest = Math.min(finest, t.geometricError)));
    if (finest > 12) return fail();
    shown = true;
    on.ready();
  };
  const slow = setTimeout(() => (tiles.visibleTiles.size ? show() : fail()), 25000);
  tiles.addEventListener("needs-update", on.redraw);
  tiles.addEventListener("needs-render", on.redraw);
  tiles.addEventListener("load-error", (e) => {
    if (!(e as { tile?: unknown }).tile) fail();
  });
  tiles.addEventListener("tiles-load-end", () => {
    show();
    on.credits(tiles.getAttributions().filter((a) => a.type === "string").map((a) => String(a.value)).join("; "));
    on.redraw();
  });

  return {
    group,
    update() {
      camera.updateMatrixWorld();
      tiles.setResolutionFromRenderer(camera, renderer);
      tiles.update();
    },
    destroy() {
      clearTimeout(slow);
      failed = true;
      tiles.dispose();
      draco.dispose();
    },
  };
}
