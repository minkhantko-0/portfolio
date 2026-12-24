/**
 * The paper plane and how it flies one leg: it rolls, lifts off nose up,
 * cruises, comes down nose low, levels out and stops; then it turns on the
 * spot to face the next leg. Seen from straight above, height does not show
 * in this flat view, so two things say it: the plane grows a little as it
 * climbs, and its shadow slides out from under it.
 *
 * Every position and direction here is in the globe's own frame (the
 * surface group), which turns under the plane. Object3D.lookAt works in the
 * world's frame, so the plane's axes are set directly instead.
 */
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import type { GlobePalette } from './palette';

/** where the plane is: leg, 0 to 1 along it, and 0 to 1 through the turn after landing */
export interface Pose {
  leg: number;
  t: number;
  turn?: number;
}
export interface Leg {
  from: Vector3;
  to: Vector3;
}

const smooth = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * k * (k * (k * 6 - 15) + 10);
};

/** the way between two unit vectors along the great circle */
export function along(a: Vector3, b: Vector3, t: number, out = new Vector3()) {
  const angle = a.angleTo(b);
  if (angle < 1e-4) return out.copy(a);
  const s = Math.sin(angle);
  return out
    .copy(a)
    .multiplyScalar(Math.sin((1 - t) * angle) / s)
    .addScaledVector(b, Math.sin(t * angle) / s);
}

/** the dart, nose along +z, its fold hanging below; `size` is its length */
function model(size: number) {
  const p = (x: number, y: number, z: number) => [x * size, y * size, z * size];
  const nose = p(0, 0, 0.55);
  const tipL = p(-0.4, 0.07, -0.45);
  const tipR = p(0.4, 0.07, -0.45);
  const inL = p(-0.1, 0, -0.36);
  const inR = p(0.1, 0, -0.36);
  const keel = p(0, -0.16, -0.28);
  const mesh = (points: number[][], material: MeshBasicMaterial) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
    return new Mesh(g, material);
  };
  const wing = new MeshBasicMaterial({ side: DoubleSide });
  const fold = new MeshBasicMaterial({ side: DoubleSide });
  const line = new LineBasicMaterial();
  const edges = new BufferGeometry();
  edges.setAttribute(
    'position',
    new Float32BufferAttribute([nose, tipL, tipL, inL, inL, nose, nose, tipR, tipR, inR, inR, nose, inL, keel, keel, inR, nose, keel].flat(), 3)
  );
  const body = new Group();
  body.add(mesh([nose, tipL, inL, nose, inR, tipR], wing), mesh([nose, inL, keel, nose, keel, inR], fold), new LineSegments(edges, line));
  const shade = new MeshBasicMaterial({ side: DoubleSide, transparent: true, depthWrite: false });
  const shadow = mesh([nose, tipL, inL, nose, inL, inR, nose, inR, tipR], shade);
  return { body, shadow, wing, fold, line, shade };
}

export function createPlane(legs: Leg[], radius: number, surface: Group) {
  const { body, shadow, wing, fold, line, shade } = model(radius * 0.2);
  surface.add(shadow, body);

  // the paper sphere is uneven by about 1%, and the fold hangs below the wings
  const GROUND = 1.045;
  const angles = legs.map(({ from, to }) => from.angleTo(to));
  /** short hops stay low, long ones climb, none so high that it leaves the picture */
  const height = (leg: number, t: number) => Math.min(0.13, 0.006 + angles[leg] * 0.12) * smooth(0.05, 0.36, t) * (1 - smooth(0.64, 0.95, t));
  const place = (leg: number, t: number, out: Vector3) =>
    along(legs[leg].from, legs[leg].to, t, out).multiplyScalar(radius * (GROUND + height(leg, t)));

  const up = new Vector3();
  const right = new Vector3();
  const nose = new Vector3();
  const next = new Vector3();
  const before = new Vector3();
  const after = new Vector3();
  const axes = new Matrix4();
  const turned = new Quaternion();
  const bank = new Quaternion();
  const FORWARD = new Vector3(0, 0, 1);

  /** the plane's direction of travel at t, climb and descent included */
  const heading = (leg: number, t: number, out: Vector3) => {
    const e = 0.004;
    place(leg, Math.max(0, t - e), before);
    place(leg, Math.min(1, t + e), after);
    return out.subVectors(after, before).normalize();
  };

  /**
   * `about` swings the nose round where it stands (π flies the leg back the
   * other way); `roll` leans it. Both in radians.
   */
  const pose = ({ leg, t, turn = 0 }: Pose, about = 0, roll = 0) => {
    place(leg, t, body.position);
    up.copy(body.position).normalize();
    heading(leg, t, nose);
    if (turn > 0) {
      heading((leg + 1) % legs.length, 0, next);
      // the turn between the two headings, measured flat on the ground
      nose.addScaledVector(up, -nose.dot(up)).normalize();
      next.addScaledVector(up, -next.dot(up)).normalize();
      const angle = Math.atan2(right.crossVectors(nose, next).dot(up), nose.dot(next));
      nose.applyAxisAngle(up, angle * smooth(0, 1, turn));
    }
    // swing the flat part round; the climb becomes a descent as it goes, and
    // is softened, since a real one this steep would stall
    const climb = nose.dot(up);
    nose.addScaledVector(up, -climb).normalize().applyAxisAngle(up, about);
    nose.addScaledVector(up, climb * 0.6 * Math.cos(about)).normalize();
    right.crossVectors(up, nose).normalize();
    // square the plane's own up to a nose that may be pitched
    axes.makeBasis(right, up.clone().crossVectors(nose, right), nose);
    turned.setFromRotationMatrix(axes);
    body.quaternion.copy(turned).multiply(bank.setFromAxisAngle(FORWARD, roll));

    const h = height(leg, t);
    const scale = 0.78 + h * 3.2;
    body.scale.setScalar(scale);

    // the light comes from the upper left of the picture, so the shadow falls
    // to the lower right, further the higher the plane is
    surface.getWorldQuaternion(turned).invert();
    next.set(0.55, -0.83, 0).applyQuaternion(turned);
    next.addScaledVector(up, -next.dot(up));
    shadow.position
      .copy(up)
      .multiplyScalar(radius)
      .addScaledVector(next, radius * h * 0.85)
      .normalize();
    // the same way round, lying flat on the ground below
    before.copy(shadow.position);
    nose.addScaledVector(before, -nose.dot(before)).normalize();
    right.crossVectors(before, nose).normalize();
    axes.makeBasis(right, before, nose);
    shadow.quaternion.setFromRotationMatrix(axes);
    shadow.position.multiplyScalar(radius * 1.02);
    shadow.scale.setScalar(0.78 + h * 1.4);
    shade.opacity = 0.32 - h * 0.9;
  };

  const dye = (p: GlobePalette, dark: boolean) => {
    wing.color.set(p.ink);
    fold.color.set(p.marker);
    line.color.set(p.sea);
    shade.color.set(dark ? '#000000' : p.ink);
  };

  return { pose, dye, angles, position: body.position };
}
