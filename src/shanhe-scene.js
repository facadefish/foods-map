import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { JOURNEYS, exhibitionPoint } from './journey-data.js';
import { ATLAS_FOODS, atlasImage } from './atlas-selection.js';
import { foodCutout } from './content.js';

// Geographic anchors use the terrain projection without editorial offsets.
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
  controls.minDistance = atlas ? .8 : 3.5;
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
  const lines = document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.classList.add('atlas-leaders');
  if (atlas) labelRoot.append(lines);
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
  let regionName = '';
  let regionView = null;
  let terrainModel;
  let provinceFeatures = [];
  const provinceOutline = new THREE.Group();
  scene.add(provinceOutline);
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

  function frameAtlas(nextMode) {
    if (!atlas) return;
    const width=container.clientWidth,height=container.clientHeight;
    if (!width || !height) return;
    camera.setViewOffset(width,height,width>=700?-width*.16:0,nextMode==='region'?-height*.1:0,width,height);
    camera.updateProjectionMatrix();
  }
  function viewFor(id, nextMode) {
    const mobile = container.clientWidth < 700;
    if (nextMode === 'region' && regionView) return regionView;
    if (nextMode === 'overview') {
      if (atlas) {
        const usableWidth=container.clientWidth*(mobile ? .94 : .65);
        const distance=Math.max(11,10/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*(usableWidth/container.clientHeight)));
        const target=new THREE.Vector3(.2,0,-.25);
        return {position:target.clone().add(new THREE.Vector3(.07,.72,.70).normalize().multiplyScalar(Math.min(distance,24))),target};
      }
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
    frameAtlas(nextMode);
    activeId = id;
    if (atlas && nextMode === 'overview' && regionName) { regionName = ''; rebuildLabels(); clearProvince(); }
    mode = nextMode;
    const view = viewFor(id, mode);
    labels.forEach(({ element, id: labelId }) => {
      element.classList.toggle('is-selected', labelId === id);
      element.hidden = !atlas && mode !== 'overview' && labelId !== id;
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
    frameAtlas(mode);
    camera.updateProjectionMatrix();
    select(activeId, mode, true);
    pendingFrames = 3;
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const project = new THREE.Vector3();
  function positionLabels() {
    labels.forEach(label => {
      project.copy(label.display || label.position).project(camera);
      const visible = project.z > -1 && project.z < 1 && Math.abs(project.x) < 1.08 && Math.abs(project.y) < 1.08;
      const x = (project.x * .5 + .5) * container.clientWidth;
      const y = (-project.y * .5 + .5) * container.clientHeight;
      // Project fixed map-space positions, including during camera transitions.
      // Never clamp, re-pack or interpolate screen positions.
      if (label.leader) {
        const anchor=label.position.clone().project(camera);
        label.leader.setAttribute('x1', (anchor.x*.5+.5)*container.clientWidth); label.leader.setAttribute('y1', (-anchor.y*.5+.5)*container.clientHeight);
        label.leader.setAttribute('x2', x); label.leader.setAttribute('y2', y - 12);
        label.leader.style.visibility = visible ? 'visible' : 'hidden';
      }
      label.element.style.opacity = visible ? '1' : '0';
      label.element.style.visibility = visible ? 'visible' : 'hidden';
      label.element.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      label.element.style.zIndex = label.id === activeId ? '5' : String(Math.round((1-project.z)*100));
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
      changed = changed || dishes.size > 0;
    }
    if (controls.update()) changed = true;
    if (changed || userDragging) {
      renderer.render(scene, camera);
      positionLabels();
      pendingFrames = Math.max(0, pendingFrames - 1);
      // Real renderer counters are available for production acceptance, not UI.
      renderer.domElement.dataset.viewProjection = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements.join(',');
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
      terrainModel = terrain;
      if (atlas) terrain.traverse(node => {
        if (!node.isMesh) return;
        node.castShadow=false;
        const colors = node.geometry.attributes.color;
        if (colors) {
          const color = new THREE.Color();
          for (let i = 0; i < colors.count; i++) {
            const value = Math.max(0, Math.min(1, (colors.getX(i) - .018) / .07));
            color.set('#106976').lerp(new THREE.Color('#d7b76c'), value ** 1.3);
            colors.setXYZ(i, color.r, color.g, color.b);
          }
          const positions=node.geometry.attributes.position;
          const coast=[];
          for(let i=0;i<positions.count;i++)if(positions.getY(i)<-.10)coast.push([positions.getX(i),positions.getZ(i)]);
          const rgba=new Float32Array(colors.count*4);
          for(let i=0;i<colors.count;i++){
            let distance=.14;
            const x=positions.getX(i),z=positions.getZ(i);
            for(const [cx,cz] of coast){if(Math.abs(x-cx)<distance&&Math.abs(z-cz)<distance)distance=Math.min(distance,Math.hypot(x-cx,z-cz));}
            rgba.set([colors.getX(i),colors.getY(i),colors.getZ(i),THREE.MathUtils.smoothstep(distance,0,.14)],i*4);
          }
          // Fade only the narrow shoreline band, including the vertical skirt.
          node.geometry.setAttribute('color',new THREE.BufferAttribute(rgba,4));
          colors.needsUpdate = true;
        }
        for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
          material.roughness = .94; material.metalness = .04;
          material.transparent = true;

        }
      });
      scene.add(terrain);
    }
    select(activeId, 'overview', true);
    resize();
    visibility();
    await Promise.all((atlas ? [] : dishOnly ? JOURNEYS.filter(j => j.id === selectedId && j.model) : JOURNEYS.filter(j=>j.model)).map(async (journey, index) => {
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
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}map/china-atlas-lines.geojson`, { signal });
        if (!response.ok) throw new Error('Province boundaries unavailable');
        provinceFeatures = (await response.json()).features.filter(f => f.properties.kind === 'boundary');
      } catch (error) { if (error.name === 'AbortError') throw error; }
      rebuildLabels();
    }
    if (signal.aborted) throw new DOMException('Scene unmounted', 'AbortError');
    renderer.domElement.dataset.loadedModels = String(dishes.size + (dishOnly ? 0 : 1));
    select(activeId, mode, true);
  } catch (error) {
    dispose();
    throw error;
  }
  function groundPoint(lng, lat) {
    const point = new THREE.Vector3(...exhibitionPoint([lng, lat], .08));
    if (terrainModel) {
      terrainModel.updateMatrixWorld(true);
      const hit = new THREE.Raycaster(new THREE.Vector3(point.x, 4, point.z), new THREE.Vector3(0,-1,0)).intersectObject(terrainModel, true)[0];
      if (hit) point.y = hit.point.y + .035;
    }
    return point;
  }
  function clearProvince() {
    disposeObject(provinceOutline);
    provinceOutline.clear();
    delete container.dataset.region;
  }
  function rebuildLabels() {
    labels.forEach(label => { label.element.remove(); label.leader?.remove(); });
    labels.length = 0;
    disposeObject(decorative); decorative.clear();
    const groups = [];
    if (regionName) {
      const byPoint = new Map();
      foods.filter(f=>f.origin.province===regionName).forEach(food=>{
        const key = `${food.origin.lng},${food.origin.lat}`;
        if (!byPoint.has(key)) byPoint.set(key, []);
        byPoint.get(key).push(food);
      });
      groups.push(...byPoint.values());
    } else ATLAS_FOODS.forEach(id=>groups.push([foods.find(f=>f.id===id)]));
    for (const members of groups) {
      const food = members.find(f=>ATLAS_FOODS.includes(f.id)) || members[0];
      const place = document.createElement('div');
      place.className = 'atlas-place';
      place.dataset.foodIds = members.map(f=>f.id).join(',');
      const cards = document.createElement('div');
        cards.className = 'atlas-place-cards';
        cards.style.setProperty('--place-columns', members.length > 6 ? 3 : members.length > 2 ? 2 : 1);
      place.append(cards);
      if (members.length > 1) {
        const caption = document.createElement('small');
        caption.className = 'atlas-place-caption';
        caption.textContent = `${members.length} 味 · 同一地域坐标`;
        place.append(caption);
      }
      for (const member of members) {
      const element = document.createElement('button');
      element.type = 'button'; element.className = 'shanhe-place-label atlas-food-label atlas-dish';
      element.style.setProperty('--taste-order',String(labels.length));
      element.dataset.featuredId = member.id; element.dataset.foodIds = member.id;
      const source = ATLAS_FOODS.includes(member.id) ? atlasImage(member.id) : foodCutout(member);
      if (source) {
        const img=document.createElement('img');img.src=source;img.alt='';img.draggable=false;
        if(!ATLAS_FOODS.includes(member.id) && !source.includes('/atlas/'))img.className='atlas-local-art';
        img.addEventListener('error',()=>{img.hidden=true;element.classList.add('art-unavailable');},{signal});
        element.append(img);
      } else element.classList.add('art-unavailable');
      const steam=document.createElement('i');steam.className='dish-aroma';steam.setAttribute('aria-hidden','true');element.append(steam);
      const name=document.createElement('span');name.textContent=member.name;element.append(name);
      const small=document.createElement('small');small.textContent=member.origin.province;element.append(small);
      element.title=`${member.name} · ${member.origin.city || member.origin.province} · 地域文化展示点`;
      element.setAttribute('aria-label',`${member.origin.province}：${member.name}`);
      element.addEventListener('click',()=>onPlaceSelect([member],element),{signal});
      cards.append(element);
      }
      labelRoot.append(place);
      const position=groundPoint(food.origin.lng,food.origin.lat);
      const leader=document.createElementNS('http://www.w3.org/2000/svg','line');leader.dataset.foodId=food.id;lines.append(leader);
      const display=position.clone();
      place.dataset.mapPosition=display.toArray().join(',');
      place.dataset.anchorPosition=position.toArray().join(',');
      place.dataset.coordinates=[food.origin.lng,food.origin.lat].join(',');
      labels.push({id:food.id,element:place,position,display,leader});
      const beacon=new THREE.Mesh(new THREE.RingGeometry(.018,.027,24),new THREE.MeshBasicMaterial({color:'#f7dc9d',side:THREE.DoubleSide}));
      beacon.rotation.x=-Math.PI/2;beacon.position.copy(position);decorative.add(beacon);
    }
    pendingFrames=3;
  }
  function moveTo(view) {
    if (still || reduced.matches) { camera.position.copy(view.position); controls.target.copy(view.target); controls.update(); transition=null; }
    else transition={from:camera.position.clone(),targetFrom:controls.target.clone(),...view,start:performance.now(),duration:1300};
    pendingFrames=4;
  }
  function focusProvince(name) {
    const members=foods.filter(f=>f.origin.province===name);
    if(!members.length) {select(activeId,'overview');return;}
      regionName=name;mode='region';clearProvince();container.dataset.region=name;
      frameAtlas(mode);
    const feature=provinceFeatures.find(f=>f.properties.shapeNameZh===name);
    const polygons=feature ? (feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates) : [];
    const bounds=new THREE.Box3();
    // Fit the main polygon; small offshore islands stay in the source geometry.
    const main=[...polygons].sort((a,b)=>b[0].length-a[0].length)[0];
    (main?.[0]||members.map(f=>[f.origin.lng,f.origin.lat])).forEach(([lng,lat])=>bounds.expandByPoint(groundPoint(lng,lat)));
    for(const polygon of polygons) for(const ring of polygon) {
      const points=ring.map(([lng,lat])=>groundPoint(lng,lat).add(new THREE.Vector3(0,.025,0)));
      provinceOutline.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#f8d28d',transparent:true,opacity:.95,depthTest:false})));
    }
    const point=bounds.getCenter(new THREE.Vector3());
    const size=bounds.getSize(new THREE.Vector3());
    const aspect=(container.clientWidth<700?container.clientWidth:container.clientWidth*.6)/container.clientHeight;
    const distance=THREE.MathUtils.clamp(Math.max(size.z*1.25,size.x/aspect)/ (2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.35,1.3,17);
    regionView={position:point.clone().add(new THREE.Vector3(0,distance*.82,distance*.58)),target:point};
    rebuildLabels();moveTo(regionView);
  }
  return {
    select,
    focusProvince,
    focusRegion(lng, lat, id) {
      if(id){activeId=id;labelRoot.querySelectorAll('[data-featured-id]').forEach(element=>element.classList.toggle('is-selected',element.dataset.featuredId===id));}
      if(regionName) {pendingFrames=3;return;}
      const point=groundPoint(lng,lat);
      moveTo({position:point.clone().add(new THREE.Vector3(.1,3.7,3.8)),target:point});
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
