import { BufferGeometry, Float32BufferAttribute } from 'three';

// Walk clockwise from above. Each boundary point carries its outward normal
// so parallel inset rings have matching vertices, including semicircular ends.
function rectangle(width, depth, radius) {
  const x = width / 2 - radius,
    z = depth / 2 - radius;
  const points = [];
  if (!radius)
    return [
      [x, z],
      [-x, z],
      [-x, -z],
      [x, -z],
    ].map(([x, z]) => ({ x, z, nx: Math.sign(x), nz: Math.sign(z) }));
  for (const [corner, [cx, cz]] of [
    [x, z],
    [-x, z],
    [-x, -z],
    [x, -z],
  ].entries()) {
    for (let i = 0; i <= 8; i++) {
      if (i === 8 && (corner % 2 ? z : x) === 0) continue;
      const angle = ((corner + i / 8) * Math.PI) / 2;
      const nx = Math.cos(angle),
        nz = Math.sin(angle);
      points.push({ x: cx + nx * radius, z: cz + nz * radius, nx, nz });
    }
  }
  return points;
}

// One closed shell. UV distances are inches, converted to repeats by the
// shared texture, so changing a board's size never stretches the wood.
export function createTabletopGeometry(
  [width, height, depth],
  { radius, edge, grain },
) {
  const boundary = rectangle(width, depth, radius);
  const h = height / 2;
  const bevel =
    edge === 'bevel'
      ? Math.min(
          0.12,
          h / 2,
          width / 4,
          depth / 4,
          radius ? radius / 2 : Infinity,
        )
      : 0;
  const positions = [],
    normals = [],
    uvs = [],
    indices = [[], [], []];
  const across = grain === 'depth';
  function vertex(x, y, z, nx, ny, nz, u, v) {
    positions.push(x, y, z);
    normals.push(nx, ny, nz);
    uvs.push(u, v);
    return positions.length / 3 - 1;
  }
  for (const sign of [1, -1]) {
    const center = vertex(0, sign * h, 0, 0, sign, 0, 0, 0);
    const rim = boundary.map((p) => {
      const x = p.x - bevel * p.nx,
        z = p.z - bevel * p.nz;
      return vertex(
        x,
        sign * h,
        z,
        0,
        sign,
        0,
        across ? z : x,
        across ? x : -z,
      );
    });
    rim.forEach((a, i) => {
      const b = rim[(i + 1) % rim.length];
      indices[0].push(center, ...(sign > 0 ? [b, a] : [a, b]));
    });
  }

  const levels = bevel
    ? [
        [-h, bevel],
        [-h + bevel, 0],
        [h - bevel, 0],
        [h, bevel],
      ]
    : [
        [-h, 0],
        [h, 0],
      ];
  let distance = 0;
  boundary.forEach((a, i) => {
    const b = boundary[(i + 1) % boundary.length];
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    const end = across
      ? Math.abs(dx) > Math.abs(dz)
      : Math.abs(dz) > Math.abs(dx);
    const faces = indices[end ? 2 : 1];
    let v = 0;
    for (let j = 1; j < levels.length; j++) {
      const [y0, inset0] = levels[j - 1],
        [y1, inset1] = levels[j];
      const rise = y1 - y0,
        run = inset1 - inset0;
      const span = Math.hypot(run, rise);
      function point(p, y, inset, u, v) {
        const nx = radius ? p.nx : dz / length,
          nz = radius ? p.nz : -dx / length;
        return vertex(
          p.x - p.nx * inset,
          y,
          p.z - p.nz * inset,
          (nx * rise) / span,
          run / span,
          (nz * rise) / span,
          u,
          v,
        );
      }
      const lowA = point(a, y0, inset0, distance, v);
      const lowB = point(b, y0, inset0, distance + length, v);
      v += span;
      const highA = point(a, y1, inset1, distance, v);
      const highB = point(b, y1, inset1, distance + length, v);
      faces.push(lowA, highA, lowB, lowB, highA, highB);
    }
    distance += length;
  });
  const geometry = new BufferGeometry();
  geometry.parameters = { width, height, depth };
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices.flat());
  let start = 0;
  indices.forEach((group, i) => {
    geometry.addGroup(start, group.length, i);
    start += group.length;
  });
  return geometry;
}
