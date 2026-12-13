import {
  Scene,
  OrthographicCamera,
  HemisphereLight,
  DirectionalLight,
  WebGLRenderTarget,
  SRGBColorSpace,
  Mesh,
} from 'three';

// Render on demand through the workspace context. A borrowed mesh lets the
// inspector display the live finish without reparenting or copying resources.
export function createTabletopPreview(renderer) {
  const width = 480,
    height = 208;
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  camera.position.set(1, 2, 3);
  camera.lookAt(0, 0, 0);
  const scene = new Scene();
  const key = new DirectionalLight(0xffffff, 1.9);
  key.position.set(-2, 3, 1);
  scene.add(key, new HemisphereLight(0xffffff, 0x948977, 1.65));
  const target = new WebGLRenderTarget(width, height, {
    colorSpace: SRGBColorSpace,
    samples: 4,
  });
  let disposed = false;
  const pending = new WeakMap();
  function draw(canvas, source) {
    const { width: w, depth: d, height: h } = source.geometry.parameters;
    const mesh = new Mesh(source.geometry, source.material);
    const scale = 1 / Math.max(w, d, h);
    mesh.scale.setScalar(scale);
    const span =
      Math.max(
        ((0.95 * w + 0.32 * d) * height) / width,
        0.17 * w + 0.51 * d + 0.85 * h,
      ) *
      scale *
      0.57;
    camera.top = span;
    camera.bottom = -span;
    camera.right = (span * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    scene.add(mesh);
    const previous = renderer.getRenderTarget();
    let read;
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      read = renderer.readRenderTargetPixelsAsync(
        target,
        0,
        0,
        width,
        height,
        new Uint8Array(width * height * 4),
      );
    } finally {
      renderer.setRenderTarget(previous);
      scene.remove(mesh);
    }
    // Superseded frames must never overwrite a newer draft or selection.
    pending.set(canvas, read);
    read.then(
      (pixels) => {
        if (disposed || pending.get(canvas) !== read || !canvas.isConnected)
          return;
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        const data = context.createImageData(width, height);
        data.data.set(pixels);
        context.putImageData(data, 0, 0);
      },
      () => {
        if (!disposed && pending.get(canvas) === read) canvas.hidden = true;
      },
    );
  }
  return {
    draw,
    dispose() {
      disposed = true;
      target.dispose();
    },
  };
}
