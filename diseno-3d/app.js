/**
 * ============================================================================
 * CONFIGURADOR DE CARTELERÍA COMERCIAL - MOTOR MINIMALISTA CLARO
 * ============================================================================
 * 1. Estética luminosa, limpia y técnica (Cero iconos, diseño tipográfico puro).
 * 2. Corpóreos 3D y tipos de cartelería comercial.
 * 3. Rotación sutil automática en 3D (turntable studio) y conmutación a 2D.
 * 4. Presets rápidos y modo "Medida Libre".
 * 5. Carga de imagen proxy optimizada.
 * 6. Generación de reporte técnico PDF de alta resolución con jsPDF.
 */

// ============================================================================
// ESTADO GLOBAL
// ============================================================================

const signConfig = {
  type: 'corporeo',     // 'corporeo' | 'backlight' | 'alucobond' | 'banderola' | 'totem'
  typeName: 'Corpóreo 3D (Letras en Relieve)',
  width: 200,           // cm
  height: 80,           // cm
  depth: 12,            // cm
  isCustomSize: false,
  lightOn: true,
  viewMode: '3d',       // '3d' | '2d'
  isRotating: true,
  uploadedImage: null,  // HTMLImageElement proxy
  uploadedFileName: '',
  targetPhone: '+5491100000000'
};

// ============================================================================
// REFERENCIAS AL DOM
// ============================================================================

const dom = {
  // Tipos de cartel
  signTypeSelector: document.getElementById('signTypeSelector'),

  // Dimensiones y presets
  presetPillsRow: document.getElementById('presetPillsRow'),
  btnCustomSize: document.getElementById('btnCustomSize'),
  customSlidersBox: document.getElementById('customSlidersBox'),
  sliderWidth: document.getElementById('sliderWidth'),
  sliderHeight: document.getElementById('sliderHeight'),
  sliderDepth: document.getElementById('sliderDepth'),
  dispWidth: document.getElementById('dispWidth'),
  dispHeight: document.getElementById('dispHeight'),
  dispDepth: document.getElementById('dispDepth'),
  surfaceAreaValue: document.getElementById('surfaceAreaValue'),

  // Carga de imagen
  uploadDropzone: document.getElementById('uploadDropzone'),
  fileLogoUpload: document.getElementById('fileLogoUpload'),
  uploadEmptyState: document.getElementById('uploadEmptyState'),
  uploadActiveState: document.getElementById('uploadActiveState'),
  uploadFileName: document.getElementById('uploadFileName'),
  btnRemoveLogo: document.getElementById('btnRemoveLogo'),

  // Iluminación
  btnLightOn: document.getElementById('btnLightOn'),
  btnLightOff: document.getElementById('btnLightOff'),
  ledStatusText: document.getElementById('ledStatusText'),

  // Resumen y acciones
  summaryRef: document.getElementById('summaryRef'),
  summaryDims: document.getElementById('summaryDims'),
  btnGeneratePDF: document.getElementById('btnGeneratePDF'),
  btnWhatsapp: document.getElementById('btnWhatsapp'),

  // Visor 3D y HUD
  viewportSection: document.getElementById('viewportSection'),
  canvasContainer: document.getElementById('canvasContainer'),
  btnView3D: document.getElementById('btnView3D'),
  btnView2D: document.getElementById('btnView2D'),
  btnToggleRotate: document.getElementById('btnToggleRotate'),
  rotateStatusText: document.getElementById('rotateStatusText'),
  btnResetView: document.getElementById('btnResetView'),
  hudWidth: document.getElementById('hudWidth'),
  hudHeight: document.getElementById('hudHeight'),
  hudDepth: document.getElementById('hudDepth')
};

// ============================================================================
// LIENZO GRÁFICO 2D PROXY (CANVAS MAESTRO)
// ============================================================================

const masterCanvas = document.createElement('canvas');
masterCanvas.width = 2048;
masterCanvas.height = 1024;
const masterCtx = masterCanvas.getContext('2d');
let frontTexture = null;

function renderSignCanvas() {
  const w = signConfig.width;
  const h = signConfig.height;

  const targetRatio = Math.max(0.3, w / h);
  masterCanvas.width = 2048;
  masterCanvas.height = Math.round(2048 / targetRatio);

  const cw = masterCanvas.width;
  const ch = masterCanvas.height;

  // Fondo blanco / placa difusora
  masterCtx.fillStyle = '#ffffff';
  masterCtx.fillRect(0, 0, cw, ch);

  // Filete perimetral sutil
  masterCtx.strokeStyle = '#e2e8f0';
  masterCtx.lineWidth = Math.max(4, Math.round(cw * 0.005));
  masterCtx.strokeRect(40, 40, cw - 80, ch - 80);

  // Si hay imagen subida (proxy), dibujarla centrada y proporcionada
  if (signConfig.uploadedImage) {
    const img = signConfig.uploadedImage;
    const maxW = cw * 0.75;
    const maxH = ch * 0.75;
    const imgRatio = img.width / img.height;

    let drawW, drawH;
    if (imgRatio > maxW / maxH) {
      drawW = maxW;
      drawH = maxW / imgRatio;
    } else {
      drawH = maxH;
      drawW = maxH * imgRatio;
    }

    const posX = (cw - drawW) / 2;
    const posY = (ch - drawH) / 2;
    masterCtx.drawImage(img, posX, posY, drawW, drawH);

  } else {
    // Tipografía predeterminada suiza
    masterCtx.fillStyle = '#090a0f';
    masterCtx.textAlign = 'center';
    masterCtx.textBaseline = 'middle';

    const mainFontSize = Math.round(ch * 0.22);
    masterCtx.font = `bold ${mainFontSize}px "Inter", sans-serif`;
    masterCtx.letterSpacing = '8px';
    masterCtx.fillText('STUDIO SIGN', cw / 2, ch / 2 - ch * 0.08);

    const subFontSize = Math.round(ch * 0.09);
    masterCtx.fillStyle = '#64748b';
    masterCtx.font = `500 ${subFontSize}px "JetBrains Mono", monospace`;
    masterCtx.letterSpacing = '10px';
    masterCtx.fillText('ARCHITECTURAL CAD', cw / 2, ch / 2 + ch * 0.12);
  }

  if (frontTexture) {
    frontTexture.needsUpdate = true;
  }
}

// ============================================================================
// MOTOR 3D THREE.JS (ESTUDIO LUMINOSO & ROTACIÓN AUTOMÁTICA)
// ============================================================================

let scene, camera, renderer, controls;
let signGroup;
let ambientLight, directionalLight, fillLight, ledBackLight;

function init3D() {
  const container = dom.canvasContainer;
  const width = container.clientWidth;
  const height = container.clientHeight;

  // 1. Escena con fondo claro arquitectónico
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f2f5);

  // 2. Cámara
  camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(2.6, 1.4, 3.4);

  // 3. Renderizador WebGL
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true, // Requerido para capturas de alta resolución PDF
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  // 4. OrbitControls con auto-rotación sutil
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8; // Rotación lenta y sutil
  controls.minDistance = 1.2;
  controls.maxDistance = 10;
  controls.maxPolarAngle = Math.PI / 2 + 0.02; // No pasar bajo el suelo
  controls.target.set(0, 0, 0);

  // Pausar auto-rotación temporalmente cuando el usuario interactúa
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
  });
  controls.addEventListener('end', () => {
    if (signConfig.isRotating && signConfig.viewMode === '3d') {
      setTimeout(() => { controls.autoRotate = true; }, 1500);
    }
  });

  // 5. Iluminación difusa de estudio
  ambientLight = new THREE.AmbientLight(0xffffff, 0.82);
  scene.add(ambientLight);

  directionalLight = new THREE.DirectionalLight(0xffffff, 0.85);
  directionalLight.position.set(3, 5, 3.5);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 1024;
  directionalLight.shadow.mapSize.height = 1024;
  directionalLight.shadow.bias = -0.0005;
  scene.add(directionalLight);

  fillLight = new THREE.DirectionalLight(0xe0e7ff, 0.4);
  fillLight.position.set(-3, 2, -2);
  scene.add(fillLight);

  // Halo LED trasero
  ledBackLight = new THREE.PointLight(0xffffff, 1.8, 4.0);
  ledBackLight.position.set(0, 0, -0.1);
  scene.add(ledBackLight);

  // 6. Suelo de estudio y pared difusa
  buildStudioEnvironment();

  // 7. Grupo de geometría
  signGroup = new THREE.Group();
  scene.add(signGroup);

  // Textura
  frontTexture = new THREE.CanvasTexture(masterCanvas);
  frontTexture.anisotropy = 4;

  renderSignCanvas();
  buildSign3D();

  // Loop de animación
  animate();

  window.addEventListener('resize', onWindowResize);
}

function buildStudioEnvironment() {
  // Suelo difuso que recibe sombras de contacto
  const floorGeo = new THREE.PlaneGeometry(16, 16);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.12 });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -1.1;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Pared arquitectónica de fondo
  const wallGeo = new THREE.PlaneGeometry(16, 8);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xebedf2,
    roughness: 0.95,
    metalness: 0.02
  });
  const wallMesh = new THREE.Mesh(wallGeo, wallMat);
  wallMesh.position.set(0, 0.4, -0.6);
  wallMesh.receiveShadow = true;
  scene.add(wallMesh);
}

// ============================================================================
// CONSTRUCCIÓN DEL MODELO 3D SEGÚN TIPO
// ============================================================================

function buildSign3D() {
  while (signGroup.children.length > 0) {
    const obj = signGroup.children[0];
    signGroup.remove(obj);
    if (obj.geometry) obj.geometry.dispose();
  }

  const w = signConfig.width / 100;
  const h = signConfig.height / 100;
  const d = signConfig.depth / 100;

  const isLit = signConfig.lightOn;
  if (ledBackLight) {
    ledBackLight.intensity = isLit ? 2.2 : 0;
  }

  // Material de marco minimalista (Aluminio negro satinado)
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x181a20,
    roughness: 0.4,
    metalness: 0.6
  });

  // Material de cara frontal (difusor opalino con textura)
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontTexture,
    roughness: 0.25,
    metalness: 0.05,
    emissive: isLit ? new THREE.Color(0xffffff) : new THREE.Color(0x000000),
    emissiveMap: isLit ? frontTexture : null,
    emissiveIntensity: isLit ? 1.2 : 0
  });

  // 1. CORPÓREO 3D (Letras en relieve sobre placa bastidor)
  if (signConfig.type === 'corporeo') {
    // Placa bastidor trasera
    const backGeo = new THREE.BoxGeometry(w, h, d * 0.6);
    const backMesh = new THREE.Mesh(backGeo, chassisMat);
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    signGroup.add(backMesh);

    // Cara difusora frontal
    const fGeo = new THREE.PlaneGeometry(w * 0.97, h * 0.94);
    const fMesh = new THREE.Mesh(fGeo, frontMat);
    fMesh.position.z = (d * 0.6) / 2 + 0.002;
    signGroup.add(fMesh);

    // Letras corpóreas extrusionadas en bloque 3D
    const lettersCount = 5;
    const blockW = (w * 0.65) / lettersCount;
    const blockH = h * 0.36;
    const blockD = 0.04; // 4 cm de espesor corpóreo

    const corpMat = new THREE.MeshStandardMaterial({
      color: 0x090a0f,
      roughness: 0.2,
      metalness: 0.5
    });

    for (let i = 0; i < lettersCount; i++) {
      const bGeo = new THREE.BoxGeometry(blockW * 0.75, blockH, blockD);
      const bMesh = new THREE.Mesh(bGeo, corpMat);
      const posX = -((w * 0.65) / 2) + (i * blockW) + blockW / 2;
      bMesh.position.set(posX, 0, (d * 0.6) / 2 + blockD / 2 + 0.004);
      bMesh.castShadow = true;
      signGroup.add(bMesh);
    }

  // 2. CAJA BACKLIGHT (Caja prismática estándar)
  } else if (signConfig.type === 'backlight') {
    const boxGeo = new THREE.BoxGeometry(w, h, d);
    const boxMesh = new THREE.Mesh(boxGeo, chassisMat);
    boxMesh.castShadow = true;
    signGroup.add(boxMesh);

    const fGeo = new THREE.PlaneGeometry(w * 0.97, h * 0.95);
    const fMesh = new THREE.Mesh(fGeo, frontMat);
    fMesh.position.z = d / 2 + 0.002;
    signGroup.add(fMesh);

  // 3. BANDEJA CALADA ALUCOBOND
  } else if (signConfig.type === 'alucobond') {
    const trayGeo = new THREE.BoxGeometry(w, h, d * 0.7);
    const trayMat = new THREE.MeshStandardMaterial({
      color: 0x22242a,
      roughness: 0.3,
      metalness: 0.8
    });
    const trayMesh = new THREE.Mesh(trayGeo, trayMat);
    trayMesh.castShadow = true;
    signGroup.add(trayMesh);

    // Frente calado con acrílico saliente
    const fGeo = new THREE.PlaneGeometry(w * 0.85, h * 0.7);
    const fMesh = new THREE.Mesh(fGeo, frontMat);
    fMesh.position.z = (d * 0.7) / 2 + 0.005;
    signGroup.add(fMesh);

  // 4. BANDEROLA SALIENTE DOBLE FAZ (Con anclaje a pared a la izquierda)
  } else if (signConfig.type === 'banderola') {
    const signBox = new THREE.BoxGeometry(w * 0.8, h, d);
    const boxMesh = new THREE.Mesh(signBox, chassisMat);
    boxMesh.castShadow = true;
    boxMesh.position.x = (w * 0.8) / 2 + 0.1;
    signGroup.add(boxMesh);

    // Cara frontal
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.75, h * 0.92), frontMat);
    f1.position.set((w * 0.8) / 2 + 0.1, 0, d / 2 + 0.002);
    signGroup.add(f1);

    // Cara trasera (doble faz)
    const f2 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.75, h * 0.92), frontMat);
    f2.position.set((w * 0.8) / 2 + 0.1, 0, -d / 2 - 0.002);
    f2.rotation.y = Math.PI;
    signGroup.add(f2);

    // Soportes de anclaje mural en acero negro
    const bracketGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.22);
    const bMat = new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0.9 });
    
    const bTop = new THREE.Mesh(bracketGeo, bMat);
    bTop.rotation.z = Math.PI / 2;
    bTop.position.set(0, h * 0.35, 0);
    signGroup.add(bTop);

    const bBottom = new THREE.Mesh(bracketGeo, bMat);
    bBottom.rotation.z = Math.PI / 2;
    bBottom.position.set(0, -h * 0.35, 0);
    signGroup.add(bBottom);

  // 5. TÓTEM VERTICAL MONOLÍTICO
  } else if (signConfig.type === 'totem') {
    const totemW = Math.min(w, 0.9);
    const totemH = Math.max(h, 2.0);
    const totemD = 0.22;

    const baseGeo = new THREE.BoxGeometry(totemW * 1.15, 0.08, totemD * 1.3);
    const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
    baseMesh.position.y = -totemH / 2 + 0.04;
    signGroup.add(baseMesh);

    const totemGeo = new THREE.BoxGeometry(totemW, totemH, totemD);
    const totemMesh = new THREE.Mesh(totemGeo, chassisMat);
    totemMesh.castShadow = true;
    signGroup.add(totemMesh);

    // Panel luminoso vertical
    const fGeo = new THREE.PlaneGeometry(totemW * 0.9, totemH * 0.85);
    const fMesh = new THREE.Mesh(fGeo, frontMat);
    fMesh.position.z = totemD / 2 + 0.002;
    signGroup.add(fMesh);
  }
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

function onWindowResize() {
  const container = dom.canvasContainer;
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

// ============================================================================
// CONMUTACIÓN VISTA 3D VS VISTA 2D
// ============================================================================

function setViewMode(mode) {
  signConfig.viewMode = mode;

  if (mode === '2d') {
    dom.btnView2D.classList.add('active');
    dom.btnView3D.classList.remove('active');
    controls.autoRotate = false;
    controls.enableRotate = false;

    // Alinear cámara al frente ortogonalmente
    const maxDim = Math.max(signConfig.width / 100, signConfig.height / 100);
    const dist = Math.max(2.5, maxDim * 1.8);

    animateCamera(new THREE.Vector3(0, 0, dist), new THREE.Vector3(0, 0, 0));

  } else {
    dom.btnView3D.classList.add('active');
    dom.btnView2D.classList.remove('active');
    controls.enableRotate = true;
    controls.autoRotate = signConfig.isRotating;

    setCameraIsometric();
  }
}

function setCameraIsometric() {
  const dist = Math.max(signConfig.width / 100, signConfig.height / 100) * 1.5;
  animateCamera(new THREE.Vector3(dist * 0.9, dist * 0.5, dist * 1.1), new THREE.Vector3(0, 0, 0));
}

function animateCamera(targetPos, targetLookAt) {
  const startPos = camera.position.clone();
  const startTime = performance.now();
  const duration = 400;

  function step(time) {
    const elapsed = time - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);

    camera.position.lerpVectors(startPos, targetPos, ease);
    controls.target.lerp(targetLookAt, ease);

    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ============================================================================
// PROCESAMIENTO DE IMAGEN PROXY
// ============================================================================

function handleImageUpload(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const rawDataUrl = e.target.result;
    const tempImg = new Image();

    tempImg.onload = () => {
      // Downscale a versión proxy liviana (máx 1024px)
      const maxDim = 1024;
      let w = tempImg.width, h = tempImg.height;

      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
        else { w = Math.round((w * maxDim) / h); h = maxDim; }
      }

      const proxyCanvas = document.createElement('canvas');
      proxyCanvas.width = w;
      proxyCanvas.height = h;
      const pCtx = proxyCanvas.getContext('2d');
      pCtx.drawImage(tempImg, 0, 0, w, h);

      const proxyDataUrl = proxyCanvas.toDataURL('image/jpeg', 0.85);

      const finalImg = new Image();
      finalImg.onload = () => {
        signConfig.uploadedImage = finalImg;
        signConfig.uploadedFileName = file.name;

        dom.uploadEmptyState.classList.add('hidden');
        dom.uploadActiveState.classList.remove('hidden');
        dom.uploadFileName.textContent = file.name;

        renderSignCanvas();
      };
      finalImg.src = proxyDataUrl;
    };
    tempImg.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

// ============================================================================
// GENERACIÓN DE REPORTE TÉCNICO EN PDF (JSPDF)
// ============================================================================

function generateTechnicalPDF() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('Error al cargar la librería de PDF. Por favor, recargue la página.');
    return;
  }

  // 1. Capturar snapshot actual del visor 3D
  renderer.render(scene, camera);
  const canvasSnapshot = renderer.domElement.toDataURL('image/jpeg', 0.95);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;

  // Fondo sutil blanco / limpio
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Cabecera Técnica
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(9, 10, 15);
  doc.text('STUDIO CAD // REPORTE TÉCNICO DE ESPECIFICACIÓN', margin, 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Hoja de previsualización y cotización para fabricación de cartelería comercial', margin, 30);

  // Línea divisoria
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(margin, 34, pageWidth - margin, 34);

  // Metadatos en dos columnas
  doc.setFontSize(9);
  doc.setTextColor(9, 10, 15);

  // Columna Izquierda
  doc.setFont('helvetica', 'bold');
  doc.text('REFERENCIA:', margin, 42);
  doc.setFont('helvetica', 'normal');
  doc.text(dom.summaryRef.textContent, margin + 28, 42);

  doc.setFont('helvetica', 'bold');
  doc.text('ESTRUCTURA:', margin, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(signConfig.typeName, margin + 28, 48);

  doc.setFont('helvetica', 'bold');
  doc.text('DIMENSIONES:', margin, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(`${signConfig.width} cm (ancho) x ${signConfig.height} cm (alto) x ${signConfig.depth} cm (fondo)`, margin + 28, 54);

  // Columna Derecha
  const col2 = 120;
  doc.setFont('helvetica', 'bold');
  doc.text('SUPERFICIE:', col2, 42);
  doc.setFont('helvetica', 'normal');
  doc.text(dom.surfaceAreaValue.textContent, col2 + 26, 42);

  doc.setFont('helvetica', 'bold');
  doc.text('ILUMINACIÓN:', col2, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(signConfig.lightOn ? 'Módulo LED High-Output IP65' : 'Sin iluminación', col2 + 26, 48);

  doc.setFont('helvetica', 'bold');
  doc.text('FECHA:', col2, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date().toLocaleDateString('es-ES'), col2 + 26, 54);

  // Línea divisoria
  doc.line(margin, 60, pageWidth - margin, 60);

  // Título de la imagen
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PREVIEW RENDER 3D // ENSAMBLE FINAL', margin, 68);

  // Incrustar imagen 3D centrada
  const imgWidth = pageWidth - margin * 2;
  const imgHeight = (imgWidth * 9) / 16;
  doc.addImage(canvasSnapshot, 'JPEG', margin, 72, imgWidth, imgHeight);

  // Caja de notas para fabricación
  const boxY = 72 + imgHeight + 8;
  doc.setFillColor(248, 249, 251);
  doc.rect(margin, boxY, imgWidth, 42, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(margin, boxY, imgWidth, 42, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(9, 10, 15);
  doc.text('PAUTAS DE FABRICACIÓN E INSTALACIÓN:', margin + 6, boxY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 85, 99);
  doc.text('• Chasis estructural en perfilería de aluminio con acabado anodizado negro mate.', margin + 6, boxY + 15);
  doc.text('• Panel difusor en acrílico colado opalino de 3.2 mm apto para intemperie.', margin + 6, boxY + 21);
  doc.text('• Conexión eléctrica estanca con fuente switching 12V protegida.', margin + 6, boxY + 27);
  doc.text('• Gráfica vectorial aplicada mediante impresión UV o vinilo translúcido de alta adhesión.', margin + 6, boxY + 33);

  // Pie de página
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('Documento generado automáticamente por Studio CAD Signage Configurator.', margin, pageHeight - 12);
  doc.text('Página 1 / 1', pageWidth - margin - 18, pageHeight - 12);

  // Descargar archivo
  const refCode = dom.summaryRef.textContent.replace(/[^a-zA-Z0-9_-]/g, '');
  doc.save(`Especificacion_Cartel_${refCode}.pdf`);
}

// ============================================================================
// ACTUALIZACIÓN DE MEDIDAS Y TEXTOS
// ============================================================================

function updateDimensions() {
  const w = signConfig.width;
  const h = signConfig.height;
  const d = signConfig.depth;

  const areaM2 = ((w * h) / 10000).toFixed(2);
  dom.surfaceAreaValue.textContent = `${areaM2} m²`;

  dom.dispWidth.textContent = `${w} cm`;
  dom.dispHeight.textContent = `${h} cm`;
  dom.dispDepth.textContent = `${d} cm`;

  dom.hudWidth.textContent = `${(w / 100).toFixed(2)} m`;
  dom.hudHeight.textContent = `${(h / 100).toFixed(2)} m`;
  dom.hudDepth.textContent = `${d} cm`;

  dom.summaryDims.textContent = `${w} × ${h} × ${d} cm`;
  dom.summaryRef.textContent = `REF // #SIG-${w}${h}`;

  dom.sliderWidth.value = w;
  dom.sliderHeight.value = h;
  dom.sliderDepth.value = d;

  renderSignCanvas();
  buildSign3D();
}

// ============================================================================
// SERIALIZACIÓN A WHATSAPP
// ============================================================================

function sendWhatsAppQuote() {
  const cleanPhone = signConfig.targetPhone.replace(/[^0-9]/g, '');
  const areaM2 = ((signConfig.width * signConfig.height) / 10000).toFixed(2);
  const lightText = signConfig.lightOn ? 'Sí, incluye módulo LED High-Output IP65' : 'No (Sin iluminación)';

  const message = 
`👋 *Hola! Deseo cotizar la fabricación de este cartel comercial:*

📋 *Tipo:* ${signConfig.typeName}
📐 *Medidas:* ${signConfig.width} cm (ancho) × ${signConfig.height} cm (alto) × ${signConfig.depth} cm (espesor)
📏 *Superficie:* ${areaM2} m² (${(signConfig.width/100).toFixed(2)} m × ${(signConfig.height/100).toFixed(2)} m)
💡 *Iluminación:* ${lightText}
🖼️ *Gráfica:* ${signConfig.uploadedImage ? 'Logo propio cargado' : 'Diseño estándar'}
🔖 *Código:* ${dom.summaryRef.textContent}

¿Podrían indicarme costo aproximado y tiempos de fabricación? ¡Muchas gracias!`;

  window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

function setupEventListeners() {
  // 1. Selector de Tipos de Cartel
  dom.signTypeSelector.querySelectorAll('.clean-card').forEach(card => {
    card.addEventListener('click', () => {
      dom.signTypeSelector.querySelectorAll('.clean-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      signConfig.type = card.dataset.type;
      signConfig.typeName = card.querySelector('.card-title').textContent;
      buildSign3D();
    });
  });

  // 2. Selector de Presets de Medidas
  dom.presetPillsRow.querySelectorAll('.preset-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      dom.presetPillsRow.querySelectorAll('.preset-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      if (pill.id === 'btnCustomSize') {
        signConfig.isCustomSize = true;
      } else {
        signConfig.isCustomSize = false;
        signConfig.width = parseInt(pill.dataset.w, 10);
        signConfig.height = parseInt(pill.dataset.h, 10);
        signConfig.depth = parseInt(pill.dataset.d, 10);
        updateDimensions();
      }
    });
  });

  // 3. Sliders libres
  dom.sliderWidth.addEventListener('input', (e) => {
    signConfig.width = parseInt(e.target.value, 10);
    activateCustomSizePill();
    updateDimensions();
  });

  dom.sliderHeight.addEventListener('input', (e) => {
    signConfig.height = parseInt(e.target.value, 10);
    activateCustomSizePill();
    updateDimensions();
  });

  dom.sliderDepth.addEventListener('input', (e) => {
    signConfig.depth = parseInt(e.target.value, 10);
    activateCustomSizePill();
    updateDimensions();
  });

  function activateCustomSizePill() {
    dom.presetPillsRow.querySelectorAll('.preset-pill').forEach(p => p.classList.remove('active'));
    dom.btnCustomSize.classList.add('active');
    signConfig.isCustomSize = true;
  }

  // 4. Carga de archivo proxy
  dom.fileLogoUpload.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleImageUpload(e.target.files[0]);
    }
  });

  dom.btnRemoveLogo.addEventListener('click', (e) => {
    e.stopPropagation();
    signConfig.uploadedImage = null;
    signConfig.uploadedFileName = '';
    dom.uploadActiveState.classList.add('hidden');
    dom.uploadEmptyState.classList.remove('hidden');
    dom.fileLogoUpload.value = '';
    renderSignCanvas();
  });

  // 5. Toggle de Iluminación LED
  dom.btnLightOn.addEventListener('click', () => {
    signConfig.lightOn = true;
    dom.btnLightOn.classList.add('active');
    dom.btnLightOff.classList.remove('active');
    dom.ledStatusText.textContent = 'Activo — 6500K blanco puro';
    buildSign3D();
  });

  dom.btnLightOff.addEventListener('click', () => {
    signConfig.lightOn = false;
    dom.btnLightOff.classList.add('active');
    dom.btnLightOn.classList.remove('active');
    dom.ledStatusText.textContent = 'Inactivo — Estructura sin iluminación';
    buildSign3D();
  });

  // 6. Conmutación 3D / 2D
  dom.btnView3D.addEventListener('click', () => setViewMode('3d'));
  dom.btnView2D.addEventListener('click', () => setViewMode('2d'));

  // 7. Toggle de Rotación Automática
  dom.btnToggleRotate.addEventListener('click', () => {
    signConfig.isRotating = !signConfig.isRotating;
    controls.autoRotate = signConfig.isRotating && signConfig.viewMode === '3d';
    dom.rotateStatusText.textContent = signConfig.isRotating ? 'Rotación Activa' : 'Pausado';
    dom.btnToggleRotate.querySelector('.status-dot').classList.toggle('paused', !signConfig.isRotating);
  });

  dom.btnResetView.addEventListener('click', () => {
    if (signConfig.viewMode === '2d') setViewMode('2d');
    else setCameraIsometric();
  });

  // 8. Generar PDF Técnico
  dom.btnGeneratePDF.addEventListener('click', generateTechnicalPDF);

  // 9. Cotización WhatsApp
  dom.btnWhatsapp.addEventListener('click', sendWhatsAppQuote);
}

// ============================================================================
// ARRANQUE
// ============================================================================

window.addEventListener('DOMContentLoaded', () => {
  init3D();
  setupEventListeners();
  updateDimensions();
});
