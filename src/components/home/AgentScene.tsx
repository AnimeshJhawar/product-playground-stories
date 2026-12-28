import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// The agent workflow as a small 3D place. Every step is a station on the board:
//   solo  one agent doing one job
//   fan   a lead agent that hands the job to several workers and collects their answers
//   pair  two agents passing the work back and forth until it is good enough
//   gate  a person under an arch, who has to say yes before work moves on
// Small beads are the work itself, moving from one station to the next.

export type StoneState = "idle" | "active" | "done" | "stopped";

export type Stage =
  | { kind: "solo"; name: string }
  | { kind: "fan"; lead: string; workers: string[]; group?: string }
  | { kind: "pair"; a: string; b: string }
  | { kind: "gate"; name: string }
  | { kind: "code"; name: string }; // a plain program step, no AI

// How the stations are arranged on the board
export type Shape = "snake" | "loop" | "funnel" | "line" | "lanes" | "streams";

type Props = {
  flowId: string;
  shape?: Shape;
  stages: Stage[];
  labels: string[];
  states: StoneState[];
  completed: boolean;
  onPeek?: (index: number | null) => void; // the station under the pointer, while nothing is running
  focus?: number | null; // a station picked from outside the board, lit the same way
};

const C = {
  board: "#a9c48a",
  tile: "#b9d09d",
  pad: "#e9efdf",
  idle: "#fbfcf7",
  active: "#3fa56c",
  done: "#1d6b42",
  person: "#16261c",
  waiting: "#7f9384",
  arch: "#c3cfb6",
  wire: "#8fae72",
  bead: "#16261c",
};

type Member = { mesh: THREE.Mesh; home: THREE.Vector3; label?: HTMLElement; phase: number };
type Station = { x: number; members: Member[]; arch?: THREE.Mesh; entry: THREE.Vector3; outs: THREE.Vector3[]; label: HTMLElement; front: THREE.Vector3 };
// Where one station stands. through: a fan whose workers pass the work on (the gap between them);
// lanes: the length of the strip each worker runs along; back: a checker standing this far behind its maker.
type Spot = { x: number; z: number; dir: number; wide: number; through?: number; lanes?: number; back?: number; big?: boolean };
type Source = number | THREE.Vector3; // a station, or a point off the board
type Bead = { mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; start: number; length: number };

export default function AgentScene(props: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const live = useRef(props);
  live.current = props;
  const { flowId } = props;

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { stages, labels } = live.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    const overlay = document.createElement("div");
    overlay.className = "scene-labels";
    el.appendChild(overlay);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const world = new THREE.Group();
    scene.add(world);
    scene.add(new THREE.HemisphereLight("#ffffff", "#c9d8b6", 1.25));
    const sun = new THREE.DirectionalLight("#ffffff", 2.1);
    sun.position.set(5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const made: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(thing: T) => {
      made.push(thing);
      return thing;
    };
    const matte = (color: string, roughness = 0.8) => keep(new THREE.MeshStandardMaterial({ color, roughness }));
    const add = (mesh: THREE.Mesh, shadow = true) => {
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      world.add(mesh);
      return mesh;
    };
    const tag = (text: string, kind: string) => {
      const node = document.createElement("span");
      node.className = `scene-label scene-label-${kind}`;
      node.textContent = text;
      overlay.appendChild(node);
      return node;
    };

    // Lay the stations out. Each agent has its own shape; anything else snakes over one or two rows.
    const count = stages.length;
    const off = (x: number, z: number) => new THREE.Vector3(x, 0.5, z);
    const at = (x: number, z: number, more: Partial<Spot> = {}): Spot => ({ x, z, dir: 1, wide: 1.45, ...more });
    const feeds = new Map<number, Source[]>(); // where a station's work comes from, when not simply the one before
    const backs: { from: number; via: THREE.Vector3[]; to: number }[] = []; // routes that go back for another round
    let depth = 6.6;
    let inbox = off(-6.7, 0.3);
    let outbox = off(6.7, 0.3);
    let spots: Spot[] = [];
    let decorate = () => {};

    const snake = () => {
      const weights = stages.map((stage) => (stage.kind === "fan" ? 2 : 1));
      const total = weights.reduce((sum, weight) => sum + weight, 0);
      const rows = total > 7 ? 2 : 1;
      let run = 0;
      const rowOf = weights.map((weight) => {
        const row = Math.min(rows - 1, Math.floor(((run + weight / 2) / total) * rows));
        run += weight;
        return row;
      });
      const rowWeight = Array.from({ length: rows }, (_, row) => weights.reduce((sum, weight, k) => sum + (rowOf[k] === row ? weight : 0), 0));
      const used = Array.from({ length: rows }, () => 0);
      const rowZ = (row: number) => (rows === 1 ? 0 : row === 0 ? -3.05 : 3.05);
      const rowDir = (row: number) => (row % 2 === 0 ? 1 : -1);
      depth = rows === 1 ? 6.6 : 12.6;
      inbox = off(-6.7, rowZ(0) + 0.3);
      outbox = off(6.7 * rowDir(rows - 1), rowZ(rows - 1) + 0.3);
      return stages.map((_, index) => {
        const row = rowOf[index];
        const unit = 11.4 / rowWeight[row];
        const dir = rowDir(row);
        const x = dir * (-5.7 + used[row] + (weights[index] * unit) / 2);
        used[row] += weights[index] * unit;
        return at(x, rowZ(row), { dir, wide: weights[index] * unit - 0.3 });
      });
    };

    const shape = live.current.shape ?? "snake";
    if (shape === "loop" && count === 12) {
      // A setup line along the top, then a ring the lead goes round until a person takes over
      const cx = 0.2;
      const cz = 1.9;
      const r = 2.6;
      const on = (degrees: number, more?: Partial<Spot>) => {
        const angle = THREE.MathUtils.degToRad(degrees);
        return at(cx + Math.cos(angle) * r, cz + Math.sin(angle) * r, more);
      };
      spots = [
        ...[0, 1, 2, 3, 4].map((k) => at(cx - (4 - k) * 1.45, -4.4, { wide: 1.3 })),
        on(270), on(198), on(126), on(54), on(342),
        at(5.0, on(342).z), at(5.0, on(54).z),
      ];
      backs.push({ from: 9, via: [], to: 5 });
      depth = 12.6;
      inbox = off(-7.4, -4.4);
      outbox = off(7.4, on(54).z);
      decorate = () => {
        const track = new THREE.Mesh(keep(new THREE.RingGeometry(r - 0.05, r + 0.05, 96)), keep(new THREE.MeshBasicMaterial({ color: C.wire, transparent: true, opacity: 0.85 })));
        track.rotation.x = -Math.PI / 2;
        track.position.set(cx, 0.045, cz);
        world.add(track);
      };
    } else if (shape === "funnel") {
      // Two rows, and the first fan pours its findings into the next station
      spots = snake();
      const first = stages.findIndex((stage) => stage.kind === "fan");
      if (first >= 0) spots[first].through = 1.25;
    } else if (shape === "line" && count <= 12) {
      // One long belt. Makers stand on it, their checkers stand behind them.
      const gap = Math.min(1.6, 12.32 / Math.max(1, count - 1));
      spots = stages.map((_, k) => at((k - (count - 1) / 2) * gap, 0.6, { wide: gap - 0.12, back: 1.7 }));
      inbox = off(-7.5, 0.6);
      outbox = off(7.5, 0.6);
      decorate = () => {
        const belt = add(new THREE.Mesh(keep(new RoundedBoxGeometry(13.7, 0.07, 0.46, 4, 0.03)), matte(C.wire, 0.6)), false);
        belt.position.set(0, 0.02, 0.6);
      };
    } else if (shape === "lanes" && count === 12) {
      // Six lanes run side by side, merge, and a return route goes back for more
      spots = [
        at(-6.1, -1.3), at(-6.1, 1.3),
        at(-3.6, 0, { through: 1.7, lanes: 2.6 }),
        at(0.5, 0),
        at(1.9, -3.6), at(4.7, -3.4, { wide: 3.7 }),
        at(6.0, 0.6, { dir: -1 }), at(4.4, 0.6, { dir: -1 }), at(2.8, 0.6, { dir: -1 }),
        at(2.8, 3.9), at(4.4, 3.9), at(6.0, 3.9),
      ];
      backs.push({ from: 10, via: [off(4.4, 5.75), off(-4.6, 5.75)], to: 2 });
      depth = 12.6;
      inbox = off(-7.5, -1.3);
      outbox = off(7.5, 3.9);
    } else if (shape === "streams" && count === 9) {
      // Three streams come in, meet in one ledger, and three views come out
      spots = [at(-5.4, -3), at(-5.4, 0), at(-5.4, 3), at(-2.7, 0), at(-0.6, 0), at(1.9, 0, { big: true }), at(5.2, -3), at(5.2, 0), at(5.2, 3)];
      [-3, 0, 3].forEach((z, k) => feeds.set(k, [off(-7.5, z)]));
      feeds.set(3, [0, 1, 2]);
      [6, 7, 8].forEach((k) => feeds.set(k, [5]));
      depth = 9.8;
      outbox = off(7.5, 3);
    }
    if (spots.length !== count) spots = snake();
    el.dataset.rows = depth > 8 ? "2" : "1";
    el.dataset.dense = String(count > 7);

    // The board everything stands on, and its soft shadow on the page
    const board = add(new THREE.Mesh(keep(new RoundedBoxGeometry(14.2, 0.5, depth, 6, 0.25)), matte(C.board, 0.3)));
    board.position.y = -0.25;
    const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(50, 50)), keep(new THREE.ShadowMaterial({ opacity: 0.14 })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.52;
    floor.receiveShadow = true;
    world.add(floor);

    const bigOrb = keep(new THREE.SphereGeometry(0.34, 48, 32));
    const smallOrb = keep(new THREE.SphereGeometry(0.21, 32, 24));
    const gem = keep(new THREE.OctahedronGeometry(0.42, 0)); // a checker
    const haloShape = keep(new THREE.TorusGeometry(0.66, 0.04, 12, 64)); // marks a lead
    const padShape = keep(new THREE.CylinderGeometry(1, 1, 0.1, 48));
    const cube = keep(new RoundedBoxGeometry(0.56, 0.56, 0.56, 4, 0.1));
    const body = keep(new THREE.CapsuleGeometry(0.17, 0.36, 8, 24));
    const head = keep(new THREE.SphereGeometry(0.16, 32, 24));
    const archShape = keep(new THREE.TorusGeometry(0.78, 0.07, 16, 48, Math.PI));
    const beadShape = keep(new THREE.SphereGeometry(0.085, 16, 12));
    const beadSkin = keep(new THREE.MeshStandardMaterial({ color: C.bead, roughness: 0.3 }));

    const pad = (x: number, z: number, radius: number) => {
      const mesh = add(new THREE.Mesh(padShape, matte(C.pad)), false);
      mesh.scale.set(radius, 1, radius);
      mesh.position.set(x, 0.05, z);
    };
    const agent = (x: number, z: number, small: boolean, name: string | undefined, phase: number, role?: "lead" | "checker"): Member => {
      pad(x, z, small ? 0.34 : 0.55);
      if (role === "lead") {
        const halo = add(new THREE.Mesh(haloShape, matte(C.person, 0.5)), false);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(x, 0.11, z);
      }
      const mesh = add(new THREE.Mesh(role === "checker" ? gem : small ? smallOrb : bigOrb, matte(C.idle, 0.35)));
      const home = new THREE.Vector3(x, small ? 0.42 : 0.6, z);
      mesh.position.copy(home);
      return { mesh, home, label: name ? tag(name, "member") : undefined, phase };
    };

    const stations: Station[] = stages.map((stage, index) => {
      const spot = spots[index];
      const { x, z: rz, dir, wide } = spot;
      const across = stage.kind === "fan" && spot.through ? spot.through : 0; // workers stand in a column and pass the work on
      const span = stage.kind === "fan" ? (stage.workers.length - 1) * across : 0;
      const behind = stage.kind === "pair" && spot.back ? spot.back : 0;
      const members: Member[] = [];
      if (!(across && spot.lanes)) {
        const deep = across ? span + 1.3 : stage.kind === "fan" ? 4.3 : behind ? behind + 1.3 : stage.kind === "pair" ? 3.3 : spot.big ? 2.6 : 1.7;
        const broad = across ? 3.1 : spot.big ? 2.6 : stage.kind === "fan" ? wide : Math.min(wide, 1.7);
        const tile = add(new THREE.Mesh(keep(new RoundedBoxGeometry(broad, 0.06, deep, 4, 0.03)), matte(C.tile, 0.5)), false);
        tile.position.set(x, 0, rz + (across ? 0 : stage.kind === "fan" ? 0.2 : -behind / 2));
      }
      let outs: THREE.Vector3[] | undefined;
      let arch: THREE.Mesh | undefined;
      let entry = new THREE.Vector3(x, 0.6, rz);

      if (stage.kind === "solo") {
        members.push(agent(x, rz, false, stage.name, index));
      } else if (stage.kind === "code") {
        pad(x, rz, spot.big ? 0.95 : 0.55);
        const mesh = add(new THREE.Mesh(cube, matte(C.idle, 0.45)));
        const home = new THREE.Vector3(x, 0.42, rz);
        mesh.position.copy(home);
        mesh.rotation.y = 0.5;
        members.push({ mesh, home, label: tag(stage.name, "member"), phase: index });
      } else if (stage.kind === "pair") {
        members.push(agent(x, behind ? rz : rz + 0.95, false, stage.a, index), agent(x, behind ? rz - behind : rz - 0.95, false, stage.b, index + 0.5, "checker"));
        entry = members[0].home.clone();
      } else if (stage.kind === "fan" && across) {
        const lead = agent(x - dir, rz, false, stage.lead, index, "lead");
        members.push(lead);
        entry = lead.home.clone();
        stage.workers.forEach((name, k) => {
          const wx = x + 0.8 * dir;
          const wz = rz + k * across - span / 2;
          if (spot.lanes) {
            const strip = add(new THREE.Mesh(keep(new RoundedBoxGeometry(spot.lanes, 0.06, 0.82, 4, 0.03)), matte(C.tile, 0.5)), false);
            strip.position.set(wx + dir * (spot.lanes / 2 - 0.5), 0, wz);
          }
          members.push(agent(wx, wz, true, name || undefined, k * 0.7));
        });
        outs = members.slice(1).map((member) => member.home.clone());
        if (stage.group) {
          const anchor = { mesh: new THREE.Mesh(), home: new THREE.Vector3(x + 0.8 * dir, 0.9, rz - span / 2 - 0.9), label: tag(stage.group, "member"), phase: 0 };
          anchor.mesh.position.copy(anchor.home);
          anchor.mesh.visible = false;
          world.add(anchor.mesh);
          members.push(anchor);
        }
      } else if (stage.kind === "fan") {
        const lead = agent(x, rz + 1.5, false, stage.lead, index, "lead");
        members.push(lead);
        entry = lead.home.clone();
        const spread = stage.workers.length > 5 ? 62 : 50;
        stage.workers.forEach((name, k) => {
          const angle = THREE.MathUtils.degToRad(-spread + (2 * spread * k) / Math.max(1, stage.workers.length - 1));
          members.push(agent(x + Math.sin(angle) * 2.05, rz + 1.5 - Math.cos(angle) * 2.45, true, name || undefined, k * 0.7));
        });
        if (stage.group) {
          const anchor = { mesh: new THREE.Mesh(), home: new THREE.Vector3(x, 0.9, rz - 1.4), label: tag(stage.group, "member"), phase: 0 };
          anchor.mesh.position.copy(anchor.home);
          anchor.mesh.visible = false;
          world.add(anchor.mesh);
          members.push(anchor);
        }
      } else {
        pad(x, rz, 0.62);
        const figure = add(new THREE.Mesh(body, matte(C.waiting, 0.5)));
        const top = new THREE.Mesh(head, figure.material);
        top.position.y = 0.5;
        top.castShadow = true;
        figure.add(top);
        const home = new THREE.Vector3(x, 0.45, rz);
        figure.position.copy(home);
        members.push({ mesh: figure, home, label: tag(stage.name, "member"), phase: index });
        arch = add(new THREE.Mesh(archShape, matte(C.arch, 0.6)));
        arch.rotation.y = Math.PI / 2;
        arch.position.set(x, 0.1, rz);
        entry = new THREE.Vector3(x - 0.55 * dir, 0.5, rz);
      }
      const front = new THREE.Vector3(x, 0, rz + (across ? span / 2 + 0.95 : stage.kind === "fan" ? 2.5 : behind ? 1.25 : stage.kind === "pair" ? 2.0 : spot.big ? 1.7 : 1.25));
      return { x, members, arch, entry, outs: outs ?? [entry], label: tag(labels[index], "step"), front };
    });

    // A ring that spreads out from whichever station is working
    const ring = new THREE.Mesh(
      keep(new THREE.RingGeometry(0.6, 0.68, 64)),
      keep(new THREE.MeshBasicMaterial({ color: C.done, transparent: true, depthWrite: false })),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    world.add(ring);

    // Thin wires show the route the work takes
    const wireSkin = keep(new THREE.LineBasicMaterial({ color: C.wire, transparent: true, opacity: 0.7 }));
    const wire = (from: THREE.Vector3, to: THREE.Vector3) => {
      const a = new THREE.Vector3(from.x, 0.12, from.z);
      const b = new THREE.Vector3(to.x, 0.12, to.z);
      world.add(new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints([a, b])), wireSkin));
    };
    decorate();
    const sources = (index: number) =>
      (feeds.get(index) ?? [index === 0 ? inbox : index - 1]).flatMap((source) => (typeof source === "number" ? stations[source].outs : [source]));
    const route = (back: (typeof backs)[number]) => [stations[back.from].entry, ...back.via, stations[back.to].entry];
    backs.forEach((back) => route(back).slice(1).forEach((stop, k, rest) => wire(k === 0 ? stations[back.from].entry : rest[k - 1], stop)));
    stations.forEach((station, index) => {
      sources(index).forEach((from) => wire(from, station.entry));
      const stage = stages[index];
      if (stage.kind === "fan") station.members.slice(1, 1 + stage.workers.length).forEach((worker) => wire(station.members[0].home, worker.home));
      if (stage.kind === "pair") wire(station.members[0].home, station.members[1].home);
    });
    wire(stations[stations.length - 1].entry, outbox);

    // Beads: the work in motion
    let beads: Bead[] = [];
    const send = (from: THREE.Vector3, to: THREE.Vector3, delay: number, length = 0.5) => {
      if (calm) return;
      const mesh = new THREE.Mesh(beadShape, beadSkin);
      mesh.visible = false;
      mesh.castShadow = true;
      world.add(mesh);
      beads.push({ mesh, from: from.clone(), to: to.clone(), start: clock.elapsedTime + delay, length });
    };
    const clearBeads = () => {
      beads.forEach((bead) => world.remove(bead.mesh));
      beads = [];
    };
    const activate = (index: number) => {
      const station = stations[index];
      const stage = stages[index];
      sources(index).forEach((from) => send(from, station.entry, 0));
      if (stage.kind === "fan") {
        const lead = station.members[0].home;
        const workers = station.members.slice(1, 1 + stage.workers.length);
        workers.forEach((worker, k) => send(lead, worker.home, 0.55 + k * 0.07)); // hands the job out
        if (!spots[index].through) workers.forEach((worker, k) => send(worker.home, lead, 1.75 + k * 0.07)); // and takes the answers back
      }
      if (stage.kind === "pair") {
        const [a, b] = station.members;
        send(a.home, b.home, 0.55);
        send(b.home, a.home, 1.15);
        send(a.home, b.home, 1.75);
      }
      // Some of the work goes back round for another pass
      backs.filter((back) => back.from === index).forEach((back) => route(back).slice(1).forEach((stop, k, rest) => send(k === 0 ? station.entry : rest[k - 1], stop, 1.2 + k * 0.45, 0.45)));
    };

    // The camera leans in toward the station at work, and pulls back when nothing runs
    let distance = 16;
    const shot = { focus: 0, zoom: 1 };
    const aim = () => {
      camera.position.set(shot.focus, distance * 0.56 * shot.zoom, distance * 0.83 * shot.zoom);
      camera.lookAt(shot.focus, 0.1, 0.1);
    };

    const resize = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const extra = depth - 6.6; // a deeper board needs the camera further back
      distance = Math.max(13 * (1 + extra * 0.07), (16 * (1 + extra * 0.024)) / (2 * Math.tan(THREE.MathUtils.degToRad(15)) * camera.aspect));
      camera.updateProjectionMatrix();
      aim();
    };
    resize();
    const watcher = new ResizeObserver(resize);
    watcher.observe(el);

    // Pointer: look around by moving, turn the board by dragging, point at a station to read it
    const look = { x: 0, y: 0 };
    const drag = { on: false, moved: 0, lastX: 0, spin: 0 };
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const targets = stations.flatMap((station, index) =>
      station.members.filter((member) => member.mesh.visible).map((member) => Object.assign(member.mesh, { userData: { index } })),
    );
    let hovered: number | null = null;
    const pointAt = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -(((event.clientY - box.top) / box.height) * 2 - 1));
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(targets, true)[0];
      let found: number | null = null;
      for (let node: THREE.Object3D | null = hit?.object ?? null; node && found === null; node = node.parent) {
        if (typeof node.userData.index === "number") found = node.userData.index;
      }
      if (found !== hovered) {
        hovered = found;
        el.style.cursor = found === null ? "grab" : "pointer";
        live.current.onPeek?.(found);
      }
    };
    const onMove = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      look.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
      look.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
      if (drag.on) {
        const dx = event.clientX - drag.lastX;
        drag.lastX = event.clientX;
        drag.moved += Math.abs(dx);
        drag.spin = THREE.MathUtils.clamp(drag.spin + dx * 0.006, -0.9, 0.9);
      } else if (event.pointerType === "mouse") {
        pointAt(event);
      }
    };
    const onDown = (event: PointerEvent) => {
      drag.on = true;
      drag.moved = 0;
      drag.lastX = event.clientX;
      if (event.pointerType === "mouse") el.style.cursor = "grabbing";
    };
    const onUp = (event: PointerEvent) => {
      if (drag.on && drag.moved < 6) pointAt(event); // a tap, not a drag
      drag.on = false;
      if (event.pointerType === "mouse") el.style.cursor = hovered === null ? "grab" : "pointer";
    };
    const onLeave = () => {
      look.x = 0;
      look.y = 0;
      drag.on = false;
      if (hovered !== null) {
        hovered = null;
        live.current.onPeek?.(null);
      }
    };
    el.style.cursor = "grab";
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointercancel", onLeave);
    let visible = true;
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    seen.observe(el);

    const tint = new THREE.Color();
    const point = new THREE.Vector3();
    const clock = new THREE.Clock();
    const pin = (node: HTMLElement, at: THREE.Vector3, lift: number) => {
      point.copy(at);
      world.localToWorld(point);
      point.y += lift;
      point.project(camera);
      const x = ((point.x + 1) / 2) * el.clientWidth;
      const y = ((1 - point.y) / 2) * el.clientHeight;
      place(node, x, y);
      return [x, y] as const;
    };
    const place = (node: HTMLElement, x: number, y: number) => {
      node.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    };
    // On a small board the names at one station land on top of each other: fan them out around it.
    const spread = (names: { node: HTMLElement; x: number; y: number }[]) => {
      if (names.length < 2 || el.clientWidth >= 640) return;
      const middle = names.reduce((sum, name) => sum + name.y, 0) / names.length;
      const centre = names.reduce((sum, name) => sum + name.x, 0) / names.length;
      const half = Math.max(...names.map((name) => name.node.offsetWidth)) / 2 + 4;
      const x = Math.min(Math.max(centre, half), el.clientWidth - half);
      const top = Math.min(Math.max(middle - ((names.length - 1) * 21) / 2, 12), el.clientHeight - names.length * 21);
      [...names].sort((a, b) => a.y - b.y).forEach((name, row) => place(name.node, x, top + row * 21));
    };
    let before: StoneState[] = stages.map(() => "idle");
    let wasCompleted = false;
    let completedAt = -10;
    let nextDemo = 1.2;
    let frame = 0;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.5);
      const time = clock.elapsedTime;
      const { states, completed } = live.current;
      const lit = live.current.focus ?? hovered;

      const resting = states.every((state) => state === "idle");
      if (!resting && before.every((state) => state === "idle")) clearBeads(); // a run starts: drop the idle loop
      states.forEach((state, index) => {
        if (state === "active" && before[index] !== "active") activate(index);
      });
      // While nothing runs, one bead keeps walking the route so the board is never still
      if (resting && !calm && time > nextDemo) {
        stations.forEach((station, k) => sources(k).forEach((from) => send(from, station.entry, k * 0.5, 0.5)));
        send(stations[count - 1].entry, outbox, count * 0.5, 0.5);
        nextDemo = time + (count + 2) * 0.5 + 1.6;
      }
      if (states.every((state) => state === "idle") && before.some((state) => state !== "idle")) clearBeads();
      if (completed && !wasCompleted) {
        send(stations[stations.length - 1].entry, outbox, 0);
        completedAt = time;
      }
      before = [...states];
      wasCompleted = completed;

      beads = beads.filter((bead) => {
        const t = (time - bead.start) / bead.length;
        if (t < 0) return true;
        if (t >= 1) {
          world.remove(bead.mesh);
          return false;
        }
        bead.mesh.visible = true;
        bead.mesh.position.lerpVectors(bead.from, bead.to, t * t * (3 - 2 * t));
        bead.mesh.position.y += Math.sin(Math.PI * t) * 0.7;
        return true;
      });

      const ease = calm ? 1 : 1 - Math.exp(-dt * 7); // the same speed whatever the frame rate
      stations.forEach((station, index) => {
        const state = states[index] ?? "idle";
        const isGate = stages[index].kind === "gate";
        const color = state === "done" ? C.done : isGate ? (state === "idle" ? C.waiting : C.person) : state === "active" ? C.active : C.idle;
        const names: { node: HTMLElement; x: number; y: number }[] = [];
        station.members.forEach((member) => {
          if (!member.mesh.visible) {
            if (member.label) pin(member.label, member.home, 0);
            return;
          }
          (member.mesh.material as THREE.MeshStandardMaterial).color.lerp(tint.set(color), ease);
          const working = state === "active" && !calm;
          // When the run ends, a cheer travels down the line
          const cheer = calm ? 0 : Math.max(0, Math.sin((time - completedAt - index * 0.12) * 7)) * Math.max(0, 1 - (time - completedAt) / 1.6) * 0.45;
          const bob = cheer + (calm ? 0 : Math.sin(time * (working ? 5 : 1.2) + member.phase) * (working ? 0.07 : 0.025));
          member.mesh.position.y = member.home.y + bob;
          const size = (working && !isGate ? 1 + Math.sin(time * 5 + member.phase) * 0.06 : 1) * (lit === index && resting ? 1.12 : 1);
          member.mesh.scale.setScalar(size);
          if (member.label) {
            const [x, y] = pin(member.label, member.home, isGate ? 1.15 : 0.62);
            names.push({ node: member.label, x, y });
          }
        });
        spread(names);
        if (station.arch) (station.arch.material as THREE.MeshStandardMaterial).color.lerp(tint.set(state === "idle" ? C.arch : C.done), ease);
        pin(station.label, station.front, 0);
        const on = state === "active" || state === "stopped";
        station.label.dataset.on = String(on);
        const now = on || (resting && lit === index); // the one station being looked at, for small screens
        station.members.forEach((member) => {
          if (!member.label) return;
          member.label.dataset.on = String(on || state === "done");
          member.label.dataset.now = String(now);
        });
      });

      const working = states.findIndex((state) => state === "active" || state === "stopped");
      ring.visible = working >= 0 && states[working] === "active" && !calm;
      if (ring.visible) {
        const beat = (time * 0.9) % 1;
        ring.position.set(stations[working].entry.x, 0.13, stations[working].entry.z);
        ring.scale.setScalar(1 + beat * 1.3);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - beat);
      }

      if (calm) {
        world.rotation.y = -0.2 + drag.spin;
      } else {
        const follow = 1 - Math.exp(-dt * 4);
        world.rotation.y += (-0.2 + drag.spin + look.x * 0.14 + Math.sin(time * 0.25) * 0.04 - world.rotation.y) * follow;
        world.rotation.x += (look.y * 0.06 - world.rotation.x) * follow;
        const slow = 1 - Math.exp(-dt * 2.2);
        shot.focus += ((working >= 0 ? 0 : 0) - shot.focus) * slow;
        shot.zoom += ((working >= 0 ? 1 : 1.04) - shot.zoom) * slow;
        aim();
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      seen.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointercancel", onLeave);
      made.forEach((thing) => thing.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      overlay.remove();
    };
  }, [flowId]);

  return <div ref={holder} className="scene" aria-hidden="true" />;
}
