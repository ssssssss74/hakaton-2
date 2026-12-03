import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AnimatePresence, motion } from 'motion/react';
import { CASE_02_KNIFE_NOTE } from '../data/caseData';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  ChevronUp,
  Crosshair,
  Eye,
  FileText,
  Flashlight,
  Maximize2,
  Minimize2,
  RotateCw,
  ScanLine,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import { buildProceduralCrimeScene, BuiltCrimeScene } from '../scene/crimeSceneBuilder';
import {
  FORENSIC_EVIDENCE_CATALOG,
  ForensicEvidenceInfo,
  resolveEvidenceInfo,
} from '../scene/evidenceCatalog';
import { DigitalCustodyPassport } from './DigitalCustodyPassport';

interface ThreeDSceneViewerProps {
  pinnedClues: string[];
  onTogglePinClue: (clueId: string) => void;
  fullViewport?: boolean;
  /** Ota elementni to'liq egallaydi (taqdimot slaydi uchun) */
  fill?: boolean;
  chainBroken?: boolean;
  investigatorName?: string;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _moveDir = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();
const _centerNdc = new THREE.Vector2(0, 0);
const _lookMat = new THREE.Matrix4();
const _targetQuat = new THREE.Quaternion();
const _targetPos = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function findDalilName(obj: THREE.Object3D | null): string | null {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (typeof curr.userData?.evidenceId === 'string' && curr.userData.evidenceId.startsWith('Dalil_')) {
      return curr.userData.evidenceId;
    }
    if (curr.name && curr.name.startsWith('Dalil_')) {
      return curr.name;
    }
    curr = curr.parent;
  }
  return null;
}

const ThreeDSceneViewerInner: React.FC<ThreeDSceneViewerProps> = ({
  pinnedClues,
  onTogglePinClue,
  fullViewport = false,
  fill = false,
  chainBroken = false,
  investigatorName,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedEvidence, setSelectedEvidence] = useState<ForensicEvidenceInfo | null>(null);
  const [hoveredEvidenceName, setHoveredEvidenceName] = useState<string | null>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [uvScannerOn, setUvScannerOn] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [customModelLabel, setCustomModelLabel] = useState<string | null>(null);
  const [modelError, setModelError] = useState<string | null>(null);
  const [expertiseModalOpen, setExpertiseModalOpen] = useState(false);
  const [viewedIds, setViewedIds] = useState<string[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hashCopied, setHashCopied] = useState(false);

  // Release pointer lock automatically whenever any evidence card or expertise modal opens
  useEffect(() => {
    if (selectedEvidence || expertiseModalOpen) {
      try {
        document.exitPointerLock?.();
      } catch {
        // Ignore if pointer lock is not active
      }
    }
  }, [selectedEvidence, expertiseModalOpen]);

  // Refs bridging React UI controls into the single stable WebGL lifecycle
  const flashlightRef = useRef(flashlightOn);
  const cameraTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(0, 1.6, 2.35),
    lookAt: new THREE.Vector3(0, 0.95, -0.9),
  });
  const selectedIdRef = useRef<string | null>(null);
  const sceneApiRef = useRef<{
    lockPointer: () => void;
    resetCamera: () => void;
    focusEvidence: (ev: ForensicEvidenceInfo) => void;
    zoom: (dir: 1 | -1) => void;
    loadGlbFile: (file: File) => void;
    loadDefaultGlb: () => void;
    restoreDefaultRoom: () => void;
  } | null>(null);

  useEffect(() => {
    flashlightRef.current = flashlightOn;
  }, [flashlightOn]);

  useEffect(() => {
    selectedIdRef.current = selectedEvidence?.id ?? null;
    if (selectedEvidence) setViewedIds((s) => (s.includes(selectedEvidence.id) ? s : [...s, selectedEvidence.id]));
  }, [selectedEvidence]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090e18);
    scene.fog = new THREE.FogExp2(0x090e18, 0.065);

    const width = mountEl.clientWidth || 960;
    const height = mountEl.clientHeight || 560;
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.08, 60);
    camera.position.set(0, 1.6, 2.35);
    camera.lookAt(0, 0.98, -0.95);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    // Mandatory studio environment map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Warm/cool night forensic lighting rig (<= 3 shadow casters)
    const hemiLight = new THREE.HemisphereLight(0x6088c8, 0x1a1512, 0.65);
    scene.add(hemiLight);

    const ceilingLight = new THREE.PointLight(0xffdfb0, 5.2, 12, 1.6);
    ceilingLight.position.set(0, 2.35, -0.75);
    if (!isSoftwareGl) {
      ceilingLight.castShadow = true;
      ceilingLight.shadow.mapSize.set(1024, 1024);
      ceilingLight.shadow.bias = -0.002;
      ceilingLight.shadow.normalBias = 0.02;
    }
    scene.add(ceilingLight);

    const moonlightFill = new THREE.DirectionalLight(0x5b8def, 1.15);
    moonlightFill.position.set(-4.2, 2.4, -0.5);
    moonlightFill.target.position.set(0.4, 0.8, -0.8);
    scene.add(moonlightFill, moonlightFill.target);

    // Investigator handheld flashlight attached to camera
    const flashlight = new THREE.SpotLight(0xfff4e0, 4.5, 9, Math.PI / 5.5, 0.55, 1.5);
    flashlight.position.set(0.14, -0.1, 0);
    flashlight.target.position.set(0, -0.08, -3);
    camera.add(flashlight, flashlight.target);
    scene.add(camera);

    // Build default procedural crime scene room
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    let activeProcedural: BuiltCrimeScene | null = buildProceduralCrimeScene(maxAnisotropy);
    let customGltfRoot: THREE.Object3D | null = null;
    let currentInteractables: THREE.Object3D[] = activeProcedural.interactables;
    let roomBounds = activeProcedural.roomBounds;
    scene.add(activeProcedural.root);

    // PointerLockControls for authentic WASD + Mouse-Look walkthrough
    const controls = new PointerLockControls(camera, renderer.domElement);
    const onLock = () => {
      cameraTransitionRef.current.active = false;
      setIsPointerLocked(true);
    };
    const onUnlock = () => setIsPointerLocked(false);
    controls.addEventListener('lock', onLock);
    controls.addEventListener('unlock', onUnlock);

    // Tanlangan dalil: markeri oltin rangda yonadi, ostida yupqa halqa (bitta mesh, kadr uchun arzon)
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xe0b65f,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 56), haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.visible = false;
    halo.renderOrder = 2;
    scene.add(halo);
    let hlId: string | null = null;
    let hlMats: THREE.MeshStandardMaterial[] = [];
    let elapsed = 0;
    const _hlBox = new THREE.Box3();
    const _hlCenter = new THREE.Vector3();
    const _hlSize = new THREE.Vector3();
    const findEvidenceObject = (id: string): THREE.Object3D | null =>
      activeProcedural?.evidenceGroups.get(id) ?? customGltfRoot?.getObjectByName(id) ?? null;
    const applyHighlight = (id: string | null) => {
      hlMats.forEach((m) => {
        m.emissive.setHex(0x000000);
        m.emissiveIntensity = 1;
      });
      hlMats = [];
      hlId = id;
      halo.visible = false;
      if (!id) return;
      const obj = findEvidenceObject(id);
      if (!obj) return;
      obj.traverse((ch) => {
        const mesh = ch as THREE.Mesh;
        if (ch.userData.isEvidenceMarker && mesh.isMesh) {
          const m = mesh.material as THREE.MeshStandardMaterial;
          if (m && 'emissive' in m && !hlMats.includes(m)) {
            m.emissive.setHex(0xe0b65f);
            hlMats.push(m);
          }
        }
      });
      _hlBox.setFromObject(obj);
      _hlBox.getCenter(_hlCenter);
      _hlBox.getSize(_hlSize);
      const r = THREE.MathUtils.clamp(Math.max(_hlSize.x, _hlSize.z) * 0.62, 0.12, 0.9);
      halo.scale.set(r, r, 1);
      halo.position.set(_hlCenter.x, _hlBox.min.y + 0.004, _hlCenter.z);
      halo.visible = true;
    };
    // Katalogda tayyor ko'rish nuqtasi bo'lmagan (yuklangan modeldagi) dalil uchun kamera nuqtasi
    const focusTargetFor = (ev: ForensicEvidenceInfo) => {
      if (FORENSIC_EVIDENCE_CATALOG[ev.id]) {
        return { pos: new THREE.Vector3(...ev.focusPosition), lookAt: new THREE.Vector3(...ev.focusLookAt) };
      }
      const obj = findEvidenceObject(ev.id);
      if (!obj) return { pos: new THREE.Vector3(...ev.focusPosition), lookAt: new THREE.Vector3(...ev.focusLookAt) };
      _hlBox.setFromObject(obj);
      const c = _hlBox.getCenter(new THREE.Vector3());
      const s = _hlBox.getSize(new THREE.Vector3());
      const d = Math.max(0.8, Math.max(s.x, s.y, s.z) * 1.8);
      return { pos: new THREE.Vector3(c.x, Math.max(1.1, c.y + d * 0.55), c.z + d), lookAt: c };
    };
    const focusOn = (ev: ForensicEvidenceInfo) => {
      const f = focusTargetFor(ev);
      cameraTransitionRef.current = { active: true, pos: f.pos, lookAt: f.lookAt };
    };

    // WASD + Arrow key movement state
    const keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
    };

    const isInputFocused = () => {
      const tag = document.activeElement?.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isInputFocused()) return;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.forward = true;
          cameraTransitionRef.current.active = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keys.backward = true;
          cameraTransitionRef.current.active = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.left = true;
          cameraTransitionRef.current.active = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.right = true;
          cameraTransitionRef.current.active = false;
          break;
        case 'KeyF':
          setFlashlightOn((v) => !v);
          break;
        case 'KeyH':
          setDockCollapsed((v) => !v);
          break;
        case 'KeyE':
          if (controls.isLocked) {
            pickFromCenter();
          }
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keys.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.right = false;
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Raycaster & Drag-to-Look Fallback (works seamlessly inside iframes too!)
    const raycaster = new THREE.Raycaster();
    raycaster.far = 14;
    let isDraggingLook = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointerPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');

    const pickFromCenter = () => {
      raycaster.setFromCamera(_centerNdc, camera);
      const hits = raycaster.intersectObjects(currentInteractables, true);
      if (hits.length > 0) {
        const dalil = findDalilName(hits[0].object);
        if (dalil) {
          setSelectedEvidence(resolveEvidenceInfo(dalil));
          if (controls.isLocked) controls.unlock();
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (controls.isLocked) {
        pickFromCenter();
        return;
      }
      isDraggingLook = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPointerPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();

      if (isDraggingLook && !controls.isLocked) {
        const dx = e.clientX - lastPointerPos.x;
        const dy = e.clientY - lastPointerPos.y;
        lastPointerPos = { x: e.clientX, y: e.clientY };
        cameraTransitionRef.current.active = false;

        euler.setFromQuaternion(camera.quaternion);
        euler.y -= dx * 0.0038;
        euler.x = THREE.MathUtils.clamp(euler.x - dy * 0.0038, -Math.PI / 2.2, Math.PI / 2.2);
        camera.quaternion.setFromEuler(euler);
        return;
      }

      // Throttled hover raycast for pointer cursor + hovered label
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;

      if (controls.isLocked) {
        raycaster.setFromCamera(_centerNdc, camera);
      } else {
        _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_mouseNdc, camera);
      }

      const hits = raycaster.intersectObjects(currentInteractables, true);
      const dalil = hits.length > 0 ? findDalilName(hits[0].object) : null;
      renderer.domElement.style.cursor = dalil ? 'pointer' : isDraggingLook ? 'grabbing' : 'grab';
      setHoveredEvidenceName(dalil);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDraggingLook) return;
      isDraggingLook = false;

      const movedDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (movedDist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_mouseNdc, camera);
        const hits = raycaster.intersectObjects(currentInteractables, true);
        const dalil = hits.length > 0 ? findDalilName(hits[0].object) : null;
        if (dalil) {
          const info = resolveEvidenceInfo(dalil);
          setSelectedEvidence(info);
          focusOn(info);
        } else {
          // Clicking non-evidence surface engages first-person PointerLock if browser allows
          try {
            controls.lock();
          } catch {
            // Iframe fallback: drag-to-look remains active seamlessly
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // GLB Loader for user-supplied Blender xona.glb models
    const gltfLoader = new GLTFLoader();
    const disposeObjectTree = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    };

    const applyGlbBuffer = (buffer: ArrayBuffer, label: string, isDefaultAsset = false) => {
      if (buffer.byteLength < 12) {
        if (!isDefaultAsset) {
          setModelError("GLB fayl hajmi juda kichik yoki buzilgan.");
        }
        return;
      }
      const view = new DataView(buffer);
      const magic = view.getUint32(0, true);
      if (magic !== 0x46546c67) {
        if (!isDefaultAsset) {
          setModelError("Fayl haqiqiy glTF 2.0 (.glb) formatida emas.");
        }
        return;
      }

      gltfLoader.parse(
        buffer,
        '',
        (gltf) => {
          if (disposed) {
            disposeObjectTree(gltf.scene);
            return;
          }
          if (activeProcedural) {
            scene.remove(activeProcedural.root);
            activeProcedural.dispose();
            activeProcedural = null;
          }
          if (customGltfRoot) {
            scene.remove(customGltfRoot);
            disposeObjectTree(customGltfRoot);
            customGltfRoot = null;
          }

          hlId = '__qayta__';
          const loadedRoot = gltf.scene;
          const dalilTargets: THREE.Object3D[] = [];

          loadedRoot.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
            if (child.name && child.name.startsWith('Dalil_')) {
              const evidenceId = child.name;
              child.userData.evidenceId = evidenceId;
              child.traverse((sub) => {
                sub.userData.evidenceId = evidenceId;
              });
              dalilTargets.push(child);
            }
          });

          const box = new THREE.Box3().setFromObject(loadedRoot);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());

          if (size.x >= 4 && size.z >= 4) {
            roomBounds = {
              minX: box.min.x + 0.55,
              maxX: box.max.x - 0.55,
              minZ: box.min.z + 0.55,
              maxZ: box.max.z - 0.55,
            };
          } else {
            roomBounds = {
              minX: box.min.x - 1,
              maxX: box.max.x + 1,
              minZ: box.min.z - 1,
              maxZ: box.max.z + 1,
            };
          }

          customGltfRoot = loadedRoot;
          currentInteractables = dalilTargets.length > 0 ? dalilTargets : [loadedRoot];
          scene.add(loadedRoot);

          camera.position.set(center.x, 1.6, center.z + Math.min(2.35, Math.max(1.5, size.z * 0.35)));
          camera.lookAt(center.x, 0.98, center.z - 0.95);
          setSelectedEvidence(null);
          setCustomModelLabel(`${label} (${dalilTargets.length} ta Dalil_* topildi)`);
          setModelError(null);
        },
        (err) => {
          console.error('GLB parse error:', err);
          if (!isDefaultAsset) {
            setModelError("GLB faylni o'qib bo'lmadi. Iltimos, to'g'ri .glb yoki .gltf model tanlang.");
          }
        }
      );
    };

    const loadGlbUrl = async (url: string, label: string, signal?: AbortSignal, isDefaultAsset = false) => {
      try {
        const res = await fetch(url, { signal });
        if (!res.ok) return;
        const buffer = await res.arrayBuffer();
        if (signal?.aborted || disposed) return;
        applyGlbBuffer(buffer, label, isDefaultAsset);
      } catch (err) {
        if ((err as Error).name !== 'AbortError' && !isDefaultAsset) {
          setModelError("3D modelni yuklashda xatolik yuz berdi.");
        }
      }
    };

    const loadGlbFile = (file: File) => {
      setModelError(null);
      const reader = new FileReader();
      reader.onload = () => {
        const buffer = reader.result as ArrayBuffer;
        applyGlbBuffer(buffer, file.name, false);
      };
      reader.readAsArrayBuffer(file);
    };

    const restoreDefaultRoom = () => {
      if (customGltfRoot) {
        scene.remove(customGltfRoot);
        disposeObjectTree(customGltfRoot);
        customGltfRoot = null;
      }
      if (!activeProcedural) {
        activeProcedural = buildProceduralCrimeScene(maxAnisotropy);
        scene.add(activeProcedural.root);
      }
      currentInteractables = activeProcedural.interactables;
      roomBounds = activeProcedural.roomBounds;
      hlId = '__qayta__';
      setCustomModelLabel(null);
      setModelError(null);
      cameraTransitionRef.current = {
        active: true,
        pos: new THREE.Vector3(0, 1.6, 2.35),
        lookAt: new THREE.Vector3(0, 0.98, -0.95),
      };
    };

    const modelAbort = new AbortController();

    sceneApiRef.current = {
      lockPointer: () => {
        try {
          controls.lock();
        } catch {
          // Graceful no-op if iframe restricts pointer lock
        }
      },
      resetCamera: () => {
        setSelectedEvidence(null);
        camera.fov = 60;
        camera.updateProjectionMatrix();
        cameraTransitionRef.current = {
          active: true,
          pos: new THREE.Vector3(0, 1.6, 2.35),
          lookAt: new THREE.Vector3(0, 0.98, -0.95),
        };
      },
      focusEvidence: (ev: ForensicEvidenceInfo) => {
        setSelectedEvidence(ev);
        if (controls.isLocked) controls.unlock();
        focusOn(ev);
      },
      zoom: (dir: 1 | -1) => {
        camera.fov = THREE.MathUtils.clamp(camera.fov - dir * 8, 32, 76);
        camera.updateProjectionMatrix();
      },
      loadGlbFile,
      loadDefaultGlb: () => {
        void loadGlbUrl(`${import.meta.env.BASE_URL}models/xona.glb`, 'public/models/xona.glb', undefined, false);
      },
      restoreDefaultRoom,
    };

    // Keep rich procedural forensic room active by default; users can still load xona.glb on demand via dock button

    // Pre-warm shaders on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver keeps canvas sharp in both embedded & expanded modes
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mountEl);

    // Frame loop with software WebGL pacing via afterDraw
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      elapsed += delta;

      // Tanlangan dalil yoritilishi (faqat tanlov o'zgarganda qayta hisoblanadi)
      if (hlId !== selectedIdRef.current) applyHighlight(selectedIdRef.current);
      if (hlId) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.2);
        for (const m of hlMats) m.emissiveIntensity = 0.45 + 0.75 * pulse;
        haloMat.opacity = 0.4 + 0.45 * pulse;
      }

      // Flashlight smooth intensity damping
      const targetFlash = flashlightRef.current ? 4.8 : 0;
      flashlight.intensity = THREE.MathUtils.damp(flashlight.intensity, targetFlash, 10, delta);

      // Smooth camera transition to evidence preset
      if (cameraTransitionRef.current.active) {
        _targetPos.copy(cameraTransitionRef.current.pos);
        camera.position.lerp(_targetPos, 1 - Math.exp(-6 * delta));
        _lookMat.lookAt(camera.position, cameraTransitionRef.current.lookAt, _upAxis);
        _targetQuat.setFromRotationMatrix(_lookMat);
        camera.quaternion.slerp(_targetQuat, 1 - Math.exp(-6 * delta));
        if (camera.position.distanceTo(_targetPos) < 0.02) {
          cameraTransitionRef.current.active = false;
        }
      } else {
        // First-person WASD walking with Y-axis locked at 1.6m eye height
        const speed = 3.5 * delta;
        if (keys.forward || keys.backward || keys.left || keys.right) {
          camera.getWorldDirection(_moveDir);
          _moveDir.y = 0;
          if (_moveDir.lengthSq() > 0.0001) {
            _moveDir.normalize();
            _rightVec.crossVectors(camera.up, _moveDir).normalize();

            if (keys.forward) camera.position.addScaledVector(_moveDir, speed);
            if (keys.backward) camera.position.addScaledVector(_moveDir, -speed);
            if (keys.left) camera.position.addScaledVector(_rightVec, speed);
            if (keys.right) camera.position.addScaledVector(_rightVec, -speed);

            camera.position.x = THREE.MathUtils.clamp(
              camera.position.x,
              roomBounds.minX,
              roomBounds.maxX
            );
            camera.position.z = THREE.MathUtils.clamp(
              camera.position.z,
              roomBounds.minZ,
              roomBounds.maxZ
            );
            camera.position.y = 1.6;
          }
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      modelAbort.abort();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('lock', onLock);
      controls.removeEventListener('unlock', onUnlock);
      controls.dispose();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (activeProcedural) activeProcedural.dispose();
      if (customGltfRoot) disposeObjectTree(customGltfRoot);
      halo.geometry.dispose();
      haloMat.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      sceneApiRef.current?.loadGlbFile(file);
    }
    e.target.value = '';
  }, []);

  const hoveredInfo = hoveredEvidenceName ? resolveEvidenceInfo(hoveredEvidenceName) : null;
  const pinnedOf = (ev: ForensicEvidenceInfo) => pinnedClues.includes(ev.cluePinId) || pinnedClues.includes(ev.id);
  const isPinned = selectedEvidence ? pinnedOf(selectedEvidence) : false;
  const catalog = Object.values(FORENSIC_EVIDENCE_CATALOG);
  const investigator = (investigatorName || '').replace(/\s*\(Siz\)\s*/g, '').trim();

  // Haqiqiy to'liq ekran (Fullscreen API); brauzer ruxsat bermasa — oyna ichida kengaytirish
  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);
  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.();
      return;
    }
    if (isExpanded) {
      setIsExpanded(false);
      return;
    }
    if (el?.requestFullscreen) {
      el.requestFullscreen().catch(() => setIsExpanded(true));
    } else {
      setIsExpanded(true);
    }
  };
  const fsActive = isFullscreen || isExpanded;

  const stepEvidence = (dir: 1 | -1) => {
    const idx = selectedEvidence ? catalog.findIndex((e) => e.id === selectedEvidence.id) : -1;
    const next = catalog[(idx + dir + catalog.length) % catalog.length];
    sceneApiRef.current?.focusEvidence(next);
  };

  const typeOf = (ev: ForensicEvidenceInfo) =>
    ev.custodyPassport.isDigital ? 'Raqamli' : /^yozma/i.test(ev.category) ? 'Yozma' : 'Ashyoviy';

  const statusOf = (ev: ForensicEvidenceInfo): { label: string; cls: string } =>
    pinnedOf(ev)
      ? { label: 'Ishga biriktirilgan', cls: 'text-[#E0B65F] border-[#E0B65F]/45 bg-[#E0B65F]/10' }
      : viewedIds.includes(ev.id)
        ? { label: 'Ko‘zdan kechirilgan', cls: 'text-[#38B5A5] border-[#38B5A5]/40 bg-[#38B5A5]/10' }
        : { label: 'Ko‘rilmagan', cls: 'text-slate-400 border-white/12 bg-white/[0.03]' };

  const copyHash = (hash: string) => {
    navigator.clipboard?.writeText(hash).catch(() => {});
    setHashCopied(true);
    window.setTimeout(() => setHashCopied(false), 1800);
  };

  const wrapperClass = isExpanded
    ? 'fixed inset-0 z-50'
    : fill
      ? 'relative w-full h-full rounded-ds-md border border-white/10'
      : fullViewport
      ? 'relative w-full h-[calc(100vh-11rem)] min-h-[600px] rounded-ds-lg border border-white/10'
      : 'relative w-full h-[560px] rounded-ds-lg border border-white/10';

  const evidenceDetail = (ev: ForensicEvidenceInfo, onClose: () => void) => {
    const st = statusOf(ev);
    const cp = ev.custodyPassport;
    const chain = [
      { k: 'Olindi', v: `${cp.seizedAt} · ${investigator || cp.investigator}` },
      { k: 'Saqlash sharti', v: cp.storageCondition },
      ...(ev.expertiseReport
        ? [{ k: 'Ekspertiza', v: `${ev.expertiseReport.date} · ${ev.expertiseReport.institution}` }]
        : []),
    ];
    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {ev.markerNumber > 0 && (
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-[5px] bg-[#E0B65F] text-[#0B1220] text-[12px] font-bold ds-mono">
                  {ev.markerNumber}
                </span>
              )}
              <span className="ds-mono text-[12px] text-slate-300">{cp.evidenceCode}</span>
            </div>
            <h3 className="mt-1.5 text-[16px] font-bold text-white leading-snug">{ev.title}</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-full border border-white/12 text-[12px] text-slate-200">{typeOf(ev)}</span>
              <span className={`px-2 py-0.5 rounded-full border text-[12px] font-semibold ${st.cls}`}>{st.label}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-ds-sm text-slate-400 hover:text-white hover:bg-white/8 cursor-pointer"
            aria-label="Dalil tafsilotlarini yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[13px] text-slate-300 leading-relaxed">{ev.desc}</p>

        <section>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Aniqlangan belgilar</h4>
          <ul className="space-y-1.5">
            {ev.details.map((d, i) => (
              <li key={i} className="flex gap-2 text-[13px] text-slate-200 leading-snug">
                <span className="mt-[7px] w-1 h-1 rounded-full bg-[#38B5A5] shrink-0" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Saqlash zanjiri</h4>
            <span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${chainBroken ? 'text-[#F87171]' : 'text-[#38B5A5]'}`}>
              {chainBroken ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              {chainBroken ? 'Zanjir uzilgan' : 'Zanjir butun'}
            </span>
          </div>
          <ol className="relative border-l border-white/12 ml-1.5 space-y-2.5">
            {chain.map((c) => (
              <li key={c.k} className="pl-3.5 relative">
                <span className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-[#38B5A5]" />
                <div className="text-[11.5px] text-slate-400">{c.k}</div>
                <div className="text-[13px] text-slate-100 leading-snug">{c.v}</div>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => copyHash(ev.hash)}
            className="mt-2.5 w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-ds-sm bg-white/[0.04] border border-white/10 text-left cursor-pointer hover:border-white/20"
            title="SHA-256 nazorat yig‘indisini nusxalash"
          >
            <span className="ds-mono text-[11.5px] text-slate-300 truncate">SHA-256 {ev.hash.slice(0, 12)}…{ev.hash.slice(-8)}</span>
            {hashCopied ? <Check className="w-3.5 h-3.5 text-[#38B5A5]" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          </button>
          {chainBroken && (
            <p className="mt-2 text-[12px] text-[#FCA5A5] leading-snug">
              1-bosqichda xabar rasman ro‘yxatga olinmagan. Himoya tomoni dalilning maqbulligiga e’tiroz bildirishi mumkin.
            </p>
          )}
        </section>

        <section>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Tegishli hujjat va asos</h4>
          {ev.expertiseReport ? (
            <button
              type="button"
              onClick={() => {
                document.exitPointerLock?.();
                setExpertiseModalOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-ds-sm border border-[#E0B65F]/40 bg-[#E0B65F]/8 text-left cursor-pointer hover:bg-[#E0B65F]/14"
            >
              <FileText className="w-4 h-4 text-[#E0B65F] shrink-0" />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-white">Ekspertiza xulosasi {ev.expertiseReport.reportNumber}</span>
                <span className="block text-[12px] text-slate-400 truncate">{ev.expertiseReport.expertiseType}</span>
              </span>
            </button>
          ) : (
            <div className="text-[12.5px] text-slate-400">Ekspertiza xulosasi biriktirilmagan.</div>
          )}
          <div className="mt-2 text-[12.5px] text-slate-300">
            <span className="text-slate-400">Huquqiy asos: </span>
            <span className="ds-mono">{ev.jpkRef}</span>
          </div>
        </section>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => onTogglePinClue(ev.cluePinId)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-ds-sm text-[13px] font-semibold cursor-pointer transition-colors ${
              pinnedOf(ev) ? 'bg-[#E0B65F] text-[#0B1220] hover:brightness-105' : 'bg-[#38B5A5] text-[#0B1220] hover:brightness-110'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {pinnedOf(ev) ? 'Ishga biriktirilgan' : 'Ishga biriktirish'}
          </button>
          <button
            type="button"
            onClick={() => sceneApiRef.current?.focusEvidence(ev)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-ds-sm border border-white/14 text-[13px] text-slate-100 hover:bg-white/8 cursor-pointer"
            title="Kamerani dalilga yaqinlashtirish"
          >
            <Crosshair className="w-4 h-4" /> Yaqinlashish
          </button>
        </div>
      </div>
    );
  };

  const ctlBtn =
    'inline-flex items-center justify-center gap-1.5 h-8 min-w-8 px-2 rounded-ds-sm text-[12.5px] font-medium text-slate-200 hover:text-white hover:bg-white/8 cursor-pointer transition-colors';
  const ctlOn = 'bg-[#38B5A5]/18 text-[#7DD9CC] hover:bg-[#38B5A5]/25';

  return (
    <div
      ref={containerRef}
      data-theme="dark"
      className={`@container ${wrapperClass} flex flex-col overflow-hidden bg-[#0B1220] text-slate-100 shadow-ds-raised`}
    >
      {/* ---- Yuqori: ish identifikatori */}
      <header className="shrink-0 flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 border-b border-white/8 bg-[#0B1220]">
        <span className="ds-mono text-[11px] font-semibold tracking-wider text-[#38B5A5]">HODISA JOYI</span>
        <span className="ds-mono text-[13px] font-semibold text-white">{CASE_02_KNIFE_NOTE.caseNumber}</span>
        <span className="hidden @[720px]:inline text-[13px] text-slate-300 truncate max-w-[42ch]">{CASE_02_KNIFE_NOTE.title}</span>
        <span className="hidden @[1000px]:inline text-[12px] text-slate-400">
          {CASE_02_KNIFE_NOTE.jkArticle} · {CASE_02_KNIFE_NOTE.district}
        </span>
        <div className="ml-auto flex items-center gap-3">
          {customModelLabel && (
            <span className="hidden @[720px]:inline-flex items-center gap-2 text-[12px] text-slate-300">
              <span className="ds-mono">Model: {customModelLabel}</span>
              <button type="button" onClick={() => sceneApiRef.current?.restoreDefaultRoom()} className="underline hover:text-white cursor-pointer">
                Asl xona
              </button>
            </span>
          )}
          <span className="ds-mono text-[12px] text-slate-400">
            Ko‘rilgan {catalog.filter((e) => viewedIds.includes(e.id)).length}/{catalog.length} · Biriktirilgan{' '}
            {catalog.filter(pinnedOf).length}
          </span>
          <button type="button" onClick={toggleFullscreen} className={ctlBtn} title={fsActive ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran'} aria-label={fsActive ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran'}>
            {fsActive ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>
      {modelError && <div className="shrink-0 px-4 py-1.5 text-[12px] text-[#FCA5A5] bg-[#F87171]/10 border-b border-[#F87171]/25">{modelError}</div>}

      <div className="flex-1 min-h-0 grid @[1100px]:grid-cols-[256px_minmax(0,1fr)_340px]">
        {/* ---- Chap: dalillar reestri */}
        <aside className="hidden @[1100px]:flex flex-col min-h-0 border-r border-white/8 bg-[#0E1626]" aria-label="Dalillar reestri">
          <div className="px-4 pt-3 pb-2 flex items-baseline justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Dalillar reestri</span>
            <span className="ds-mono text-[12px] text-slate-400">{catalog.length}</span>
          </div>
          <ul className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
            {catalog.map((ev) => {
              const active = selectedEvidence?.id === ev.id;
              const st = statusOf(ev);
              return (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => sceneApiRef.current?.focusEvidence(ev)}
                    aria-current={active ? 'true' : undefined}
                    className={`relative w-full text-left px-2.5 py-2 rounded-ds-sm cursor-pointer transition-colors ${
                      active ? 'bg-[#E0B65F]/10 ring-1 ring-[#E0B65F]/45' : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-5 h-5 rounded-[4px] text-[11px] font-bold ds-mono flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#E0B65F] text-[#0B1220]' : 'bg-[#E0B65F]/20 text-[#E0B65F]'
                        }`}
                      >
                        {ev.markerNumber}
                      </span>
                      <span className="ds-mono text-[11px] text-slate-400 truncate">{ev.custodyPassport.evidenceCode}</span>
                      <span className="ml-auto text-[11px] text-slate-400">{typeOf(ev)}</span>
                    </div>
                    <div className="mt-1 text-[13px] font-semibold text-slate-100 leading-snug">{ev.title}</div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className={`shrink-0 whitespace-nowrap px-1.5 py-px rounded border text-[11px] ${st.cls}`}>{st.label}</span>
                      <span className="ds-mono text-[11px] text-slate-400 truncate" title={ev.expertiseReport ? `Ekspertiza xulosasi ${ev.expertiseReport.reportNumber}` : undefined}>
                        {ev.expertiseReport ? ev.expertiseReport.reportNumber.replace('№ ', '№') : 'Xulosasiz'}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* ---- Markaz: 3D sahna */}
        <div className="relative min-h-0 min-w-0 bg-[#090E18]">
          <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Center Reticle (shown in First-Person Pointer Lock mode) */}
      {isPointerLocked && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2">
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                hoveredInfo ? 'border-ds-warning/60 scale-125' : 'border-white/70'
              }`}
            >
              <div className={`w-1 h-1 rounded-full ${hoveredInfo ? 'bg-amber-400' : 'bg-ds-surface'}`} />
            </div>
            {hoveredInfo && (
              <div className="px-2.5 py-1 rounded bg-[#090E18]/90 border border-ds-warning/60 text-[11px] font-semibold text-amber-300">
                {hoveredInfo.title} — [Bosing yoki E]
              </div>
            )}
          </div>
        </div>
      )}
      {/* UV / Lazer Skener HUD Overlay */}
      {uvScannerOn && (
        <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 via-indigo-600/12 to-emerald-500/10" />
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(rgba(34,211,238,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.35) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
          />
          {/* Corner Tactical HUD Brackets */}
          <div className="absolute top-3 left-3 w-7 h-7 border-t-2 border-l-2 border-ds-accent/60" />
          <div className="absolute top-3 right-3 w-7 h-7 border-t-2 border-r-2 border-ds-accent/60" />
          <div className="absolute bottom-3 left-3 w-7 h-7 border-b-2 border-l-2 border-ds-accent/60" />
          <div className="absolute bottom-3 right-3 w-7 h-7 border-b-2 border-r-2 border-ds-accent/60" />
          {/* Top-Right UV Mode Status Readout */}
          <div className="absolute top-3 right-12 px-3 py-1.5 rounded-lg bg-[#090E18]/90 border border-ds-accent/60 text-cyan-200 font-mono text-[11px] font-semibold shadow-lg">
            UV / LAZER SKANER FAOL · 365 nm SPEKTR · O‘zR JPK 137, 204²
          </div>
          {/* Sweeping Laser Line */}
          <div className="animate-uv-laser absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_22px_5px_rgba(34,211,238,0.85)]" />
        </div>
      )}
          {/* Minimal HUD: yo'riqnoma va topilgan dalil */}
          <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-1.5 max-w-[calc(100%-24px)]">
            <div className="px-2.5 py-1 rounded-ds-sm bg-[#0B1220]/80 border border-white/10 text-[11.5px] text-slate-300">
              Sudrab aylantiring · <span className="ds-mono text-white">W A S D</span> yurish · <span className="ds-mono text-white">Esc</span> chiqish
            </div>
            {hoveredInfo && !isPointerLocked && (
              <div className="self-start px-2.5 py-1 rounded-ds-sm bg-[#0B1220]/85 border border-[#E0B65F]/50 text-[12px] font-semibold text-[#E0B65F]">
                #{hoveredInfo.markerNumber || '—'} {hoveredInfo.title} — ko‘rish uchun bosing
              </div>
            )}
          </div>

          {/* Tor ekranda: tanlangan dalil sahna ustida */}
          {selectedEvidence && (
            <div className="@[1100px]:hidden absolute top-3 right-3 bottom-16 z-20 w-[min(340px,calc(100%-24px))] overflow-y-auto rounded-ds-md bg-[#0E1626]/97 border border-white/10 p-4 shadow-ds-raised">
              {evidenceDetail(selectedEvidence, () => setSelectedEvidence(null))}
            </div>
          )}

          {/* ---- Pastda: kamera boshqaruvi */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-24px)]">
            {dockCollapsed ? (
              <button type="button" onClick={() => setDockCollapsed(false)} className={`${ctlBtn} bg-[#0B1220]/90 border border-white/10`}>
                <ChevronUp className="w-4 h-4" /> Boshqaruv (H)
              </button>
            ) : (
              <div role="toolbar" aria-label="Kamera boshqaruvi" className="flex items-center justify-center gap-0.5 px-1.5 py-1 overflow-x-auto rounded-ds-md bg-[#0B1220]/92 border border-white/10 shadow-ds-raised">
                <button type="button" onClick={() => sceneApiRef.current?.lockPointer()} className={ctlBtn} title="Birinchi shaxs rejimi: sichqoncha bilan qarash, WASD bilan yurish">
                  <Crosshair className="w-4 h-4" /> <span className="hidden @[1400px]:inline">Ko‘rik</span>
                </button>
                <span className="w-px h-5 bg-white/10 mx-0.5" />
                <button type="button" onClick={() => stepEvidence(-1)} className={ctlBtn} aria-label="Oldingi dalil" title="Oldingi dalil">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="ds-mono text-[12px] text-slate-300 px-1 min-w-[52px] text-center">
                  {selectedEvidence?.markerNumber ? `#${selectedEvidence.markerNumber}` : 'Dalil'}
                </span>
                <button type="button" onClick={() => stepEvidence(1)} className={ctlBtn} aria-label="Keyingi dalil" title="Keyingi dalil">
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="w-px h-5 bg-white/10 mx-0.5" />
                <button type="button" onClick={() => sceneApiRef.current?.zoom(1)} className={ctlBtn} aria-label="Yaqinlashtirish" title="Yaqinlashtirish">
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => sceneApiRef.current?.zoom(-1)} className={ctlBtn} aria-label="Uzoqlashtirish" title="Uzoqlashtirish">
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => sceneApiRef.current?.resetCamera()} className={ctlBtn} aria-label="Kamerani boshlang‘ich holatga qaytarish" title="Kamerani boshlang‘ich holatga qaytarish">
                  <RotateCw className="w-4 h-4" />
                </button>
                <span className="w-px h-5 bg-white/10 mx-0.5" />
                <button type="button" onClick={() => setFlashlightOn((v) => !v)} aria-pressed={flashlightOn} className={`${ctlBtn} ${flashlightOn ? ctlOn : ''}`} title="Fonar (F)">
                  <Flashlight className="w-4 h-4" /> <span className="hidden @[1500px]:inline">Fonar</span>
                </button>
                <button type="button" onClick={() => setUvScannerOn((v) => !v)} aria-pressed={uvScannerOn} className={`${ctlBtn} ${uvScannerOn ? ctlOn : ''}`} title="UV / lazer skaner">
                  <ScanLine className="w-4 h-4" /> <span className="hidden @[1500px]:inline">UV</span>
                </button>
                <input ref={fileInputRef} type="file" accept=".glb,.gltf" onChange={handleFileChange} className="hidden" />
                <button type="button" onClick={() => fileInputRef.current?.click()} className={ctlBtn} title="Blender .glb modelini yuklash">
                  <Upload className="w-4 h-4" /> <span className="hidden @[1600px]:inline">Model</span>
                </button>
                <button type="button" onClick={toggleFullscreen} className={ctlBtn} aria-label={fsActive ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran'} title={fsActive ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran'}>
                  {fsActive ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button type="button" onClick={() => setDockCollapsed(true)} className={ctlBtn} aria-label="Boshqaruvni yashirish (H)" title="Yashirish (H)">
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ---- O'ng: tanlangan dalil */}
        <aside className="hidden @[1100px]:block min-h-0 overflow-y-auto border-l border-white/8 bg-[#0E1626] p-4" aria-label="Tanlangan dalil">
          <AnimatePresence mode="wait" initial={false}>
            {selectedEvidence ? (
              <motion.div
                key={selectedEvidence.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {evidenceDetail(selectedEvidence, () => setSelectedEvidence(null))}
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col items-center justify-center text-center px-4 gap-2">
                <div className="w-10 h-10 rounded-full border border-white/12 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-[#38B5A5]" />
                </div>
                <div className="text-[14px] font-semibold text-white">Dalil tanlanmagan</div>
                <p className="text-[13px] text-slate-400 leading-snug">
                  Chapdagi reestrdan yoki sahnadagi sariq raqamli marker ustiga bosing.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      {/* Official Forensic Expertise Report Modal (No backdrop-filter over WebGL) */}
      {expertiseModalOpen && selectedEvidence?.expertiseReport && (
        <div className="absolute inset-0 z-30 bg-[#090E18]/88 flex items-center justify-center p-4">
          <div data-theme="dark" className="w-full max-w-lg max-h-[85vh] overflow-y-auto bg-[#090E18] border border-ds-accent/45 rounded-2xl p-5 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#1E2C40] pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-ds-warning/15 border border-ds-warning/40 text-amber-300 text-[10px] font-mono">
                  <FileText className="w-3 h-3" />
                  <span>EKSPERTIZA XULOSASI {selectedEvidence.expertiseReport.reportNumber}</span>
                </div>
                <h4 className="mt-1.5 text-base font-bold text-white">
                  {selectedEvidence.expertiseReport.expertiseType}
                </h4>
                <p className="text-xs text-ds-muted mt-0.5">
                  {selectedEvidence.expertiseReport.institution} · {selectedEvidence.expertiseReport.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpertiseModalOpen(false)}
                className="p-1.5 rounded-lg text-ds-muted hover:text-white hover:bg-[#151F30] cursor-pointer"
                aria-label="Xulosani yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <DigitalCustodyPassport
              title={selectedEvidence.title}
              hash={selectedEvidence.hash}
              passport={selectedEvidence.custodyPassport}
              chainBroken={chainBroken}
              investigatorOverride={investigatorName}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div data-theme="dark" className="bg-[#090E18] border border-[#1E2C40] rounded-lg p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-ds-muted font-semibold">
                  Huquqiy asos
                </div>
                <div className="mt-1 font-medium text-blue-300">
                  {selectedEvidence.expertiseReport.legalBasis}
                </div>
              </div>
              <div data-theme="dark" className="bg-[#090E18] border border-[#1E2C40] rounded-lg p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-ds-muted font-semibold">
                  Tadqiqot ob’ekti
                </div>
                <div className="mt-1 font-medium text-white">
                  {selectedEvidence.title} ({selectedEvidence.id})
                </div>
              </div>
            </div>

            <div className="bg-[#151F30]/50 border border-ds-warning/30 rounded-lg p-3 flex items-start gap-2.5 text-xs text-amber-200">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{selectedEvidence.expertiseReport.warningRef}</span>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">Tadqiqot natijalari:</div>
              <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                {selectedEvidence.expertiseReport.findings.map((finding, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-[#090E18]/80 border border-[#1E2C40] rounded-lg p-2.5">
                    <span className="font-mono text-[10px] font-bold text-amber-400 mt-0.5">
                      {idx + 1}.
                    </span>
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#151F30]/50 border border-ds-success/40 rounded-xl p-3.5 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Yakuniy ekspert xulosasi
              </div>
              <p className="text-xs text-emerald-100 leading-relaxed">
                {selectedEvidence.expertiseReport.conclusion}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => onTogglePinClue(selectedEvidence.cluePinId)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  isPinned
                    ? 'bg-ds-success hover:bg-ds-success text-white'
                    : 'bg-ds-primary hover:bg-ds-primary text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isPinned ? 'Doskada mavjud ✓' : 'Dalilni doskaga biriktirish'}</span>
              </button>
              <button
                type="button"
                onClick={() => setExpertiseModalOpen(false)}
                className="px-3.5 py-2 rounded-lg bg-[#151F30] hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ========================================================================= */
/* 2D Fallback Evidence List + React ErrorBoundary (WebGL resilience)        */
/* ========================================================================= */
const FallbackTwoDEvidenceView: React.FC<ThreeDSceneViewerProps> = ({
  pinnedClues,
  onTogglePinClue,
  chainBroken = false,
  investigatorName,
}) => {
  const [openReportId, setOpenReportId] = useState<string | null>(null);
  const allEvidence = Object.values(FORENSIC_EVIDENCE_CATALOG);
  const activeReportEvidence = allEvidence.find((e) => e.id === openReportId) || null;

  return (
    <div data-theme="dark" className="rounded-2xl bg-[#090E18] border border-ds-accent/35 p-5 sm:p-6 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2C40] pb-3">
        <div>
          <div className="text-[11px] font-mono text-amber-300">
            ZAXIRA 2D KO‘ZDAN KECHIRISH REJIMI (WebGL mavjud emas)
          </div>
          <h3 className="text-base font-bold text-slate-100 mt-0.5">
            Hodisa joyi dalillari va rasmiy sud ekspertiza xulosalari
          </h3>
        </div>
        <span className="font-mono text-xs text-cyan-300 tabular-nums">
          {allEvidence.length} ta ashyoviy va raqamli dalil
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {allEvidence.map((ev) => {
          const isPinned = pinnedClues.includes(ev.cluePinId);
          return (
            <div data-theme="dark"
              key={ev.id}
              className="bg-[#090E18] border border-[#1E2C40]/80 rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-amber-300 font-bold">#{ev.markerNumber} · {ev.id}</span>
                  <span className="text-cyan-300">{ev.jpkRef}</span>
                </div>
                <div className="text-sm font-bold text-slate-100">{ev.title}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{ev.desc}</p>
                <DigitalCustodyPassport
                  title={ev.title}
                  hash={ev.hash}
                  passport={ev.custodyPassport}
                  chainBroken={chainBroken}
                  investigatorOverride={investigatorName}
                  compact
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                {ev.expertiseReport && (
                  <button
                    type="button"
                    onClick={() => setOpenReportId(ev.id)}
                    className="flex-1 py-2 px-2.5 rounded-lg bg-ds-warning/20 hover:bg-ds-warning/30 border border-ds-warning/50 text-amber-200 text-xs font-semibold cursor-pointer"
                  >
                    Ekspertiza ({ev.expertiseReport.reportNumber})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onTogglePinClue(ev.cluePinId)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    isPinned
                      ? 'bg-ds-success text-white'
                      : 'bg-ds-primary hover:bg-ds-primary text-white'
                  }`}
                >
                  {isPinned ? 'Doskada ✓' : 'Doskaga'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeReportEvidence?.expertiseReport && (
        <div className="fixed inset-0 z-50 bg-[#090E18]/85 flex items-center justify-center p-4">
          <div data-theme="dark" className="w-full max-w-lg max-h-[85vh] overflow-y-auto bg-[#090E18] border border-ds-accent/45 rounded-2xl p-5 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#1E2C40] pb-3">
              <div>
                <div className="text-xs font-mono text-amber-300">
                  EKSPERTIZA XULOSASI {activeReportEvidence.expertiseReport.reportNumber}
                </div>
                <h4 className="text-base font-bold text-white mt-1">
                  {activeReportEvidence.expertiseReport.expertiseType}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setOpenReportId(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-[#151F30] cursor-pointer"
                aria-label="Yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <DigitalCustodyPassport
              title={activeReportEvidence.title}
              hash={activeReportEvidence.hash}
              passport={activeReportEvidence.custodyPassport}
              chainBroken={chainBroken}
              investigatorOverride={investigatorName}
            />
            <ul className="space-y-2 text-xs text-slate-200">
              {activeReportEvidence.expertiseReport.findings.map((f, i) => (
                <li data-theme="dark" key={i} className="bg-[#090E18] border border-[#1E2C40] rounded-lg p-2.5">
                  {i + 1}. {f}
                </li>
              ))}
            </ul>
            <div className="bg-[#151F30]/50 border border-ds-success/40 rounded-xl p-3 text-xs text-emerald-100">
              {activeReportEvidence.expertiseReport.conclusion}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ThreeDErrorBoundaryState {
  hasError: boolean;
}

class ThreeDErrorBoundary extends React.Component<
  { fallbackProps: ThreeDSceneViewerProps; children: React.ReactNode },
  ThreeDErrorBoundaryState
> {
  constructor(props: { fallbackProps: ThreeDSceneViewerProps; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ThreeDErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('3D Sahna xatosi tufayli 2D zaxira dalillar rejimi faollashtirildi:', error);
  }

  render() {
    if (this.state.hasError) {
      return <FallbackTwoDEvidenceView {...this.props.fallbackProps} />;
    }
    return this.props.children;
  }
}

export const ThreeDSceneViewer: React.FC<ThreeDSceneViewerProps> = (props) => (
  <ThreeDErrorBoundary fallbackProps={props}>
    <ThreeDSceneViewerInner {...props} />
  </ThreeDErrorBoundary>
);
