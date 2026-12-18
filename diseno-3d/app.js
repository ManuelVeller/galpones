/**
 * ============================================================================
 * GENERADOR PARAMÉTRICO DE CAJAS 3D — CM / M + COTIZACIÓN WHATSAPP
 * ============================================================================
 * Motor geométrico exacto para cajas de 6 (cerrada) o 5 (abierta) paneles:
 *  - Unidades en centímetros (cm) y metros (m)
 *  - Dimensiones Interiores o Exteriores
 *  - Uniones: PLANO, DEDO (finger joints) y RANURA EN T (T-slot con perno/tuerca)
 *  - Render 3D en Three.js con aristas técnicas negras y vista explotada
 *  - Exportación en SVG, DXF (AutoCAD R12) y PDF técnico
 *  - Envío completo de toda la configuración elegida por WhatsApp para cotizar
 */

(function () {
  'use strict';

  const CM_PER_METER = 100;
  const STORAGE_KEY = 'caja3d_config_v1';
  // Número de WhatsApp destino (código de país + número sin espacios ni +)
  const WHATSAPP_PHONE = '5491130004455';

  // Presets de espesor en cm
  const THICKNESS_PRESETS_CM = [0.5, 1, 2, 3, 5, 10];

  // ==========================================================================
  // 1. ESTADO CENTRAL (todos los valores geométricos internos se guardan en cm)
  // ==========================================================================
  const state = {
    units: 'cm',          // 'cm' | 'm'
    widthCm: 200,         // valor ingresado (interior o exterior según dimMode)
    heightCm: 100,
    depthCm: 200,
    thicknessCm: 5,
    dimMode: 'inside',    // 'outside' | 'inside'
    boxState: 'closed',   // 'open' | 'closed'
    jointType: 'flat',    // 'flat' | 'finger' | 'tslot'
    tabSizeCm: 18,
    boltDiaCm: 3,
    boltLenCm: 14,
    nutWidthCm: 5.5,
    nutThickCm: 2.5,
    exploded: false,
    // Opciones de exportación
    kerfCm: 0,
    lineColor: '#000000',
    showLabels: true,
  };

  // ==========================================================================
  // 2. REFERENCIAS DOM
  // ==========================================================================
  const dom = {
    inputWidth: document.getElementById('inputWidth'),
    sliderWidth: document.getElementById('sliderWidth'),
    inputHeight: document.getElementById('inputHeight'),
    sliderHeight: document.getElementById('sliderHeight'),
    inputDepth: document.getElementById('inputDepth'),
    sliderDepth: document.getElementById('sliderDepth'),
    selectThickness: document.getElementById('selectThickness'),
    inputThickness: document.getElementById('inputThickness'),
    fingerOptionsPanel: document.getElementById('fingerOptionsPanel'),
    tslotOptionsPanel: document.getElementById('tslotOptionsPanel'),
    sliderTabSize: document.getElementById('sliderTabSize'),
    tabSizeReadout: document.getElementById('tabSizeReadout'),
    inputBoltDia: document.getElementById('inputBoltDia'),
    inputBoltLen: document.getElementById('inputBoltLen'),
    inputNutWidth: document.getElementById('inputNutWidth'),
    inputNutThick: document.getElementById('inputNutThick'),
    btnOpenDownload: document.getElementById('btnOpenDownload'),
    btnSendWhatsApp: document.getElementById('btnSendWhatsApp'),
    canvasMount: document.getElementById('canvasMount'),
    btnExplode: document.getElementById('btnExplode'),
    btnResetCam: document.getElementById('btnResetCam'),
    hudOuter: document.getElementById('hudOuter'),
    hudInner: document.getElementById('hudInner'),
    // Modal
    downloadModal: document.getElementById('downloadModal'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    modalSpecsSubtitle: document.getElementById('modalSpecsSubtitle'),
    planPreviewWrap: document.getElementById('planPreviewWrap'),
    inputKerf: document.getElementById('inputKerf'),
    selectLineColor: document.getElementById('selectLineColor'),
    btnModalWhatsApp: document.getElementById('btnModalWhatsApp'),
    btnDownloadSVG: document.getElementById('btnDownloadSVG'),
    btnDownloadDXF: document.getElementById('btnDownloadDXF'),
    btnDownloadPDF: document.getElementById('btnDownloadPDF'),
  };

  // ==========================================================================
  // 3. PERSISTENCIA LOCAL + UTILIDADES DE UNIDADES Y DIMENSIONES (CM / M)
  // ==========================================================================
  function saveConfig() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          units: state.units,
          widthCm: state.widthCm,
          heightCm: state.heightCm,
          depthCm: state.depthCm,
          thicknessCm: state.thicknessCm,
          dimMode: state.dimMode,
          boxState: state.boxState,
          jointType: state.jointType,
          tabSizeCm: state.tabSizeCm,
          boltDiaCm: state.boltDiaCm,
          boltLenCm: state.boltLenCm,
          nutWidthCm: state.nutWidthCm,
          nutThickCm: state.nutThickCm,
          kerfCm: state.kerfCm,
        }));
      }
    } catch (_err) {
      // Ignorar si localStorage no está disponible
    }
  }

  function loadSavedConfig() {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        if (saved.units === 'cm' || saved.units === 'm') state.units = saved.units;
        if (typeof saved.widthCm === 'number' && saved.widthCm > 0) state.widthCm = saved.widthCm;
        if (typeof saved.heightCm === 'number' && saved.heightCm > 0) state.heightCm = saved.heightCm;
        if (typeof saved.depthCm === 'number' && saved.depthCm > 0) state.depthCm = saved.depthCm;
        if (typeof saved.thicknessCm === 'number' && saved.thicknessCm > 0) state.thicknessCm = saved.thicknessCm;
        if (saved.dimMode === 'inside' || saved.dimMode === 'outside') state.dimMode = saved.dimMode;
        if (saved.boxState === 'open' || saved.boxState === 'closed') state.boxState = saved.boxState;
        if (['flat', 'finger', 'tslot'].includes(saved.jointType)) state.jointType = saved.jointType;
        if (typeof saved.tabSizeCm === 'number' && saved.tabSizeCm > 0) state.tabSizeCm = saved.tabSizeCm;
        if (typeof saved.boltDiaCm === 'number' && saved.boltDiaCm > 0) state.boltDiaCm = saved.boltDiaCm;
        if (typeof saved.boltLenCm === 'number' && saved.boltLenCm > 0) state.boltLenCm = saved.boltLenCm;
        if (typeof saved.nutWidthCm === 'number' && saved.nutWidthCm > 0) state.nutWidthCm = saved.nutWidthCm;
        if (typeof saved.nutThickCm === 'number' && saved.nutThickCm > 0) state.nutThickCm = saved.nutThickCm;
        if (typeof saved.kerfCm === 'number' && saved.kerfCm >= 0) state.kerfCm = saved.kerfCm;
      }
    } catch (_err) {
      // Ignorar errores de parseo
    }
  }

  function toDisplay(cm) {
    return state.units === 'm' ? cm / CM_PER_METER : cm;
  }

  function fromDisplay(val) {
    return state.units === 'm' ? val * CM_PER_METER : val;
  }

  function fmt(cm, decimals) {
    const d = decimals !== undefined ? decimals : (state.units === 'm' ? 2 : 1);
    const v = toDisplay(cm);
    return Number(v.toFixed(d)).toString();
  }

  function fmtCm(cm, decimals = 1) {
    return Number(cm.toFixed(decimals)).toString();
  }

  function fmtM(cm, decimals = 2) {
    return Number((cm / CM_PER_METER).toFixed(decimals)).toString();
  }

  function getComputedDims() {
    const t = Math.max(0.2, state.thicknessCm);
    const closed = state.boxState === 'closed';
    let outerW, outerH, outerD, innerW, innerH, innerD;

    if (state.dimMode === 'inside') {
      innerW = Math.max(t * 3, state.widthCm);
      innerH = Math.max(t * 3, state.heightCm);
      innerD = Math.max(t * 3, state.depthCm);
      outerW = innerW + 2 * t;
      outerD = innerD + 2 * t;
      outerH = closed ? innerH + 2 * t : innerH + t;
    } else {
      outerW = Math.max(t * 5, state.widthCm);
      outerH = Math.max(t * 5, state.heightCm);
      outerD = Math.max(t * 5, state.depthCm);
      innerW = Math.max(1, outerW - 2 * t);
      innerD = Math.max(1, outerD - 2 * t);
      innerH = Math.max(1, closed ? outerH - 2 * t : outerH - t);
    }

    // Superficie total aproximada de material (en m²) y volumen interior (en m³)
    const panelsCount = closed ? 6 : 5;
    const areaCm2 =
      2 * (outerW * outerH) +
      2 * (outerD * outerH) +
      (closed ? 2 : 1) * (outerW * outerD);
    const areaM2 = areaCm2 / 10000;
    const volumeM3 = (innerW * innerH * innerD) / 1000000;

    return {
      outerW, outerH, outerD,
      innerW, innerH, innerD,
      t, closed, panelsCount, areaM2, volumeM3,
    };
  }

  // ==========================================================================
  // 4. GENERADOR GEOMÉTRICO DE BORDES Y PANELES (PLANO / DEDO / RANURA EN T)
  // ==========================================================================

  function getOddSegmentCount(length, t, desiredTab) {
    const inner = Math.max(t, length - 2 * t);
    let n = Math.round(inner / Math.max(2, desiredTab));
    if (n < 1) n = 1;
    if (n % 2 === 0) n = n > 1 ? n - 1 : 3;
    return Math.max(1, n);
  }

  function pickTSlotIndices(n, wantEven) {
    const candidates = [];
    for (let i = 0; i < n; i++) {
      if ((i % 2 === 0) === wantEven) candidates.push(i);
    }
    if (candidates.length === 0) return [];
    if (candidates.length <= 2) return candidates;
    if (candidates.length >= 5) {
      return [candidates[0], candidates[Math.floor(candidates.length / 2)], candidates[candidates.length - 1]];
    }
    return [candidates[0], candidates[candidates.length - 1]];
  }

  function pushPt(pts, x, y) {
    const rx = Math.round(x * 1000) / 1000;
    const ry = Math.round(y * 1000) / 1000;
    if (pts.length > 0) {
      const last = pts[pts.length - 1];
      if (Math.abs(last[0] - rx) < 1e-4 && Math.abs(last[1] - ry) < 1e-4) return;
    }
    pts.push([rx, ry]);
  }

  function traceEdge(pts, holes, cfg) {
    const {
      x0, y0, x1, y1,
      t, desiredTab,
      cornerOut, evenOut,
      flat = false,
      startInset = 0,
      endInset = 0,
      tslotMode = 'none',
      panelMinDim = 100,
      kerfHalf = 0,
    } = cfg;

    const dx = x1 - x0;
    const dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const tx = dx / L;
    const ty = dy / L;
    const nx = ty;
    const ny = -tx;

    const pt = (s, off) => [x0 + tx * s + nx * off, y0 + ty * s + ny * off];

    const sStart = startInset;
    const sEnd = L - endInset;

    if (flat || state.jointType === 'flat') {
      const level = cornerOut ? 0 : -t;
      pushPt(pts, ...pt(sStart, level));
      pushPt(pts, ...pt(sEnd, level));
      return;
    }

    const n = getOddSegmentCount(L, t, desiredTab);
    const innerLen = L - 2 * t;
    const segLen = innerLen / n;
    const cornerOff = cornerOut ? 0 : -t;

    const isTSlot = state.jointType === 'tslot';
    const slotIndices = isTSlot && tslotMode === 'slot'
      ? new Set(pickTSlotIndices(n, !evenOut))
      : new Set();
    const holeIndices = isTSlot && tslotMode === 'hole'
      ? new Set(pickTSlotIndices(n, evenOut))
      : new Set();

    const boltDia = Math.max(0.5, Math.min(state.boltDiaCm, segLen * 0.45));
    const nutW = Math.max(boltDia + 0.5, Math.min(state.nutWidthCm, segLen * 0.85));
    const nutH = Math.max(0.5, Math.min(state.nutThickCm, panelMinDim * 0.12));
    const stemDepth = Math.max(nutH + 1.5, Math.min(state.boltLenCm - t, panelMinDim * 0.34));
    const nutCenter = stemDepth * 0.52;
    const nutStart = Math.max(0.6, nutCenter - nutH / 2);
    const nutEnd = Math.min(stemDepth - 0.6, nutCenter + nutH / 2);

    pushPt(pts, ...pt(sStart, cornerOff));
    pushPt(pts, ...pt(t, cornerOff));

    for (let i = 0; i < n; i++) {
      const segA = t + i * segLen;
      const segB = segA + segLen;
      const isOut = (i % 2 === 0) ? evenOut : !evenOut;
      const off = isOut ? 0 : -t;

      const k = Math.min(kerfHalf, segLen * 0.2);
      const adjA = i === 0 ? segA : (isOut ? segA - k : segA + k);
      const adjB = i === n - 1 ? segB : (isOut ? segB + k : segB - k);

      if (holeIndices.has(i)) {
        const midS = (segA + segB) / 2;
        const [hx, hy] = pt(midS, -t / 2);
        holes.push({ cx: hx, cy: hy, r: Math.max(0.2, boltDia / 2 - k) });
      }

      pushPt(pts, ...pt(adjA, off));

      if (slotIndices.has(i) && !isOut && segLen > nutW + 1.0 && panelMinDim > stemDepth * 2.4) {
        const mid = (segA + segB) / 2;
        const halfBolt = Math.max(0.2, boltDia / 2 - k);
        const halfNut = Math.max(0.4, nutW / 2 - k);
        const baseOff = off;

        pushPt(pts, ...pt(mid - halfBolt, baseOff));
        pushPt(pts, ...pt(mid - halfBolt, baseOff - nutStart));
        pushPt(pts, ...pt(mid - halfNut, baseOff - nutStart));
        pushPt(pts, ...pt(mid - halfNut, baseOff - nutEnd));
        pushPt(pts, ...pt(mid - halfBolt, baseOff - nutEnd));
        pushPt(pts, ...pt(mid - halfBolt, baseOff - stemDepth));
        pushPt(pts, ...pt(mid + halfBolt, baseOff - stemDepth));
        pushPt(pts, ...pt(mid + halfBolt, baseOff - nutEnd));
        pushPt(pts, ...pt(mid + halfNut, baseOff - nutEnd));
        pushPt(pts, ...pt(mid + halfNut, baseOff - nutStart));
        pushPt(pts, ...pt(mid + halfBolt, baseOff - nutStart));
        pushPt(pts, ...pt(mid + halfBolt, baseOff));
      }

      pushPt(pts, ...pt(adjB, off));
    }

    pushPt(pts, ...pt(L - t, cornerOff));
    pushPt(pts, ...pt(sEnd, cornerOff));
  }

  function buildPanels(applyKerf = false) {
    const { outerW: W, outerH: H, outerD: D, t, closed } = getComputedDims();
    const tab = state.tabSizeCm;
    const kerfHalf = applyKerf ? Math.max(0, state.kerfCm / 2) : 0;
    const panels = [];

    if (state.jointType === 'flat') {
      const wallBottom = t;
      const wallTop = closed ? H - t : H;

      const frontBackPts = [
        [0, wallBottom],
        [W, wallBottom],
        [W, wallTop],
        [0, wallTop],
      ];

      const leftRightPts = [
        [t, wallBottom],
        [D - t, wallBottom],
        [D - t, wallTop],
        [t, wallTop],
      ];

      const topBottomPts = [
        [0, 0],
        [W, 0],
        [W, D],
        [0, D],
      ];

      panels.push({
        id: 'front', name: 'Frente', frameW: W, frameH: H,
        points: frontBackPts, holes: [],
        pos: [0, 0, D / 2 - t / 2], rot: [0, 0, 0], explode: [0, 0, 1],
      });
      panels.push({
        id: 'back', name: 'Atrás', frameW: W, frameH: H,
        points: frontBackPts, holes: [],
        pos: [0, 0, -D / 2 + t / 2], rot: [0, 0, 0], explode: [0, 0, -1],
      });
      panels.push({
        id: 'left', name: 'Izquierda', frameW: D, frameH: H,
        points: leftRightPts, holes: [],
        pos: [-W / 2 + t / 2, 0, 0], rot: [0, -Math.PI / 2, 0], explode: [-1, 0, 0],
      });
      panels.push({
        id: 'right', name: 'Derecha', frameW: D, frameH: H,
        points: leftRightPts, holes: [],
        pos: [W / 2 - t / 2, 0, 0], rot: [0, -Math.PI / 2, 0], explode: [1, 0, 0],
      });
      panels.push({
        id: 'bottom', name: 'Base', frameW: W, frameH: D,
        points: topBottomPts, holes: [],
        pos: [0, -H / 2 + t / 2, 0], rot: [Math.PI / 2, 0, 0], explode: [0, -1, 0],
      });
      if (closed) {
        panels.push({
          id: 'top', name: 'Tapa', frameW: W, frameH: D,
          points: topBottomPts, holes: [],
          pos: [0, H / 2 - t / 2, 0], rot: [Math.PI / 2, 0, 0], explode: [0, 1, 0],
        });
      }
      return panels;
    }

    const makeFrontBack = () => {
      const pts = [];
      const holes = [];
      const minDim = Math.min(W, H);
      traceEdge(pts, holes, {
        x0: 0, y0: 0, x1: W, y1: 0, t, desiredTab: tab,
        cornerOut: true, evenOut: false, tslotMode: 'slot', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: W, y0: 0, x1: W, y1: H, t, desiredTab: tab,
        cornerOut: true, evenOut: false, tslotMode: 'slot', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: W, y0: H, x1: 0, y1: H, t, desiredTab: tab,
        cornerOut: true, evenOut: false, flat: !closed,
        tslotMode: closed ? 'slot' : 'none', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: 0, y0: H, x1: 0, y1: 0, t, desiredTab: tab,
        cornerOut: true, evenOut: false, tslotMode: 'slot', panelMinDim: minDim, kerfHalf,
      });
      return { pts, holes };
    };

    const makeTopBottom = () => {
      const pts = [];
      const holes = [];
      const minDim = Math.min(W, D);
      traceEdge(pts, holes, {
        x0: 0, y0: 0, x1: W, y1: 0, t, desiredTab: tab,
        cornerOut: false, evenOut: true, startInset: t, endInset: t,
        tslotMode: 'hole', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: W, y0: 0, x1: W, y1: D, t, desiredTab: tab,
        cornerOut: false, evenOut: true, startInset: t, endInset: t,
        tslotMode: 'hole', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: W, y0: D, x1: 0, y1: D, t, desiredTab: tab,
        cornerOut: false, evenOut: true, startInset: t, endInset: t,
        tslotMode: 'hole', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: 0, y0: D, x1: 0, y1: 0, t, desiredTab: tab,
        cornerOut: false, evenOut: true, startInset: t, endInset: t,
        tslotMode: 'hole', panelMinDim: minDim, kerfHalf,
      });
      return { pts, holes };
    };

    const makeLeftRight = () => {
      const pts = [];
      const holes = [];
      const minDim = Math.min(D, H);
      traceEdge(pts, holes, {
        x0: 0, y0: 0, x1: D, y1: 0, t, desiredTab: tab,
        cornerOut: false, evenOut: false, startInset: t, endInset: t,
        tslotMode: 'slot', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: D, y0: 0, x1: D, y1: H, t, desiredTab: tab,
        cornerOut: false, evenOut: true, startInset: t, endInset: closed ? t : 0,
        tslotMode: 'hole', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: D, y0: H, x1: 0, y1: H, t, desiredTab: tab,
        cornerOut: !closed, evenOut: false, flat: !closed,
        startInset: t, endInset: t,
        tslotMode: closed ? 'slot' : 'none', panelMinDim: minDim, kerfHalf,
      });
      traceEdge(pts, holes, {
        x0: 0, y0: H, x1: 0, y1: 0, t, desiredTab: tab,
        cornerOut: false, evenOut: true, startInset: closed ? t : 0, endInset: t,
        tslotMode: 'hole', panelMinDim: minDim, kerfHalf,
      });
      return { pts, holes };
    };

    const fb = makeFrontBack();
    const lr = makeLeftRight();
    const tb = makeTopBottom();

    panels.push({
      id: 'front', name: 'Frente', frameW: W, frameH: H,
      points: fb.pts, holes: fb.holes,
      pos: [0, 0, D / 2 - t / 2], rot: [0, 0, 0], explode: [0, 0, 1],
    });
    panels.push({
      id: 'back', name: 'Atrás', frameW: W, frameH: H,
      points: fb.pts, holes: fb.holes,
      pos: [0, 0, -D / 2 + t / 2], rot: [0, 0, 0], explode: [0, 0, -1],
    });
    panels.push({
      id: 'left', name: 'Izquierda', frameW: D, frameH: H,
      points: lr.pts, holes: lr.holes,
      pos: [-W / 2 + t / 2, 0, 0], rot: [0, -Math.PI / 2, 0], explode: [-1, 0, 0],
    });
    panels.push({
      id: 'right', name: 'Derecha', frameW: D, frameH: H,
      points: lr.pts, holes: lr.holes,
      pos: [W / 2 - t / 2, 0, 0], rot: [0, -Math.PI / 2, 0], explode: [1, 0, 0],
    });
    panels.push({
      id: 'bottom', name: 'Base', frameW: W, frameH: D,
      points: tb.pts, holes: tb.holes,
      pos: [0, -H / 2 + t / 2, 0], rot: [Math.PI / 2, 0, 0], explode: [0, -1, 0],
    });
    if (closed) {
      panels.push({
        id: 'top', name: 'Tapa', frameW: W, frameH: D,
        points: tb.pts, holes: tb.holes,
        pos: [0, H / 2 - t / 2, 0], rot: [Math.PI / 2, 0, 0], explode: [0, 1, 0],
      });
    }

    return panels;
  }

  // ==========================================================================
  // 5. MOTOR 3D THREE.JS (CAJA AMARILLA CON BORDES NEGROS SOBRE FONDO AZUL)
  // ==========================================================================
  let scene, camera, renderer, controls, boxGroup;
  let hasInitialCamera = false;

  function initThree() {
    const container = dom.canvasMount;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x89B4F8);

    camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20000);

    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.75;
    controls.zoomSpeed = 0.9;
    controls.minDistance = 20;
    controls.maxDistance = 12000;

    const ambient = new THREE.AmbientLight(0xffffff, 0.68);
    scene.add(ambient);

    const topLight = new THREE.DirectionalLight(0xfffdf2, 0.58);
    topLight.position.set(120, 420, 140);
    scene.add(topLight);

    const rightLight = new THREE.DirectionalLight(0xfff6dc, 0.24);
    rightLight.position.set(350, 90, 160);
    scene.add(rightLight);

    const fillLight = new THREE.DirectionalLight(0xdce9ff, 0.12);
    fillLight.position.set(-280, -140, -240);
    scene.add(fillLight);

    boxGroup = new THREE.Group();
    scene.add(boxGroup);

    window.addEventListener('resize', onResize);
    animate();
  }

  function onResize() {
    const width = dom.canvasMount.clientWidth || 1;
    const height = dom.canvasMount.clientHeight || 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function resetCamera() {
    const { outerW, outerH, outerD } = getComputedDims();
    const maxDim = Math.max(outerW, outerH, outerD, 50);
    const dist = maxDim * 2.55;
    camera.position.set(dist * 0.62, dist * 0.44, dist * 0.78);
    controls.target.set(0, 0, 0);
    controls.update();
  }

  function clearBoxGroup() {
    while (boxGroup.children.length > 0) {
      const obj = boxGroup.children[0];
      boxGroup.remove(obj);
      obj.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
          else child.material.dispose();
        }
      });
    }
  }

  function rebuildBox3D() {
    clearBoxGroup();

    const { outerW, outerH, outerD, innerW, innerH, innerD, t } = getComputedDims();
    const panels = buildPanels(false);
    const explodeOffset = state.exploded ? Math.max(outerW, outerH, outerD) * 0.16 : 0;

    const panelMaterial = new THREE.MeshLambertMaterial({
      color: 0xEAB22B,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x000000,
    });

    for (const p of panels) {
      if (!p.points || p.points.length < 3) continue;

      const shape = new THREE.Shape();
      shape.moveTo(p.points[0][0], p.points[0][1]);
      for (let i = 1; i < p.points.length; i++) {
        shape.lineTo(p.points[i][0], p.points[i][1]);
      }
      shape.closePath();

      for (const h of p.holes) {
        const holePath = new THREE.Path();
        holePath.absarc(h.cx, h.cy, h.r, 0, Math.PI * 2, true);
        shape.holes.push(holePath);
      }

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: t,
        bevelEnabled: false,
        curveSegments: 16,
      });

      geo.translate(-p.frameW / 2, -p.frameH / 2, -t / 2);

      const mesh = new THREE.Mesh(geo, panelMaterial);
      const edgesGeo = new THREE.EdgesGeometry(geo, 18);
      const edgesLine = new THREE.LineSegments(edgesGeo, edgeMaterial);
      mesh.add(edgesLine);

      mesh.position.set(
        p.pos[0] + p.explode[0] * explodeOffset,
        p.pos[1] + p.explode[1] * explodeOffset,
        p.pos[2] + p.explode[2] * explodeOffset
      );
      mesh.rotation.set(p.rot[0], p.rot[1], p.rot[2]);

      boxGroup.add(mesh);
    }

    if (!hasInitialCamera) {
      resetCamera();
      hasInitialCamera = true;
    }

    const u = state.units;
    dom.hudOuter.textContent = `Ext: ${fmt(outerW)} × ${fmt(outerH)} × ${fmt(outerD)} ${u}`;
    dom.hudInner.textContent = `Int: ${fmt(innerW)} × ${fmt(innerH)} × ${fmt(innerD)} ${u}`;

    saveConfig();
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  // ==========================================================================
  // 6. COTIZACIÓN POR WHATSAPP (CON TODOS LOS PARÁMETROS GUARDADOS)
  // ==========================================================================
  function getJointLabel() {
    if (state.jointType === 'flat') return 'Plano';
    if (state.jointType === 'finger') return 'Dedo (encastre)';
    return 'Ranura en T';
  }

  function buildWhatsAppMessage() {
    const dims = getComputedDims();
    const {
      outerW, outerH, outerD,
      innerW, innerH, innerD,
      t, closed, panelsCount, areaM2, volumeM3,
    } = dims;

    const u = state.units;
    const refCode = `#CAJA-${Math.round(outerW)}x${Math.round(outerH)}x${Math.round(outerD)}`;
    const dimModeLabel = state.dimMode === 'inside' ? 'Interiores' : 'Exteriores';
    const boxStateLabel = closed ? `Cerrada con tapa (${panelsCount} paneles)` : `Abierta sin tapa (${panelsCount} paneles)`;

    const altOuter = u === 'm'
      ? `${fmtCm(outerW)} × ${fmtCm(outerH)} × ${fmtCm(outerD)} cm`
      : `${fmtM(outerW)} × ${fmtM(outerH)} × ${fmtM(outerD)} m`;
    const altInner = u === 'm'
      ? `${fmtCm(innerW)} × ${fmtCm(innerH)} × ${fmtCm(innerD)} cm`
      : `${fmtM(innerW)} × ${fmtM(innerH)} × ${fmtM(innerD)} m`;

    const lines = [
      `Hola! Quiero cotizar esta caja armada en el configurador 3D:`,
      ``,
      `*Referencia:* ${refCode}`,
      `*Unidad seleccionada:* ${u === 'm' ? 'Metros (m)' : 'Centímetros (cm)'}`,
      `*Dimensiones basadas en:* ${dimModeLabel}`,
      `*Medidas exteriores:* ${fmt(outerW)} × ${fmt(outerH)} × ${fmt(outerD)} ${u} (${altOuter})`,
      `*Medidas interiores:* ${fmt(innerW)} × ${fmt(innerH)} × ${fmt(innerD)} ${u} (${altInner})`,
      `*Espesor del material:* ${fmt(t, u === 'm' ? 3 : 1)} ${u}${u === 'm' ? ` (${fmtCm(t)} cm)` : ''}`,
      `*Tipo de caja:* ${boxStateLabel}`,
      `*Tipo de unión:* ${getJointLabel()}`,
    ];

    if (state.jointType === 'finger' || state.jointType === 'tslot') {
      lines.push(`*Tamaño de pestaña:* ${fmt(state.tabSizeCm)} ${u}${u === 'm' ? ` (${fmtCm(state.tabSizeCm)} cm)` : ''}`);
    }

    if (state.jointType === 'tslot') {
      const decSmall = u === 'm' ? 3 : 1;
      lines.push(
        `*Parámetros Ranura en T:* Tornillo Ø ${fmt(state.boltDiaCm, decSmall)} × ${fmt(state.boltLenCm, decSmall)} ${u} | Tuerca ${fmt(state.nutWidthCm, decSmall)} × ${fmt(state.nutThickCm, decSmall)} ${u}`
      );
    }

    if (state.kerfCm > 0) {
      lines.push(`*Compensación Kerf:* ${fmt(state.kerfCm, 2)} ${u}`);
    }

    lines.push(
      `*Superficie estimada de material:* ${areaM2.toFixed(2)} m²`,
      `*Volumen interior:* ${volumeM3.toFixed(3)} m³`,
      ``,
      `¿Podrían enviarme el presupuesto y plazo de entrega?`
    );

    return lines.join('\n');
  }

  function openWhatsAppQuote() {
    saveConfig();
    const message = buildWhatsAppMessage();
    const cleanPhone = WHATSAPP_PHONE.replace(/\D/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // ==========================================================================
  // 7. GENERADOR DE PLANOS 2D (SVG, DXF AUTOCAD R12, PDF)
  // ==========================================================================
  function layoutPanels2D() {
    const panels = buildPanels(true);
    const gap = Math.max(4, Math.min(20, state.thicknessCm * 2));
    const margin = gap;

    const boxes = panels.map((p) => {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const [x, y] of p.points) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
      return {
        panel: p,
        minX, minY,
        w: maxX - minX,
        h: maxY - minY,
      };
    });

    const row1 = boxes.slice(0, 3);
    const row2 = boxes.slice(3);

    const row1H = Math.max(...row1.map((b) => b.h));
    const row2H = row2.length > 0 ? Math.max(...row2.map((b) => b.h)) : 0;

    const placed = [];
    let cursorX = margin;
    for (const b of row1) {
      placed.push({ ...b, ox: cursorX - b.minX, oy: margin - b.minY, boxX: cursorX, boxY: margin });
      cursorX += b.w + gap;
    }
    const row1W = cursorX - gap + margin;

    cursorX = margin;
    const row2Y = margin + row1H + gap;
    for (const b of row2) {
      placed.push({ ...b, ox: cursorX - b.minX, oy: row2Y - b.minY, boxX: cursorX, boxY: row2Y });
      cursorX += b.w + gap;
    }
    const row2W = row2.length > 0 ? cursorX - gap + margin : 0;

    const totalW = Math.max(row1W, row2W);
    const totalH = row2.length > 0 ? row2Y + row2H + margin : margin * 2 + row1H;

    return { placed, totalW, totalH };
  }

  function generateSVGString() {
    const { placed, totalW, totalH } = layoutPanels2D();
    const strokeColor = state.lineColor || '#000000';
    const strokeW = Math.max(0.25, Math.min(totalW, totalH) * 0.0022).toFixed(2);
    const fontSize = Math.max(6, Math.min(totalW, totalH) * 0.022).toFixed(1);

    let body = '';
    for (const item of placed) {
      const { panel, ox, oy, boxX, boxY, w, h } = item;
      const ptsStr = panel.points
        .map(([x, y]) => `${(x + ox).toFixed(3)},${(y + oy).toFixed(3)}`)
        .join(' ');

      body += `  <g id="panel-${panel.id}">\n`;
      body += `    <polygon points="${ptsStr}" fill="#FFF9E6" fill-opacity="0.35" stroke="${strokeColor}" stroke-width="${strokeW}" />\n`;

      for (const hole of panel.holes) {
        body += `    <circle cx="${(hole.cx + ox).toFixed(3)}" cy="${(hole.cy + oy).toFixed(3)}" r="${hole.r.toFixed(3)}" fill="none" stroke="${strokeColor}" stroke-width="${strokeW}" />\n`;
      }

      if (state.showLabels) {
        const cx = (boxX + w / 2).toFixed(2);
        const cy = (boxY + h / 2).toFixed(2);
        const dimLabel = `${fmt(w)}×${fmt(h)} ${state.units}`;
        body += `    <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-family="Montserrat, Arial, sans-serif" font-size="${fontSize}" font-weight="700" fill="#000000">${panel.name.toUpperCase()}</text>\n`;
        body += `    <text x="${cx}" y="${(Number(cy) + Number(fontSize) * 1.25).toFixed(2)}" text-anchor="middle" dominant-baseline="middle" font-family="monospace" font-size="${(Number(fontSize) * 0.72).toFixed(1)}" fill="#333333">${dimLabel}</text>\n`;
      }

      body += `  </g>\n`;
    }

    return [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW.toFixed(2)}cm" height="${totalH.toFixed(2)}cm" viewBox="0 0 ${totalW.toFixed(2)} ${totalH.toFixed(2)}">`,
      `  <!-- Generador de Cajas 3D | Unidad interna: cm | Kerf: ${state.kerfCm}cm | Unión: ${state.jointType} -->`,
      body + `</svg>`,
    ].join('\n');
  }

  function generateDXFString() {
    const { placed, totalH } = layoutPanels2D();
    // $INSUNITS = 5 (centímetros)
    const lines = [
      '0', 'SECTION',
      '2', 'HEADER',
      '9', '$INSUNITS', '70', '5',
      '0', 'ENDSEC',
      '0', 'SECTION',
      '2', 'ENTITIES',
    ];

    for (const item of placed) {
      const { panel, ox, oy } = item;
      const pts = panel.points;
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % pts.length];
        lines.push(
          '0', 'LINE',
          '8', 'CUT',
          '10', (x1 + ox).toFixed(4),
          '20', (totalH - (y1 + oy)).toFixed(4),
          '30', '0.0',
          '11', (x2 + ox).toFixed(4),
          '21', (totalH - (y2 + oy)).toFixed(4),
          '31', '0.0'
        );
      }
      for (const hole of panel.holes) {
        lines.push(
          '0', 'CIRCLE',
          '8', 'CUT',
          '10', (hole.cx + ox).toFixed(4),
          '20', (totalH - (hole.cy + oy)).toFixed(4),
          '30', '0.0',
          '40', hole.r.toFixed(4)
        );
      }
    }

    lines.push('0', 'ENDSEC', '0', 'EOF');
    return lines.join('\r\n');
  }

  function downloadBlob(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getFileBaseName() {
    const { outerW, outerH, outerD, t } = getComputedDims();
    return `caja_${Math.round(outerW)}x${Math.round(outerH)}x${Math.round(outerD)}cm_e${t}_${state.jointType}`;
  }

  function downloadPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('No se pudo cargar el módulo PDF. Probá descargando el archivo SVG o DXF.');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const { outerW, outerH, outerD, innerW, innerH, innerD, t, closed } = getComputedDims();
    const { placed, totalW, totalH } = layoutPanels2D();

    doc.setFillColor(0, 0, 0);
    doc.rect(0, 0, 297, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('PLANO DE CORTE — CAJA PARAMÉTRICA 3D', 12, 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(
      `Exterior: ${fmt(outerW)} x ${fmt(outerH)} x ${fmt(outerD)} ${state.units}  |  Interior: ${fmt(innerW)} x ${fmt(innerH)} x ${fmt(innerD)} ${state.units}  |  Espesor: ${fmt(t, state.units === 'm' ? 3 : 1)} ${state.units}  |  ${closed ? 'CERRADA (6 piezas)' : 'ABIERTA (5 piezas)'}  |  Unión: ${getJointLabel().toUpperCase()}`,
      12, 17
    );

    const availW = 273;
    const availH = 168;
    const scale = Math.min(availW / totalW, availH / totalH);
    const offsetX = 12 + (availW - totalW * scale) / 2;
    const offsetY = 28 + (availH - totalH * scale) / 2;

    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.25);

    for (const item of placed) {
      const { panel, ox, oy, boxX, boxY, w, h } = item;
      const pts = panel.points;
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % pts.length];
        doc.line(
          offsetX + (x1 + ox) * scale,
          offsetY + (y1 + oy) * scale,
          offsetX + (x2 + ox) * scale,
          offsetY + (y2 + oy) * scale
        );
      }
      for (const hole of panel.holes) {
        doc.circle(
          offsetX + (hole.cx + ox) * scale,
          offsetY + (hole.cy + oy) * scale,
          hole.r * scale
        );
      }
      if (state.showLabels) {
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(
          `${panel.name.toUpperCase()} (${fmt(w)}x${fmt(h)} ${state.units})`,
          offsetX + (boxX + w / 2) * scale,
          offsetY + (boxY + h / 2) * scale,
          { align: 'center' }
        );
      }
    }

    doc.setTextColor(80, 80, 80);
    doc.setFontSize(7.5);
    doc.text(`Plano técnico proporcional. Para corte CNC/láser utilizar el archivo SVG o DXF.`, 12, 203);

    doc.save(`${getFileBaseName()}.pdf`);
  }

  function renderPlanModalPreview() {
    const { outerW, outerH, outerD, t, closed } = getComputedDims();
    const u = state.units;
    const count = closed ? 6 : 5;
    dom.modalSpecsSubtitle.textContent =
      `Exterior: ${fmt(outerW)} × ${fmt(outerH)} × ${fmt(outerD)} ${u}  •  Espesor: ${fmt(t, u === 'm' ? 3 : 1)} ${u}  •  ${count} paneles`;
    dom.planPreviewWrap.innerHTML = generateSVGString();
  }

  // ==========================================================================
  // 8. SINCRONIZACIÓN DE UI Y EVENTOS
  // ==========================================================================
  function syncSegmentedButtons() {
    const activeMap = {
      units: state.units,
      dimMode: state.dimMode,
      boxState: state.boxState,
      jointType: state.jointType,
      showLabels: state.showLabels ? 'yes' : 'no',
    };
    document.querySelectorAll('.seg-btn').forEach((btn) => {
      const expected = activeMap[btn.dataset.group];
      if (expected !== undefined) {
        btn.classList.toggle('active', btn.dataset.value === expected);
      }
    });
  }

  function syncThicknessOptions() {
    const isMeters = state.units === 'm';
    const opts = dom.selectThickness.options;
    if (!opts) return;

    for (let i = 0; i < opts.length; i++) {
      const opt = opts[i];
      if (opt.value === 'custom') continue;
      const cmVal = parseFloat(opt.value);
      if (isNaN(cmVal)) continue;
      if (isMeters) {
        opt.textContent = `${fmtM(cmVal, 3)} m (${fmtCm(cmVal)} cm)`;
      } else {
        opt.textContent = cmVal < 1 ? `${fmtCm(cmVal)} cm (${cmVal * 10} mm)` : `${fmtCm(cmVal)} cm`;
      }
    }

    const matchedPreset = THICKNESS_PRESETS_CM.find((v) => Math.abs(v - state.thicknessCm) < 1e-3);
    dom.selectThickness.value = matchedPreset !== undefined ? String(matchedPreset) : 'custom';
  }

  function syncInputsFromState() {
    const isMeters = state.units === 'm';
    const u = isMeters ? 'm' : 'cm';
    const step = isMeters ? 0.05 : 1;
    const minVal = isMeters ? 0.05 : 5;
    const maxVal = isMeters ? 50 : 5000;
    const sliderMin = isMeters ? 0.1 : 10;
    const sliderMax = isMeters ? 10 : 1000;

    document.querySelectorAll('[data-unit-label]').forEach((el) => {
      el.textContent = u;
    });

    const pairs = [
      [dom.inputWidth, dom.sliderWidth, state.widthCm],
      [dom.inputHeight, dom.sliderHeight, state.heightCm],
      [dom.inputDepth, dom.sliderDepth, state.depthCm],
    ];

    for (const [inp, sld, cm] of pairs) {
      inp.step = step;
      inp.min = minVal;
      inp.max = maxVal;
      inp.value = fmt(cm);

      sld.step = step;
      sld.min = sliderMin;
      sld.max = sliderMax;
      sld.value = Math.min(sliderMax, Math.max(sliderMin, toDisplay(cm))).toFixed(isMeters ? 2 : 0);
    }

    syncThicknessOptions();
    dom.inputThickness.min = isMeters ? 0.002 : 0.2;
    dom.inputThickness.max = isMeters ? 0.5 : 50;
    dom.inputThickness.step = isMeters ? 0.005 : 0.5;
    dom.inputThickness.value = fmt(state.thicknessCm, isMeters ? 3 : 1);

    dom.sliderTabSize.min = isMeters ? 0.06 : 6;
    dom.sliderTabSize.max = isMeters ? 0.8 : 80;
    dom.sliderTabSize.step = isMeters ? 0.01 : 1;
    dom.sliderTabSize.value = toDisplay(state.tabSizeCm).toFixed(isMeters ? 2 : 0);
    dom.tabSizeReadout.textContent = `${fmt(state.tabSizeCm)} ${u}`;

    dom.inputBoltDia.step = isMeters ? 0.005 : 0.5;
    dom.inputBoltLen.step = isMeters ? 0.01 : 1;
    dom.inputNutWidth.step = isMeters ? 0.005 : 0.5;
    dom.inputNutThick.step = isMeters ? 0.005 : 0.5;
    dom.inputBoltDia.value = fmt(state.boltDiaCm, isMeters ? 3 : 1);
    dom.inputBoltLen.value = fmt(state.boltLenCm, isMeters ? 2 : 1);
    dom.inputNutWidth.value = fmt(state.nutWidthCm, isMeters ? 3 : 1);
    dom.inputNutThick.value = fmt(state.nutThickCm, isMeters ? 3 : 1);

    dom.inputKerf.step = isMeters ? 0.001 : 0.05;
    dom.inputKerf.value = fmt(state.kerfCm, isMeters ? 3 : 2);

    syncSegmentedButtons();

    dom.fingerOptionsPanel.classList.toggle('hidden', state.jointType === 'flat');
    dom.tslotOptionsPanel.classList.toggle('hidden', state.jointType !== 'tslot');
  }

  function bindEvents() {
    document.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.group;
        const value = btn.dataset.value;

        document.querySelectorAll(`.seg-btn[data-group="${group}"]`).forEach((b) => {
          b.classList.toggle('active', b === btn);
        });

        if (group === 'units') {
          state.units = value;
          syncInputsFromState();
          rebuildBox3D();
        } else if (group === 'dimMode') {
          state.dimMode = value;
          rebuildBox3D();
        } else if (group === 'boxState') {
          state.boxState = value;
          rebuildBox3D();
        } else if (group === 'jointType') {
          state.jointType = value;
          syncInputsFromState();
          rebuildBox3D();
        } else if (group === 'showLabels') {
          state.showLabels = value === 'yes';
          if (!dom.downloadModal.classList.contains('hidden')) {
            renderPlanModalPreview();
          }
        }
      });
    });

    const bindDimPair = (inputEl, sliderEl, prop) => {
      const updateFromVal = (raw) => {
        const num = parseFloat(raw);
        if (isNaN(num) || num <= 0) return;
        state[prop] = Math.max(5, Math.min(5000, fromDisplay(num)));
        rebuildBox3D();
      };

      inputEl.addEventListener('input', () => {
        updateFromVal(inputEl.value);
        const disp = toDisplay(state[prop]);
        sliderEl.value = Math.min(parseFloat(sliderEl.max), Math.max(parseFloat(sliderEl.min), disp));
      });

      sliderEl.addEventListener('input', () => {
        updateFromVal(sliderEl.value);
        inputEl.value = fmt(state[prop]);
      });
    };

    bindDimPair(dom.inputWidth, dom.sliderWidth, 'widthCm');
    bindDimPair(dom.inputHeight, dom.sliderHeight, 'heightCm');
    bindDimPair(dom.inputDepth, dom.sliderDepth, 'depthCm');

    dom.selectThickness.addEventListener('change', () => {
      if (dom.selectThickness.value !== 'custom') {
        state.thicknessCm = parseFloat(dom.selectThickness.value);
        dom.inputThickness.value = fmt(state.thicknessCm, state.units === 'm' ? 3 : 1);
        rebuildBox3D();
      }
    });

    dom.inputThickness.addEventListener('input', () => {
      const val = parseFloat(dom.inputThickness.value);
      if (isNaN(val) || val <= 0) return;
      state.thicknessCm = Math.max(0.2, Math.min(50, fromDisplay(val)));
      dom.selectThickness.value = 'custom';
      rebuildBox3D();
    });

    dom.sliderTabSize.addEventListener('input', () => {
      const val = parseFloat(dom.sliderTabSize.value);
      if (isNaN(val)) return;
      state.tabSizeCm = Math.max(4, fromDisplay(val));
      dom.tabSizeReadout.textContent = `${fmt(state.tabSizeCm)} ${state.units}`;
      rebuildBox3D();
    });

    const bindMini = (el, prop, minCm) => {
      el.addEventListener('input', () => {
        const val = parseFloat(el.value);
        if (isNaN(val) || val <= 0) return;
        state[prop] = Math.max(minCm, fromDisplay(val));
        rebuildBox3D();
      });
    };
    bindMini(dom.inputBoltDia, 'boltDiaCm', 0.5);
    bindMini(dom.inputBoltLen, 'boltLenCm', 3);
    bindMini(dom.inputNutWidth, 'nutWidthCm', 1);
    bindMini(dom.inputNutThick, 'nutThickCm', 0.5);

    dom.btnExplode.addEventListener('click', () => {
      state.exploded = !state.exploded;
      dom.btnExplode.classList.toggle('active', state.exploded);
      rebuildBox3D();
    });

    dom.btnResetCam.addEventListener('click', () => {
      resetCamera();
    });

    // Botones de WhatsApp (barra lateral y modal)
    dom.btnSendWhatsApp.addEventListener('click', openWhatsAppQuote);
    dom.btnModalWhatsApp.addEventListener('click', openWhatsAppQuote);

    // Modal de descarga
    dom.btnOpenDownload.addEventListener('click', () => {
      renderPlanModalPreview();
      dom.downloadModal.classList.remove('hidden');
    });

    dom.btnCloseModal.addEventListener('click', () => {
      dom.downloadModal.classList.add('hidden');
    });

    dom.downloadModal.addEventListener('click', (e) => {
      if (e.target === dom.downloadModal) {
        dom.downloadModal.classList.add('hidden');
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dom.downloadModal.classList.contains('hidden')) {
        dom.downloadModal.classList.add('hidden');
      }
    });

    dom.inputKerf.addEventListener('input', () => {
      const v = parseFloat(dom.inputKerf.value);
      state.kerfCm = isNaN(v) ? 0 : Math.max(0, fromDisplay(v));
      saveConfig();
      renderPlanModalPreview();
    });

    dom.selectLineColor.addEventListener('change', () => {
      state.lineColor = dom.selectLineColor.value;
      renderPlanModalPreview();
    });

    dom.btnDownloadSVG.addEventListener('click', () => {
      downloadBlob(generateSVGString(), `${getFileBaseName()}.svg`, 'image/svg+xml;charset=utf-8');
    });

    dom.btnDownloadDXF.addEventListener('click', () => {
      downloadBlob(generateDXFString(), `${getFileBaseName()}.dxf`, 'application/dxf;charset=utf-8');
    });

    dom.btnDownloadPDF.addEventListener('click', () => {
      downloadPDF();
    });
  }

  // ==========================================================================
  // 9. INICIALIZACIÓN
  // ==========================================================================
  loadSavedConfig();
  initThree();
  syncInputsFromState();
  bindEvents();
  rebuildBox3D();
})();
