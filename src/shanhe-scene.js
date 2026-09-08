import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { JOURNEYS, exhibitionPoint } from './journey-data.js';
import { foodPointData } from './map-points.js';

const MODEL_BASE = `${import.meta.env.BASE_URL}models/shiwei/`;
const DISPLAY_POSITIONS = {
  'food-022': [2.0, 1.12, 1.6],
  'food-067': [3.12, 1.05, -.20],
  'food-068': [-.25, 1.3, 1.25],
  'food-070': [1.55, 1.25, -1.8],
};

// One Three.js renderer owns the scene. MapLibre lives on separate routes.
// Return cleanup before routing away; late requests never attach to a new page.
export async function createShanheScene(container, { selectedId, onSelect, still: initialStill, signal, foods = [], onPlaceSelect, dishOnly = false }) {
  const atlas = foods.length > 0;
  const positions = atlas ? Object.fromEntries(JOURNEYS.map(j => [j.id, exhibitionPoint(j.location, .35)])) : DISPLAY_POSITIONS;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(atlas ? '#c7b68c' : '#e9e1d1', 24, 48);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 1.8));
  renderer.setClearColor(0xeee6d6, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = atlas ? .76 : .98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-label', '三维山河与美食模型，可拖动旋转；也可使用场景控制按钮');
  renderer.domElement.setAttribute('role', 'img');
  container.prepend(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 65);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .075;
  controls.enablePan = atlas;
  controls.screenSpacePanning = false;
  controls.minDistance = 3.5;
  controls.maxDistance = 24;
  controls.minPolarAngle = .25;
  controls.maxPolarAngle = Math.PI * .45;
  controls.rotateSpeed = .43;
  controls.zoomSpeed = .6;
  controls.autoRotate = false;

  const environmentScene = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(environmentScene, .04);
  scene.environment = environment.texture;
  scene.environmentIntensity = atlas ? .18 : .35;
  environmentScene.dispose();
  pmrem.dispose();
  const ambient = new THREE.HemisphereLight('#fff2cd', '#154b55', .85);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight('#ffe4b2', 2.8);
  sun.position.set(-3, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: .1, far: 25 });
  sun.shadow.bias = -.001;
  sun.shadow.normalBias = .025;
  sun.shadow.radius = 3;
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#84d3cc', 1.2);
  rim.position.set(2, 4, -5);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(45, 45), new THREE.ShadowMaterial({ color: '#526346', opacity: .18 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.135;
  floor.receiveShadow = true;
  scene.add(floor);
  const dishes = new Map();
  const decorative = new THREE.Group();
  scene.add(decorative);
  const labelRoot = container.querySelector('.shanhe-place-labels');
  const labels = [];
  let disposed = false;
  let inView = true;
  let contextUnavailable = false;
  let mode = 'overview';
  let activeId = selectedId;
  let still = initialStill;
  let transition = null;
  let pendingFrames = 3;
  let userDragging = false;
  let lastTime = 0;
  let currentTime = 0;
  document.fonts.ready.then(() => { if (!disposed) pendingFrames = 3; });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function disposeObject(object) {
    const geometries = new Set();
    const materials = new Set();
    object.traverse(node => {
      if (node.geometry) geometries.add(node.geometry);
      const list = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
      list.forEach(mat => materials.add(mat));
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(mat => {
      Object.values(mat).forEach(value => { if (value?.isTexture && value !== environment.texture) value.dispose(); });
      mat.dispose();
    });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    viewportObserver.disconnect();
    controls.dispose();
    document.removeEventListener('visibilitychange', visibility);
    reduced.removeEventListener('change', motionPreference);
    renderer.domElement.removeEventListener('pointerdown', pointerDown);
    renderer.domElement.removeEventListener('pointerup', pointerUp);
    renderer.domElement.removeEventListener('webglcontextlost', contextLost);
    signal.removeEventListener('abort', dispose);
    disposeObject(scene);
    environment.dispose();
    renderer.dispose();
    if (!contextUnavailable) renderer.forceContextLoss();
    renderer.domElement.remove();
    labelRoot.replaceChildren();
  }

  function viewFor(id, nextMode) {
    const mobile = container.clientWidth < 700;
    if (nextMode === 'overview') {
      if (atlas) return mobile
        ? { position: new THREE.Vector3(1.4, 9.4, 9.4), target: new THREE.Vector3(.7, 0, 0) }
        : { position: new THREE.Vector3(1.3, 7.4, 7.2), target: new THREE.Vector3(.2, 0, -.25) };
      return mobile
        ? { position: new THREE.Vector3(1.5, 12.2, 16.5), target: new THREE.Vector3(.4, .1, .1) }
        : { position: container.clientWidth < 1100 ? new THREE.Vector3(2, 10.1, 15.1) : new THREE.Vector3(2.0, 7.8, 11.6), target: new THREE.Vector3(.35, .15, 0) };
    }
    const journey = JOURNEYS.find(item => item.id === id);
    if (nextMode === 'place') {
      const point = new THREE.Vector3(...exhibitionPoint(journey.location));
      return { position: point.clone().add(mobile ? new THREE.Vector3(.4, 6, 7) : new THREE.Vector3(1, 5.5, 6.4)), target: point };
    }
    const target = new THREE.Vector3(...positions[id]);
    target.y += .20;
    return { position: target.clone().add(mobile ? new THREE.Vector3(.25, 2.55, 4.6) : new THREE.Vector3(1.0, 2.55, 4.7)), target };
  }

  function select(id, nextMode = 'dish', immediate = false) {
    activeId = id;
    mode = nextMode;
    const view = viewFor(id, mode);
    labels.forEach(({ element, id: labelId }) => {
      element.classList.toggle('is-selected', labelId === id);
      element.hidden = mode !== 'overview' && labelId !== id;
    });
    dishes.forEach((group, dishId) => {
      group.visible = mode === 'overview' || id === dishId;
      group.scale.setScalar(atlas ? .24 : mode === 'dish' && id === dishId ? 1.16 : mode === 'place' ? .48 : .69);
    });
    decorative.visible = mode !== 'dish';
    if (immediate || still || reduced.matches) {
      camera.position.copy(view.position);
      controls.target.copy(view.target);
      controls.update();
      transition = null;
    } else {
      transition = { from: camera.position.clone(), targetFrom: controls.target.clone(), ...view, start: performance.now(), duration: 1450 };
    }
    pendingFrames = 3;
  }

  function resize() {
    if (disposed || !container.clientWidth || !container.clientHeight) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Reserve the left reading column without moving semantic text into WebGL.
    if (atlas && width >= 1000) camera.setViewOffset(width, height, -width * .07, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    select(activeId, mode, true);
    pendingFrames = 3;
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const project = new THREE.Vector3();
  function positionLabels() {
    const boxes = [];
    labels.forEach(label => {
      project.copy(label.position).project(camera);
      let visible = project.z < 1 && Math.abs(project.x) < .95 && Math.abs(project.y) < .92;
      const x = (project.x * .5 + .5) * container.clientWidth, y = (-project.y * .5 + .5) * container.clientHeight;
      if (atlas) {
        // Labels keep their geographical anchor. Collisions reveal on zoom;
        // every co-located food remains reachable in the selected place list.
        const w = label.element.offsetWidth || 82, ht = label.element.offsetHeight || 40;
        const rect = [x - w / 2, y - ht, x + w / 2, y];
        visible = visible && !boxes.some(b => rect[0] < b[2] + 2 && rect[2] > b[0] - 2 && rect[1] < b[3] + 3 && rect[3] > b[1] - 3);
        if (visible) boxes.push(rect);
      }
      label.element.style.opacity = visible ? '1' : '0';
      label.element.style.visibility = visible ? 'visible' : 'hidden';
      label.element.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    });
  }

  function renderFrame(time) {
    if (disposed || document.hidden || !inView || contextUnavailable) return;
    const delta = Math.min((time - lastTime) / 1000 || 0, .05);
    lastTime = time;
    const moving = !still && !reduced.matches;
    let changed = pendingFrames > 0;
    if (transition) {
      const t = Math.min(1, (time - transition.start) / transition.duration);
      const eased = t * t * (3 - 2 * t);
      camera.position.lerpVectors(transition.from, transition.position, eased);
      controls.target.lerpVectors(transition.targetFrom, transition.target, eased);
      if (t === 1) transition = null;
      changed = true;
    }
    if (moving) {
      currentTime += delta;
      dishes.forEach((group, id) => {
        group.position.y = positions[id][1] + Math.sin(currentTime * .6 + JOURNEYS.findIndex(item => item.id === id)) * .026;
      });
      changed = true;
    }
    if (controls.update()) changed = true;
    if (changed || userDragging) {
      renderer.render(scene, camera);
      positionLabels();
      pendingFrames = Math.max(0, pendingFrames - 1);
      // Real renderer counters are available for production acceptance, not UI.
      renderer.domElement.dataset.drawCalls = String(renderer.info.render.calls);
      renderer.domElement.dataset.triangles = String(renderer.info.render.triangles);
      renderer.domElement.dataset.mode = mode;
    }
  }

  function visibility() {
    renderer.setAnimationLoop(document.hidden || !inView || contextUnavailable ? null : renderFrame);
    pendingFrames = 2;
  }
  function motionPreference() { still = reduced.matches; pendingFrames = 2; }
  let down = null;
  function pointerDown(event) { down = { x: event.clientX, y: event.clientY }; }
  function pointerUp(event) {
    if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 7) { down = null; return; }
    down = null;
    const rect = renderer.domElement.getBoundingClientRect();
    const pointer = new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);
    const targets = [...dishes.values()].filter(group => group.visible);
    const hit = raycaster.intersectObjects(targets, true)[0];
    if (hit) {
      let object = hit.object;
      while (object && !object.userData.foodId) object = object.parent;
      if (object) onSelect(object.userData.foodId);
    }
  }
  function contextLost(event) {
    event.preventDefault();
    contextUnavailable = true;
    delete container.dataset.ready;
    const root = container.closest('.shanhe-page');
    root.dataset.scene = 'fallback';
    root.querySelector('.shanhe-scene-status').textContent = '立体场景已暂停，故事仍可完整阅读';
    root.querySelectorAll('.shanhe-scene-tools button').forEach(button => { button.disabled = true; });
    renderer.setAnimationLoop(null);
  }
  controls.addEventListener('start', () => { transition = null; userDragging = true; pendingFrames = 2; });
  controls.addEventListener('end', () => { userDragging = false; pendingFrames = 10; });
  renderer.domElement.addEventListener('pointerdown', pointerDown);
  renderer.domElement.addEventListener('pointerup', pointerUp);
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  document.addEventListener('visibilitychange', visibility);
  reduced.addEventListener('change', motionPreference);
  signal.addEventListener('abort', dispose, { once: true });
  const viewportObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!disposed) visibility();
  });
  viewportObserver.observe(container);

  try {
    const loader = new GLTFLoader();
    async function loadModel(filename) {
      const response = await fetch(`${MODEL_BASE}${filename}.glb`, { signal });
      if (!response.ok) throw new Error(`Model ${filename}: HTTP ${response.status}`);
      const result = await loader.parseAsync(await response.arrayBuffer(), MODEL_BASE);
      if (disposed || signal.aborted) { disposeObject(result.scene); throw new DOMException('Scene unmounted', 'AbortError'); }
      result.scene.traverse(object => {
        if (!object.isMesh) return;
        object.castShadow = true;
        object.receiveShadow = true;
      });
      return result.scene;
    }
    if (!dishOnly) {
      const terrain = await loadModel('shanhe-relief');
      if (atlas) terrain.scale.y = .46;
      if (atlas) terrain.traverse(node => {
        if (!node.isMesh) return;
        const colors = node.geometry.attributes.color;
        if (colors) {
          const color = new THREE.Color();
          for (let i = 0; i < colors.count; i++) {
            const value = Math.max(0, Math.min(1, (colors.getX(i) - .018) / .07));
            color.set('#106976').lerp(new THREE.Color('#d7b76c'), value ** 1.3);
            colors.setXYZ(i, color.r, color.g, color.b);
          }
          colors.needsUpdate = true;
        }
        for (const material of Array.isArray(node.material) ? node.material : [node.material]) { material.roughness = .83; material.metalness = .12; }
      });
      scene.add(terrain);
    }
    select(activeId, 'overview', true);
    resize();
    visibility();
    await Promise.all((dishOnly ? JOURNEYS.filter(j => j.id === selectedId) : JOURNEYS).map(async (journey, index) => {
      const group = await loadModel(journey.model);
      group.position.set(...positions[journey.id]);
      group.rotation.y = [-.20, -.30, .25, .15][index];
      group.scale.setScalar(.69);
      group.userData.foodId = journey.id;
      scene.add(group);
      dishes.set(journey.id, group);
      if (atlas || dishOnly) return;
      const point = new THREE.Vector3(...exhibitionPoint(journey.location));
      const display = group.position.clone();
      const points = [point, point.clone().setY(.58), display];
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: '#c4a05c', transparent: true, opacity: .67 }));
      decorative.add(line);
      const halo = new THREE.Mesh(new THREE.RingGeometry(.08, .095, 40), new THREE.MeshBasicMaterial({ color: '#e4c58a', side: THREE.DoubleSide, transparent: true, opacity: .9 }));
      halo.rotation.x = -Math.PI / 2;
      halo.position.copy(point);
      decorative.add(halo);
      const element = document.createElement('span');
      element.className = 'shanhe-place-label';
      element.textContent = journey.region;
      const small = document.createElement('small');
      small.textContent = journey.name;
      element.append(small);
      labelRoot.append(element);
      labels.push({ id: journey.id, element, position: new THREE.Vector3(display.x + .35, display.y - .15, display.z + .25) });
    }));
    if (atlas) {
      const groups = foodPointData(foods, new Set()).features.sort((a, b) => b.properties.food_count - a.properties.food_count);
      for (const group of groups) {
        const ids = JSON.parse(group.properties.foodIds);
        const members = ids.map(id => foods.find(food => food.id === id));
        const food = members.find(f => JOURNEYS.some(j => j.id === f.id)) || members[0];
        const element = document.createElement('button');
        element.type = 'button'; element.className = 'shanhe-place-label atlas-food-label';
        element.dataset.foodIds = ids.join(',');
        element.textContent = food.name;
        const small = document.createElement('small'); small.textContent = `${food.origin.province} · ${ids.length} 味`; element.append(small);
        element.title = members.map(f => f.name).join('、');
        element.setAttribute('aria-label', `${food.origin.province}：${members.map(f => f.name).join('、')}`);
        element.addEventListener('click', () => onPlaceSelect(members, element), { signal });
        labelRoot.append(element);
        const position = new THREE.Vector3(...exhibitionPoint(group.geometry.coordinates, .36));
        labels.push({ id: food.id, element, position });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(.024, 6, 6), new THREE.MeshBasicMaterial({ color: '#f7dc9d' }));
        beacon.position.copy(position); decorative.add(beacon);
      }
    }
    if (signal.aborted) throw new DOMException('Scene unmounted', 'AbortError');
    renderer.domElement.dataset.loadedModels = String(dishes.size + (dishOnly ? 0 : 1));
    select(activeId, mode, true);
  } catch (error) {
    dispose();
    throw error;
  }
  return {
    select,
    focusRegion(lng, lat) {
      const point = new THREE.Vector3(...exhibitionPoint([lng, lat], .25));
      camera.position.copy(point).add(new THREE.Vector3(.3, 5.3, 5.4));
      controls.target.copy(point); transition = null; pendingFrames = 4;
    },
    zoom(factor) {
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(offset); transition = null; pendingFrames = 3;
    },
    rotate(angle) {
      transition = null;
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      camera.position.copy(controls.target).add(offset);
      pendingFrames = 3;
    },
    setStill(value) { still = value; transition = null; pendingFrames = 3; },
    dispose,
  };
}
