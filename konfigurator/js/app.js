import * as THREE from 'three';
window.THREE = THREE;
import { OrbitControls } from 'three/addons/controls/OrbitControls.js?v=158';

import { ModelRegistry } from './ModelRegistry.js?v=165';
import { BarBuilder } from './BarBuilder.js?v=167';
import { BrandingManager, PANORAMA_PRESETS } from './BrandingManager.js?v=166';
import { LedManager } from './LedManager.js?v=158';
import { Tour } from './Tour.js?v=167';
import { CalibrationTool } from './CalibrationTool.js?v=158';
import { t, getCurrentLang, applyLanguage, initI18n, formatBarSpan, formatShelfSpan, getTranslatedMailto, onLanguageChange } from './i18n.js?v=167';
import { computePrintSpec, renderPrintSpecHTML, renderPanoramaGraphicSpecHTML, moduleGraphicSpecText } from './PrintSpec.js?v=159';
import { buildTechDrawingSVG, printTechDrawing } from './TechDrawing.js?v=168';
import { captureCleanViews, openProjectCard, PRINT_SPEC_PRINT_CSS } from './ProjectCard.js?v=168';
import { PRINT_LOGO_MARGIN, PRINT_LOGO_PREVIEW, PRINT_LOGO_PREVIEW_CSS, writePrintDocument } from './PrintBrand.js';
import { Wizard } from './Wizard.js?v=167';

const LAYOUT_HISTORY_LIMIT = 25;

// Natychmiastowa inicjalizacja wielojęzyczności przy ładowaniu modułu
initI18n();
window.showToast = (msg) => {
    if (window.app && typeof window.app.showToast === 'function') {
        window.app.showToast(msg);
    }
};

class ArtbarApp {
    constructor() {
        this.container = document.getElementById('viewport-container');
        this.canvas = document.getElementById('three-canvas');
        this.layoutHistory = [];
        this.undoLayoutButton = document.getElementById('btn-undo-layout');

        // Odczyt bieżącego języka i nasłuchiwanie zmian
        this.currentLang = getCurrentLang();
        onLanguageChange((lang) => {
            this.currentLang = lang;
            if (this.barBuilder) {
                this.updateUIStats(this.barBuilder.getStats());
            }
            this.wizard?.render();
            if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
                const hint = document.querySelector('.canvas-hint');
                if (hint) hint.innerHTML = t('canvas_hint_touch');
            }
        });

        this._renderQueued = false;
        this._rafId = null;
        this._dirtyShadows = true;
        this._dirtyLights = true;
        this._inRenderFrame = false;

        this.initThree();
        this.initLights();
        this.initEnvironment();

        this.registry = new ModelRegistry();
        this.barBuilder = new BarBuilder(this.scene, this.camera, this.renderer, this.registry, (stats) => this.updateUIStats(stats));
        this.brandingManager = new BrandingManager(this.barBuilder, this.registry);
        this.ledManager = new LedManager(this.barBuilder, this.registry);

        // Logo i LED dla nowego modułu. Fronty są przeliczane po zmianie całego układu.
        this.barBuilder.onModuleAdded = (moduleData) => {
            if (this.brandingManager.currentTexture) {
                this.brandingManager.applyToModule(moduleData, this.brandingManager.currentTexture);
            }
            if (this.ledManager) {
                this.ledManager.applyToModule(moduleData);
            }
        };
        this.barBuilder.onSelectionChanged = () => {
            if (!this.barBuilder.selectedModule &&
                (document.body.dataset.mobileSheet === 'graphics' || document.body.dataset.mobileSheet === 'led')) {
                this.closeMobilePropSheet();
            }
            this.updateModuleGraphicUI();
            this.requestRender();
            this.tour?.onAction('selection_level', {
                mode: this.barBuilder.selectionMode,
                subgroup: this.barBuilder.selectionSubgroup,
                hasSelection: !!this.barBuilder.selectedModule
            });
        };

        // Automatyczne wykrywanie modułów: wygląd i LED są przypisane do numeru układu
        this.barBuilder.isGroupPinned = (id) => this.brandingManager.activeLayoutId === id || this.ledManager.activeLayoutId === id;
        this.barBuilder.hasOwnLook = (id) => this.brandingManager.hasLayoutLook(id) || this.ledManager.hasLayoutLed(id);
        this.barBuilder.onGroupSplit = (from, to) => {
            this.brandingManager.cloneLayoutLook(from, to);
            this.ledManager.cloneLayoutLed(from, to);
        };
        this.barBuilder.onGroupMerge = (groupId, sources) => this.brandingManager.mergeLayoutLooks(groupId, sources);
        this.barBuilder.onGroupsChanged = () => {
            this.ledManager.applyToAll();
            this.requestRender({ shadows: true, lights: true });
        };

        this.activeSocketClickContext = null;

        this.initEvents();
        this.initUI();
        this.initFullscreen();
        this.initLeaveGuard();

        // Uruchom pętlę renderowania od razu
        this.animate();

        // Uruchom ładowanie modeli
        this.loadModels();
    }

    initThree() {
        // Scena
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x121212);
        this.scene.fog = new THREE.FogExp2(0x121212, 0.035);

        // Kamery: Perspektywiczna i Ortograficzna (Aksonometryczna / Ortho pod kątem)
        const aspect = window.innerWidth / window.innerHeight;
        this.perspCamera = new THREE.PerspectiveCamera(45, aspect, 0.2, 100);
        this.perspCamera.position.set(0, 6.5, 9.5);

        this.orthoFrustumSize = 8.5;
        this.orthoCamera = new THREE.OrthographicCamera(
            -this.orthoFrustumSize * aspect / 2,
            this.orthoFrustumSize * aspect / 2,
            this.orthoFrustumSize / 2,
            -this.orthoFrustumSize / 2,
            0.2,
            100
        );
        this.orthoCamera.position.set(10, 8.5, 10);
        this.orthoCamera.lookAt(0, 0.5, 0);

        this.camera = this.perspCamera;
        this.cameraMode = 'perspective';

        // Renderer
        const isMobileOrTouch = window.innerWidth <= 900 || window.matchMedia?.('(pointer: coarse)')?.matches;
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            preserveDrawingBuffer: false,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileOrTouch ? 1.5 : 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.shadowMap.autoUpdate = false;
        this.renderer.shadowMap.needsUpdate = true;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;

        // Kontroler kamery OrbitControls
        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.18;
        this.controls.maxPolarAngle = Math.PI / 2 - 0.02; // Nie pozwól zajrzeć pod podłogę
        this.controls.minDistance = 2.0;
        this.controls.maxDistance = 40.0;
        this.controls.minZoom = 0.25;
        this.controls.maxZoom = 4.0;
        this.controls.target.set(0, 0.6, 0);
        this.cameraAnimationFrame = null;
        this.controls.addEventListener('start', () => {
            this.cancelCameraAnimation();
            this.requestRender();
        });
        this.controls.addEventListener('change', () => {
            if (!this._inRenderFrame) this.requestRender();
        });
        this.controls.addEventListener('end', () => this.requestRender());
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) this.requestRender();
        });

        // Płaszczyzna raycastingu dla podłogi
        this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        // Resize handler
        window.addEventListener('resize', () => this.onResize());
    }

    setCameraView(mode, targetPosition, targetLookAt) {
        this.cancelCameraAnimation();
        const offset = this.camera.position.clone().sub(this.controls.target);
        const perspectiveSpanPerMeter = 2 * Math.tan(THREE.MathUtils.degToRad(this.perspCamera.getEffectiveFOV()) / 2);
        const visibleHeight = this.camera.isOrthographicCamera
            ? this.orthoFrustumSize / this.camera.zoom
            : offset.length() * perspectiveSpanPerMeter;
        const viewDirection = targetPosition.clone().sub(targetLookAt);
        const isOrtho = mode === 'orthographic';
        const distance = isOrtho
            ? viewDirection.length()
            : THREE.MathUtils.clamp(visibleHeight / perspectiveSpanPerMeter, this.controls.minDistance, this.controls.maxDistance);

        this.cameraMode = mode;
        this.camera = isOrtho ? this.orthoCamera : this.perspCamera;
        if (isOrtho) {
            this.camera.zoom = THREE.MathUtils.clamp(this.orthoFrustumSize / visibleHeight, this.controls.minZoom, this.controls.maxZoom);
            this.updateOrthoFrustum();
        }
        this.camera.position.copy(this.controls.target).add(offset.setLength(distance));
        this.controls.object = this.camera;
        this.controls.update();
        this.barBuilder.camera = this.camera;
        this.animateCamera(viewDirection.setLength(distance), targetLookAt);
    }

    updateOrthoFrustum() {
        if (!this.orthoCamera) return;
        const aspect = window.innerWidth / window.innerHeight;
        this.orthoCamera.left = -this.orthoFrustumSize * aspect / 2;
        this.orthoCamera.right = this.orthoFrustumSize * aspect / 2;
        this.orthoCamera.top = this.orthoFrustumSize / 2;
        this.orthoCamera.bottom = -this.orthoFrustumSize / 2;
        this.orthoCamera.updateProjectionMatrix();
    }

    initLights() {
        // Parametry położenia światła sferycznego
        this.lightDistance = 18.0;
        this.lightAzimuth = 38; // stopnie
        this.lightElevation = 55; // stopnie

        // Oświetlenie studyjne dopasowane do ciemnych satynowych mebli Artbar
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(this.ambientLight);

        // Główne światło kierunkowe z cieniami
        const isMobileOrTouch = window.innerWidth <= 900 || window.matchMedia?.('(pointer: coarse)')?.matches;
        const shadowSize = isMobileOrTouch ? 1024 : 2048;
        this.mainLight = new THREE.DirectionalLight(0xfffaed, 2.2);
        this.mainLight.castShadow = true;
        this.mainLight.shadow.mapSize.width = shadowSize;
        this.mainLight.shadow.mapSize.height = shadowSize;
        this.mainLight.shadow.camera.near = 0.5;
        this.mainLight.shadow.camera.far = 40;
        const d = 12;
        this.mainLight.shadow.camera.left = -d;
        this.mainLight.shadow.camera.right = d;
        this.mainLight.shadow.camera.top = d;
        this.mainLight.shadow.camera.bottom = -d;
        this.mainLight.shadow.bias = -0.00005;
        this.mainLight.shadow.normalBias = 0.02;
        this.updateMainLightPosition();
        this.scene.add(this.mainLight);

        // Ciepłe złote światło konturowe (rim light z tyłu)
        this.goldRimLight = new THREE.DirectionalLight(0xFACB7D, 1.4);
        this.goldRimLight.position.set(-10, 8, -10);
        this.scene.add(this.goldRimLight);

        // Wypełniające chłodne światło z boku
        this.fillLight = new THREE.DirectionalLight(0xd5e2f0, 0.8);
        this.fillLight.position.set(-8, 5, 8);
        this.scene.add(this.fillLight);
    }

    updateMainLightPosition() {
        if (!this.mainLight) return;
        const azRad = this.lightAzimuth * (Math.PI / 180);
        const elRad = this.lightElevation * (Math.PI / 180);

        const rGround = this.lightDistance * Math.cos(elRad);
        const y = this.lightDistance * Math.sin(elRad);
        const x = rGround * Math.sin(azRad);
        const z = rGround * Math.cos(azRad);

        this.mainLight.position.set(x, y, z);
    }

    setSceneBackgroundColor(hex) {
        const color = new THREE.Color(hex);
        this.scene.background = color;
        if (this.scene.fog) {
            this.scene.fog.color = color;
        }

        // Dostosowanie posadzki i siatki przy bardzo jasnych kolorach tła
        const lum = (color.r * 0.299 + color.g * 0.587 + color.b * 0.114);
        if (lum > 0.6) {
            if (this.floorMesh?.material) this.floorMesh.material.color.set(0xcccccc);
            if (this.grid?.material) this.grid.material.color.set(0x888888);
            if (this.gridFine?.material) this.gridFine.material.color.set(0x888888);
        } else {
            if (this.floorMesh?.material) this.floorMesh.material.color.set(0x171717);
            if (this.grid?.material) this.grid.material.color.set(0xFACB7D);
            if (this.gridFine?.material) this.gridFine.material.color.set(0xFACB7D);
        }
        this.requestRender();
    }

    setGridDensity(isDense) {
        if (this.grid && this.gridFine) {
            this.grid.visible = !isDense;
            this.gridFine.visible = !!isDense;
            this.requestRender();
        }
    }

    initEnvironment() {
        // Elegancka studyjna posadzka z konfigurowalnym połyskiem
        const floorGeom = new THREE.PlaneGeometry(80, 80);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x171717,
            roughness: 0.50,
            metalness: 0.20
        });
        this.floorMesh = new THREE.Mesh(floorGeom, floorMat);
        this.floorMesh.rotation.x = -Math.PI / 2;
        this.floorMesh.receiveShadow = true;
        this.scene.add(this.floorMesh);

        // Siatka podłogowa standardowa (Grid 1.0m, 40 podziałów)
        this.grid = new THREE.GridHelper(40, 40, 0xFACB7D, 0x2e2e2e);
        this.grid.position.y = 0.005;
        this.scene.add(this.grid);

        // Siatka podłogowa zagęszczona 4-krotnie (Grid 0.25m, 160 podziałów, aktywowana klawiszem Shift)
        this.gridFine = new THREE.GridHelper(40, 160, 0xFACB7D, 0x262626);
        this.gridFine.position.y = 0.005;
        this.gridFine.visible = false;
        this.scene.add(this.gridFine);
    }

    async loadModels() {
        const loaderStatus = document.getElementById('loader-status');
        const overlay = document.getElementById('loading-overlay');

        try {
            await this.registry.loadAllModels((progress, msg) => {
                if (loaderStatus) loaderStatus.textContent = t('loader_progress', { percent: Math.round(progress * 100) });
            });

            // Scena startuje pusta: zachęcamy napisem do wyboru gotowego układu
            this.updateEmptyState();
            this.ledManager.applyToAll();
            this.requestRender({ shadows: true, lights: true });
            this.showToast(t('toast_models_loaded'));
        } catch (err) {
            console.error('Błąd podczas inicjalizacji modeli:', err);
            this.showToast(t('toast_models_error'));
        } finally {
            if (overlay) {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.style.display = 'none', 400);
            }
            // Oznacz układ prosty jako domyślną sugestię
            this.wizard?.markPreset('straight');
            this.syncPropertiesUI();
        }
    }

    initEvents() {
        this.pointerDownPos = null;
        this.touchPointers = new Set();
        this.menuOpenedTime = 0;
        this.longPressTimer = null;
        this.setupTouchPlacement();
        window.addEventListener('pointerdown', (event) => {
            this.lastPointerType = event.pointerType;
        }, { capture: true });

        // Raycasting myszy i dotyku
        this.canvas.addEventListener('pointerdown', (e) => this.onCanvasPointerDownCapture(e), { capture: true });
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
        this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        this.canvas.addEventListener('pointerup', (e) => this.onPointerUp(e));
        this.canvas.addEventListener('pointercancel', (e) => this.onPointerCancel(e));
        this.canvas.addEventListener('lostpointercapture', (e) => this.onPointerCancel(e));
        this.canvas.addEventListener('contextmenu', (e) => this.onContextMenu(e));

        // Synchronizacja gęstości siatki podłogowej z trybem Shift przy stawianiu modułów
        this.barBuilder.onGhostChanged = (isGhostActive, isShiftDown) => {
            this.setGridDensity(isGhostActive && isShiftDown);
            this.updateTouchPlacement(isGhostActive);
            this.updateEmptyState();
            this.requestRender();
            this.tour?.onAction('ghost_changed', { active: isGhostActive });
        };

        // Klawisze skrótów
        window.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
                if (e.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])') ||
                    document.querySelector('.modal-overlay.visible') || this.touchDrag) return;
                if (this.layoutHistory.length) {
                    e.preventDefault();
                    this.undoLayoutEdit();
                }
            } else if (e.key === 'Shift') {
                this.barBuilder.setShiftModifier(true);
                this.requestRender();
            } else if (e.key === 'r' || e.key === 'R') {
                if (this.barBuilder.ghostModule) {
                    this.barBuilder.rotateGhost();
                } else if (e.shiftKey) {
                    if (this.editLayout(() => this.barBuilder.rotateSelectedGroup()) > 0) {
                        this.tour?.onAction('module_rotated', { mode: this.barBuilder.selectionMode });
                    }
                } else {
                    if (this.editLayout(() => this.barBuilder.rotateSelected())) {
                        this.tour?.onAction('module_rotated', { mode: this.barBuilder.selectionMode });
                    }
                }
                this.requestRender({ shadows: true, lights: true });
            } else if (e.key === 'Delete' || e.key === 'Backspace') {
                if (e.shiftKey) {
                    const count = this.editLayout(() => this.barBuilder.removeSelectedGroup());
                    this.hideRadialMenu();
                    if (count > 0) {
                        this.showToast(count > 1 ? t('toast_module_all_removed', { count }) : t('toast_module_removed'));
                    }
                } else {
                    this.editLayout(() => this.barBuilder.removeSelected());
                    this.hideRadialMenu();
                    this.showToast(t('toast_module_removed'));
                }
            } else if (e.key === 'Escape') {
                if (document.getElementById('modal-tech-drawing').classList.contains('visible')) {
                    this.closeTechDrawing();
                    return;
                }
                const catalogModal = document.getElementById('modal-catalog');
                if (catalogModal && catalogModal.classList.contains('visible')) {
                    catalogModal.classList.remove('visible');
                    return;
                }
                const summaryModal = document.getElementById('panel-summary');
                if (summaryModal && summaryModal.classList.contains('visible')) {
                    summaryModal.classList.remove('visible');
                    return;
                }
                const presetsDropdown = document.getElementById('presets-dropdown-menu');
                if (presetsDropdown && !presetsDropdown.hidden) {
                    presetsDropdown.hidden = true;
                    const pickerButton = document.getElementById('btn-presets-dropdown');
                    pickerButton.setAttribute('aria-expanded', 'false');
                    pickerButton.focus();
                    this.tour?.refreshSpot?.();
                    return;
                }
                const modalHelp = document.getElementById('modal-help');
                if (modalHelp && modalHelp.classList.contains('visible')) {
                    if (this.closeHelpModal) this.closeHelpModal();
                    return;
                }
                const modalSaveSend = document.getElementById('modal-save-send');
                if (modalSaveSend && modalSaveSend.classList.contains('visible')) {
                    if (this.closeSaveSendModal) this.closeSaveSendModal();
                    return;
                }
                if (document.body.dataset.mobileSheet) {
                    this.closeMobilePropSheet();
                    return;
                }
                this.barBuilder.cancelGhost();
                this.barBuilder.deselectModule();
                this.hideContextMenu();
                this.hideRadialMenu();
            } else if ((e.key === 'k' || e.key === 'K') && (e.altKey || e.ctrlKey)) {
                // Ukryty skrót administratorski do kalibracji offsetów (Alt+K / Ctrl+K)
                e.preventDefault();
                document.getElementById('btn-open-calib')?.click();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.key === 'Shift') {
                this.barBuilder.setShiftModifier(false);
            }
        });

        window.addEventListener('blur', () => {
            this.barBuilder.setShiftModifier(false);
        });

        // Globalny dostęp do otwarcia kalibracji z konsoli w razie potrzeby
        window.toggleCalibration = () => {
            document.getElementById('btn-open-calib')?.click();
        };

        // Bezpieczne zamykanie menu przy kliknięciu poza menu (nie zamyka przy otwieraniu!)
        window.addEventListener('pointerdown', (e) => {
            if (performance.now() - this.menuOpenedTime < 350) return;
            if (!e.target.closest('#context-menu')) {
                this.hideContextMenu();
            }
        });
    }

    onMouseMove(e) {
        if (document.getElementById('modal-help')?.classList.contains('visible') || 
            document.getElementById('modal-save-send')?.classList.contains('visible')) return;
        if (this.touchPlacementActive) return;

        const isShift = !!e.shiftKey;
        if (this.barBuilder.isShiftDown !== isShift) {
            this.barBuilder.setShiftModifier(isShift);
        }

        if (this.barBuilder.ghostModule) {
            this.previewAtPointer(e, isShift);
            this.requestRender();
        } else {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            if (!this.touchDrag && this.barBuilder.moveGizmo?.visible) {
                const hoverArrow = this.hitTestMoveGizmoArrow(e);
                if (hoverArrow !== this.barBuilder.activeMoveArrow) {
                    this.barBuilder.setActiveMoveArrow(hoverArrow);
                    this.requestRender();
                }
                this.canvas.style.cursor = hoverArrow ? 'grab' : '';
            }
        }
    }

    isCompactViewport() {
        return window.matchMedia('(max-width: 768px), (pointer: coarse) and (max-height: 520px)').matches;
    }

    getFloorPointFromEvent(event) {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        this.mouse.set(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            1 - ((event.clientY - rect.top) / rect.height) * 2
        );
        this.raycaster.setFromCamera(this.mouse, this.camera);
        return this.raycaster.ray.intersectPlane(this.floorPlane, new THREE.Vector3());
    }

    hitTestMoveGizmoArrow(event) {
        const gizmo = this.barBuilder.moveGizmo;
        if (!gizmo || !gizmo.visible || !this.barBuilder.moveGizmoArrows.length) return null;
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        this.mouse.set(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            1 - ((event.clientY - rect.top) / rect.height) * 2
        );
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const hits = this.raycaster.intersectObjects(this.barBuilder.moveGizmoArrows, true);
        if (!hits.length) return null;
        let obj = hits[0].object;
        while (obj && !obj.userData?.isMoveGizmoArrow) obj = obj.parent;
        return obj?.userData?.arrowGroup || null;
    }

    syncTouchPlacementSnapState() {
        const snapBadge = document.getElementById('touch-placement-snap');
        if (snapBadge) {
            snapBadge.hidden = !(this.touchPlacementActive && this.barBuilder.ghostSnapContext);
        }
        if (this.touchPlacementActive) {
            this.barBuilder.updateMoveGizmo(this.camera);
            this.requestRender();
        }
    }

    previewAtPointer(event, isShift = false) {
        const point = this.getFloorPointFromEvent(event);
        if (point) {
            this.barBuilder.updateGhost(point, isShift);
            this.requestRender();
        }
    }

    setupTouchPlacement() {
        const panel = document.getElementById('touch-placement');
        this.touchDrag = null;
        this.arrowHoldDelay = null;
        this.arrowHoldRepeat = null;
        this.stopArrowHold = () => {
            clearTimeout(this.arrowHoldDelay);
            clearInterval(this.arrowHoldRepeat);
            this.arrowHoldDelay = null;
            this.arrowHoldRepeat = null;
        };
        let delay, repeat;
        this.stopTouchNudge = () => {
            clearTimeout(delay);
            clearInterval(repeat);
            this.stopArrowHold();
        };
        panel.querySelectorAll('[data-move]').forEach(button => {
            const step = () => this.nudgeTouchPreview(button.dataset.move);
            button.addEventListener('pointerdown', (event) => {
                if (!event.isPrimary || event.button !== 0) return;
                event.preventDefault();
                button.setPointerCapture(event.pointerId);
                this.stopTouchNudge();
                step();
                delay = setTimeout(() => { repeat = setInterval(step, 95); }, 255);
            });
            ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => {
                button.addEventListener(event, this.stopTouchNudge);
            });
            button.addEventListener('click', (event) => { if (event.detail === 0) step(); });
        });
        window.addEventListener('blur', this.stopTouchNudge);
        panel.addEventListener('contextmenu', event => event.preventDefault());
        document.getElementById('touch-place-confirm').addEventListener('click', () => this.commitPlacement());
        document.getElementById('touch-place-rotate').addEventListener('click', () => {
            this.barBuilder.rotateGhost(Math.PI / 2, false);
            this.syncTouchPlacementSnapState();
            this.requestRender();
        });
        document.getElementById('touch-place-cancel').addEventListener('click', () => {
            this.barBuilder.cancelGhost();
            this.requestRender();
        });
    }

    updateTouchPlacement(hasPreview) {
        const shouldUseTouch = hasPreview && (this.lastPointerType === 'touch' || window.matchMedia('(pointer: coarse)').matches || this.isCompactViewport());
        if (shouldUseTouch) {
            if (!this.touchPlacementActive) {
                this.touchPlacementActive = true;
                this.touchDrag = null;
                this.barBuilder.highlightGhost = true;
                if (!this.barBuilder.pickedUpOriginal && !this.barBuilder.pickedUpGroupOriginal && this.controls?.target) {
                    const t = this.controls.target;
                    const spawnPt = new THREE.Vector3(Math.round(t.x / 0.25) * 0.25, 0, Math.round(t.z / 0.25) * 0.25);
                    this.barBuilder.updateGhost(spawnPt, false);
                }
                this.barBuilder.setGhostVisualSnap(!!this.barBuilder.ghostSnapContext);
                this.barBuilder.setMoveGizmoVisible(true);
            }
        } else if (this.touchPlacementActive) {
            this.touchPlacementActive = false;
            this.touchDrag = null;
            this.barBuilder.highlightGhost = false;
            this.stopTouchNudge();
        }
        this.barBuilder.setMoveGizmoVisible((!!hasPreview && !!this.touchPlacementActive) || (!hasPreview && !!this.barBuilder.selectedModule));
        document.getElementById('touch-placement').hidden = !this.touchPlacementActive;
        document.body.classList.toggle('touch-placement-active', !!this.touchPlacementActive);
        this.syncTouchPlacementSnapState();
        this.wizard?.refreshCoach?.();
    }

    startArrowInteraction(e, hitArrow) {
        const isGhost = !!this.barBuilder.ghostModule;
        const isSelected = !isGhost && !!this.barBuilder.selectedModule;
        if (!isGhost && !isSelected) return;
        const hitFloor = this.getFloorPointFromEvent(e);
        if (!hitFloor) return;
        if (e.pointerType === 'touch') this.touchPointers.add(e.pointerId);
        try { this.canvas.setPointerCapture?.(e.pointerId); } catch (_) {}
        if (e.pointerType !== 'touch') this.canvas.style.cursor = 'grabbing';

        const startGhostPos = isGhost ? this.barBuilder.ghostModule.position.clone() : null;
        let startPositions = null;
        if (isSelected) {
            startPositions = new Map();
            this.barBuilder.getSelectedMoveTargets().forEach(m => {
                if (m?.mesh) startPositions.set(m, m.mesh.position.clone());
            });
        }

        const stepSize = e.shiftKey ? 0.0625 : 0.25;
        this.touchDrag = {
            pointerId: e.pointerId,
            kind: isGhost ? 'ghost' : 'selected',
            mode: 'axis',
            axis: hitArrow.userData.axis.clone(),
            arrow: hitArrow,
            startX: e.clientX,
            startY: e.clientY,
            startFloor: hitFloor.clone(),
            startGhostPos,
            startPositions,
            layoutBefore: isSelected ? this.captureLayoutEdit() : null,
            moved: false,
            holdStepped: false,
            maxScreenDist: 0,
            startedAt: performance.now()
        };
        this.barBuilder.setActiveMoveArrow(hitArrow);
        this.requestRender();
        this.stopArrowHold();
        this.arrowHoldDelay = setTimeout(() => {
            if (!this.touchDrag || this.touchDrag.pointerId !== e.pointerId || this.touchDrag.moved) return;
            this.touchDrag.holdStepped = true;
            this.nudgeActiveByAxis(this.touchDrag.axis, stepSize);
            this.arrowHoldRepeat = setInterval(() => {
                if (!this.touchDrag || this.touchDrag.pointerId !== e.pointerId || this.touchDrag.moved) {
                    this.stopArrowHold();
                    return;
                }
                this.nudgeActiveByAxis(this.touchDrag.axis, stepSize);
            }, 140);
        }, 320);
    }

    onCanvasPointerDownCapture(e) {
        if (e.pointerType === 'touch') this.lastTouchTime = performance.now();
        else if (e.pointerType === 'mouse' && performance.now() - (this.lastTouchTime || 0) < 600) return;
        if (document.getElementById('modal-help')?.classList.contains('visible') ||
            document.getElementById('modal-save-send')?.classList.contains('visible')) return;
        if (e.pointerType === 'touch' && this.barBuilder.ghostModule) this.updateTouchPlacement(true);
        if (!e.isPrimary || (!this.barBuilder.selectedModule && !(this.touchPlacementActive && this.barBuilder.ghostModule))) return;
        if (!this.barBuilder.moveGizmo?.visible) return;
        if (e.button !== 0 && e.pointerType !== 'touch') return;
        if (e.pointerType === 'touch' && this.touchPointers.size > 0) return;

        const hitArrow = this.hitTestMoveGizmoArrow(e);
        if (!hitArrow) return;

        e.stopImmediatePropagation();
        e.preventDefault();
        this.startArrowInteraction(e, hitArrow);
    }

    nudgeTouchPreview(direction) {
        if (!this.touchPlacementActive || !this.barBuilder.ghostModule) return;
        // Kierunki przycisków odnoszą się do najbliższej osi świata względem kamery.
        const rawRight = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0).setY(0);
        if (rawRight.lengthSq() < 1e-6) rawRight.set(1, 0, 0);
        else rawRight.normalize();
        const right = Math.abs(rawRight.x) >= Math.abs(rawRight.z)
            ? new THREE.Vector3(Math.sign(rawRight.x) || 1, 0, 0)
            : new THREE.Vector3(0, 0, Math.sign(rawRight.z) || 1);
        const up = new THREE.Vector3(right.z, 0, -right.x);
        const axis = direction === 'up' || direction === 'down' ? up : right;
        const sign = direction === 'down' || direction === 'left' ? -1 : 1;
        this.nudgeGhostByAxis(axis.clone().multiplyScalar(sign), 0.25);
    }

    nudgeGhostByAxis(worldAxis, step = 0.25) {
        const preview = this.barBuilder.ghostModule;
        if (!preview) return;
        const fromPos = preview.position.clone();
        const point = fromPos.clone().addScaledVector(worldAxis, step);
        this.barBuilder.updateGhost(point, false, { nudgeFrom: fromPos });
        this.syncTouchPlacementSnapState();
        this.requestRender();
    }

    nudgeActiveByAxis(worldAxis, step = 0.25) {
        if (this.barBuilder.ghostModule) {
            this.nudgeGhostByAxis(worldAxis, step);
            return;
        }
        const sel = this.barBuilder.selectedModule;
        if (!sel || !sel.mesh) return;
        const startPositions = new Map();
        this.barBuilder.getSelectedMoveTargets().forEach(m => {
            if (m?.mesh) startPositions.set(m, m.mesh.position.clone());
        });
        const fromPos = sel.mesh.position.clone();
        const rawDelta = worldAxis.clone().multiplyScalar(step);
        this.barBuilder.moveSelectedTo(startPositions, rawDelta, {
            snap: step,
            allowSocketSnap: this.barBuilder.selectionMode === 'single',
            nudgeFrom: fromPos
        });
        this.requestRender({ shadows: true, lights: true });
    }

    commitPlacement() {
        if (!this.editLayout(() => this.barBuilder.placeGhost())) return;
        const sync = this.barBuilder.lastSync;
        this.showToast(sync && sync.joined ? t('toast_layout_joined', { count: sync.joined }) : t('toast_module_placed'));
    }

    onPointerMove(e) {
        if (e.pointerType === 'touch') this.lastTouchTime = performance.now();
        else if (e.pointerType === 'mouse' && performance.now() - (this.lastTouchTime || 0) < 600) return;
        // Po wykryciu gestu wielodotykowego pozostały palec też nie steruje podglądem modułu.
        if (e.pointerType === 'touch' && this.pointerDownPos?.id !== e.pointerId && this.touchDrag?.pointerId !== e.pointerId) return;
        if (this.touchDrag && this.touchDrag.mode === 'axis' && this.touchDrag.pointerId === e.pointerId) {
            const screenDist = Math.hypot(e.clientX - this.touchDrag.startX, e.clientY - this.touchDrag.startY);
            this.touchDrag.maxScreenDist = Math.max(this.touchDrag.maxScreenDist, screenDist);
            const dragThreshold = e.pointerType === 'touch' ? 14 : 6;
            if (!this.touchDrag.moved && screenDist < dragThreshold) return;
            this.stopArrowHold();
            this.touchDrag.moved = true;

            const curFloor = this.getFloorPointFromEvent(e);
            if (!curFloor) return;
            const delta = curFloor.clone().sub(this.touchDrag.startFloor);
            const along = delta.dot(this.touchDrag.axis);

            if (this.touchDrag.kind === 'ghost' && this.barBuilder.ghostModule) {
                const target = this.touchDrag.startGhostPos.clone().addScaledVector(this.touchDrag.axis, along);
                this.barBuilder.updateGhost(target, !!e.shiftKey);
                this.syncTouchPlacementSnapState();
                this.requestRender();
            } else if (this.touchDrag.kind === 'selected' && this.barBuilder.selectedModule) {
                const rawDelta = this.touchDrag.axis.clone().multiplyScalar(along);
                const snap = e.shiftKey ? 0.0625 : 0.25;
                this.barBuilder.moveSelectedTo(this.touchDrag.startPositions, rawDelta, {
                    snap,
                    allowSocketSnap: this.barBuilder.selectionMode === 'single' && !e.shiftKey
                });
                this.requestRender({ shadows: true, lights: true });
            }
            return;
        }
        if (this.touchPlacementActive) return;

        // Jeśli palec przemieścił się o więcej niż 12px, anuluj długie dotknięcie (użytkownik obraca kamerę)
        if (this.longPressTimer) {
            const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
            if (dist > 12) {
                clearTimeout(this.longPressTimer);
                this.longPressTimer = null;
            }
        }
        this.onMouseMove(e);
    }

    onPointerCancel(e, finishMove = true) {
        this.touchPointers.delete(e.pointerId);
        if (this.touchDrag?.pointerId === e.pointerId) {
            const drag = this.touchDrag;
            this.stopArrowHold();
            this.touchDrag = null;
            if (finishMove && drag.layoutBefore) {
                this.barBuilder.finishSelectedMove();
                this.rememberLayoutEdit(drag.layoutBefore);
            }
            this.barBuilder.setActiveMoveArrow(null);
            this.canvas.style.cursor = '';
            this.requestRender();
        }
        if (this.pointerDownPos?.id === e.pointerId) {
            this.clearPointerPress();
        }
    }

    clearPointerPress() {
        clearTimeout(this.longPressTimer);
        this.longPressTimer = null;
        this.pointerDownPos = null;
    }

    onPointerDown(e) {
        if (e.pointerType === 'touch') this.lastTouchTime = performance.now();
        else if (e.pointerType === 'mouse' && performance.now() - (this.lastTouchTime || 0) < 600) return;
        if (e.button !== 0 && e.pointerType !== 'touch') return;
        if (e.pointerType === 'touch') {
            this.touchPointers.add(e.pointerId);
            if (this.touchPointers.size > 1) {
                this.stopArrowHold();
                const drag = this.touchDrag;
                const accidentalMove = drag && (!drag.moved || (performance.now() - drag.startedAt < 180 && drag.maxScreenDist < 24));
                if (accidentalMove) {
                    if (drag.kind === 'ghost' && drag.startGhostPos) {
                        this.barBuilder.updateGhost(drag.startGhostPos, false);
                        this.syncTouchPlacementSnapState();
                    } else if (drag.layoutBefore) {
                        const selected = this.barBuilder.selectedModule;
                        const mode = this.barBuilder.selectionMode;
                        this.barBuilder.batchSceneChanges(() => {
                            this.barBuilder.restoreLayout(drag.layoutBefore.layout);
                            if (selected) this.barBuilder.selectModule(selected, mode);
                        });
                    }
                } else if (drag?.layoutBefore) {
                    this.barBuilder.finishSelectedMove();
                    this.rememberLayoutEdit(drag.layoutBefore);
                }
                this.touchDrag = null;
                this.barBuilder.setActiveMoveArrow(null);
                this.clearPointerPress();
                return;
            }
        }

        if (document.getElementById('modal-help')?.classList.contains('visible') || 
            document.getElementById('modal-save-send')?.classList.contains('visible')) return;
        this.clearPointerPress();
        this.pointerDownPos = { x: e.clientX, y: e.clientY, id: e.pointerId, pointerType: e.pointerType };
        if (e.pointerType === 'touch' && this.barBuilder.ghostModule) this.updateTouchPlacement(true);
        // W trybie mobilnym obiekt przesuwamy wyłącznie strzałkami; klikanie/przeciąganie po scenie obraca kamerę.
        if (this.touchPlacementActive) return;

        // Obsługa długiego dotknięcia (Long Press) na urządzeniach dotykowych -> symulacja PPM (wstawienie modułu pod palec)
        if (e.pointerType === 'touch') {
            if (!e.target.closest('.top-header') && !e.target.closest('.top-actions') && 
                !e.target.closest('.bottom-controls') && !e.target.closest('.side-panel') && 
                !e.target.closest('#context-menu') && !e.target.closest('#radial-action-menu') &&
                !e.target.closest('.modal-overlay')) {
                
                this.longPressTimer = setTimeout(() => {
                    this.onContextMenu(e);
                    this.clearPointerPress();
                    if (navigator.vibrate) navigator.vibrate(35);
                }, 520);
            }
        }
    }

    onPointerUp(e) {
        if (e.pointerType === 'touch') this.lastTouchTime = performance.now();
        else if (e.pointerType === 'mouse' && performance.now() - (this.lastTouchTime || 0) < 600) return;
        const press = this.pointerDownPos;
        const activeDrag = (this.touchDrag?.pointerId === e.pointerId) ? this.touchDrag : null;
        this.onPointerCancel(e, false);

        if (activeDrag && activeDrag.mode === 'axis') {
            if (activeDrag.kind === 'ghost') {
                if (!activeDrag.holdStepped && this.barBuilder.ghostModule &&
                    this.barBuilder.ghostModule.position.distanceTo(activeDrag.startGhostPos) < 0.01) {
                    this.nudgeGhostByAxis(activeDrag.axis, e.shiftKey ? 0.0625 : 0.25);
                    this.barBuilder.setActiveMoveArrow(activeDrag.arrow);
                    this.requestRender();
                    setTimeout(() => { if (!this.touchDrag) { this.barBuilder.setActiveMoveArrow(null); this.requestRender(); } }, 120);
                }
            } else if (activeDrag.kind === 'selected' && this.barBuilder.selectedModule) {
                if (!activeDrag.holdStepped && !activeDrag.moved) {
                    this.nudgeActiveByAxis(activeDrag.axis, e.shiftKey ? 0.0625 : 0.25);
                    this.barBuilder.setActiveMoveArrow(activeDrag.arrow);
                    setTimeout(() => { if (!this.touchDrag) { this.barBuilder.setActiveMoveArrow(null); this.requestRender(); } }, 120);
                }
                this.barBuilder.finishSelectedMove();
                this.rememberLayoutEdit(activeDrag.layoutBefore);
                this.requestRender({ shadows: true, lights: true });
                this.tour?.onAction('arrow_move', { mode: this.barBuilder.selectionMode });
            }
            return;
        }
        if (this.touchPlacementActive) return;

        if (press?.id !== e.pointerId) return;

        // Tylko LPM (przycisk 0) lub dotyk
        if (e.button !== 0 && e.pointerType !== 'touch') return;

        // Jeśli modal pomocy, katalogu, wyceny lub formularza jest otwarty, ignoruj interakcje ze sceną
        if (document.getElementById('modal-help')?.classList.contains('visible') ||
            document.getElementById('modal-save-send')?.classList.contains('visible') ||
            document.getElementById('modal-catalog')?.classList.contains('visible') ||
            document.getElementById('panel-summary')?.classList.contains('visible') ||
            document.getElementById('presets-dropdown-menu')?.hidden === false) return;

        // Jeśli kliknięto w elementy UI, ignoruj
        if (e.target.closest('.top-header') || e.target.closest('.top-actions') ||
            e.target.closest('.bottom-controls') || e.target.closest('.side-panel') ||
            e.target.closest('.prop-inspector') || e.target.closest('.prop-expand-pill') ||
            e.target.closest('.mobile-prop-backdrop') || e.target.closest('.presets-dropdown-menu') ||
            e.target.closest('#context-menu') || e.target.closest('#radial-action-menu') ||
            e.target.closest('.modal-overlay') || e.target.closest('.tour')) {
            return;
        }

        // Sprawdź czy to było kliknięcie czy przeciąganie kamery
        // Na ekranach dotykowych palec ma naturalny mikro-ruch przy tapnięciu, dlatego próg wynosi 22px
        const threshold = press.pointerType === 'touch' ? 22 : 8;
        const dist = Math.hypot(e.clientX - press.x, e.clientY - press.y);
        if (dist > threshold) {
            return; // Użytkownik obracał kamerę (drag), nie wykonujemy akcji kliknięcia
        }

        this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, this.camera);

        // 1. Jeśli jesteśmy w trybie stawiania ghosta -> postaw moduł w miejscu kliknięcia!
        if (this.barBuilder.ghostModule) {
            if (this.touchPlacementActive) return;
            this.previewAtPointer(e, e.shiftKey);
            this.commitPlacement();
            return;
        }

        // 2. Sprawdź kliknięcie w kropki połączeń (Socket Handles)
        const socketIntersects = this.raycaster.intersectObjects(this.barBuilder.socketHandles, true);
        if (socketIntersects.length > 0) {
            let hitGroup = socketIntersects[0].object;
            while (hitGroup.parent && !hitGroup.userData?.isSocketHandle) {
                hitGroup = hitGroup.parent;
            }

            if (hitGroup.userData?.isSocketHandle) {
                const data = hitGroup.userData;
                this.openSocketAttachMenu(e.clientX, e.clientY, data.parentModule, data.socketDef);
                return;
            }
        }

        // 3. Sprawdź kliknięcie w moduły baru
        const allMeshes = this.barBuilder.modules.map(m => m.mesh);
        const moduleIntersects = this.raycaster.intersectObjects(allMeshes, true);

        if (moduleIntersects.length > 0) {
            let hit = moduleIntersects[0].object;
            while (hit.parent && !hit.userData?.isBarModule) {
                hit = hit.parent;
            }

            const foundModule = this.barBuilder.modules.find(m => m.mesh === hit);
            if (foundModule) {
                const members = this.barBuilder.getGroupMembers(foundModule);
                const subMembers = this.barBuilder.getSubgroupMembers(foundModule);
                const currentSel = this.barBuilder.selectedModule;
                const sameGroup = !!(currentSel && members.includes(currentSel));
                const sameSubgroup = !!(sameGroup && this.barBuilder.selectionMode === 'subgroup' &&
                    this.barBuilder.selectionSubgroup === this.barBuilder.getSubgroupTypeFor(foundModule));
                let nextMode = 'single';
                if (members.length > 1) {
                    if (!sameGroup) {
                        nextMode = 'group'; // 1. kliknięcie: cały moduł
                    } else if (this.barBuilder.selectionMode === 'group') {
                        nextMode = (subMembers.length > 1 && subMembers.length < members.length) ? 'subgroup' : 'single'; // 2. kliknięcie: podgrupa (bary / zaplecze)
                    } else if (this.barBuilder.selectionMode === 'subgroup') {
                        if (!sameSubgroup && subMembers.length > 1 && subMembers.length < members.length) {
                            nextMode = 'subgroup'; // Zmiana podgrupy na drugą w tym samym module
                        } else {
                            nextMode = 'single'; // 3. kliknięcie: pojedynczy obiekt
                        }
                    } else {
                        nextMode = 'single';
                    }
                }
                this.barBuilder.selectModule(foundModule, nextMode);
                return;
            }
        }

        // 4. Kliknięcie w puste tło odznacza moduł
        this.barBuilder.deselectModule();
        this.hideContextMenu();
        this.hideRadialMenu();
    }

    onContextMenu(e) {
        e.preventDefault();
        // Na dotyku menu otwiera wyłącznie licznik długiego naciśnięcia.
        if (this.touchPointers.size > 1 || (e.type === 'contextmenu' && e.pointerType === 'touch')) return;

        // Jeśli modal pomocy lub formularza jest otwarty, ignoruj
        if (document.getElementById('modal-help')?.classList.contains('visible') || 
            document.getElementById('modal-save-send')?.classList.contains('visible')) return;

        // Jeśli jesteśmy w trybie ghosta, PPM anuluje ghosta
        if (this.barBuilder.ghostModule) {
            this.barBuilder.cancelGhost();
            this.showToast(t('toast_module_cancelled'));
            return;
        }

        this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, this.camera);

        // 1. Sprawdź kliknięcie PPM w kropkę połączenia (Socket Handle)
        const socketIntersects = this.raycaster.intersectObjects(this.barBuilder.socketHandles, true);
        if (socketIntersects.length > 0) {
            let hitGroup = socketIntersects[0].object;
            while (hitGroup.parent && !hitGroup.userData?.isSocketHandle) {
                hitGroup = hitGroup.parent;
            }
            if (hitGroup.userData?.isSocketHandle) {
                const data = hitGroup.userData;
                this.openSocketAttachMenu(e.clientX, e.clientY, data.parentModule, data.socketDef);
                return;
            }
        }

        // 2. Sprawdź kliknięcie PPM w istniejący moduł
        const allMeshes = this.barBuilder.modules.map(m => m.mesh);
        const moduleIntersects = this.raycaster.intersectObjects(allMeshes, true);
        if (moduleIntersects.length > 0) {
            let hit = moduleIntersects[0].object;
            while (hit.parent && !hit.userData?.isBarModule) {
                hit = hit.parent;
            }
            const mod = this.barBuilder.modules.find(m => m.mesh === hit);
            if (mod) {
                this.barBuilder.selectModule(mod);
                this.activeSocketClickContext = null;
                this.showContextMenu(e.clientX, e.clientY, `Moduł: ${this.getModuleLabel(mod.modelKey)}`, [
                    { action: 'rotate', label: 'Obróć o 90° (R)', icon: '↻' },
                    { action: 'delete', label: 'Usuń moduł (Del)', icon: '✕' }
                ]);
                return;
            }
        }

        // 3. Kliknięcie PPM w siatkę / podłogę -> zapamiętaj pozycję 3D i otwórz menu wyboru modułu
        const intersectPoint = new THREE.Vector3();
        if (this.raycaster.ray.intersectPlane(this.floorPlane, intersectPoint)) {
            const snap = 0.25;
            this.lastContextMenuFloorPos = new THREE.Vector3(
                Math.round(intersectPoint.x / snap) * snap,
                0,
                Math.round(intersectPoint.z / snap) * snap
            );
        } else {
            this.lastContextMenuFloorPos = new THREE.Vector3(0, 0, 0);
        }

        this.activeSocketClickContext = null;
        this.showContextMenu(e.clientX, e.clientY, 'Wstaw moduł na scenę', [
            { key: 'BAR_STRAIGHT',     label: 'Moduł prosty baru (1.5m)',        icon: '▮' },
            { key: 'BAR_CORNER',       label: 'Narożnik 90°',                    icon: '⌐' },
            { key: 'BACK_SHELF',       label: 'Regał zaplecza (1.5m)',           icon: '☲' },
            { key: 'BACK_FRIDGE',      label: 'Lodówka przeszklona 100 cm',   icon: '🗄' },
            { key: 'BACK_FRIDGE_SLIM', label: 'Lodówka przeszklona 50 cm',   icon: '🗄' }
        ]);
    }

    openSocketAttachMenu(clientX, clientY, parentModule, socketDef) {
        this.activeSocketClickContext = { parentModule, socketDef };

        const isShelfParent = parentModule?.modelKey === 'BACK_SHELF';

        // Filtruj opcje do dozwolonych dla tego gniazda (narożnik jest zunifikowany)
        const allOptions = [
            { key: 'BAR_STRAIGHT',     label: 'Dostaw prosty bar (1.5m)', icon: '▮' },
            { key: 'BAR_CORNER',       label: 'Dostaw narożnik 90°',      icon: '⌐' },
            { key: 'BACK_SHELF',       label: isShelfParent ? 'Dostaw regał na wprost (1.5m)' : 'Dostaw regał zaplecza', icon: '☲' },
            { key: 'BACK_SHELF_90',    label: 'Dostaw regał pod kątem 90°', icon: '⌐' },
            { key: 'BACK_FRIDGE',      label: 'Dostaw lodówkę 100 cm', icon: '🗄' },
            { key: 'BACK_FRIDGE_SLIM', label: 'Dostaw lodówkę 50 cm', icon: '🗄' }
        ];

        const filtered = allOptions.filter(opt => {
            if (opt.key === 'BACK_SHELF_90') {
                return isShelfParent;
            }
            if (opt.key === 'BAR_CORNER') {
                return socketDef.compatible.includes('BAR_CORNER') ||
                       socketDef.compatible.includes('BAR_CORNER_RIGHT') ||
                       socketDef.compatible.includes('BAR_CORNER_LEFT');
            }
            return socketDef.compatible.includes(opt.key);
        });

        this.showContextMenu(clientX, clientY, `Dołącz do: ${socketDef.label}`, filtered);
    }

    showContextMenu(x, y, title, items) {
        this.menuOpenedTime = performance.now();
        const menu = document.getElementById('context-menu');
        const titleElem = document.getElementById('context-menu-title');

        titleElem.textContent = title;
        menu.innerHTML = '';
        menu.appendChild(titleElem);

        items.forEach(item => {
            const row = document.createElement('div');
            row.className = 'popup-item';
            row.dataset.choice = item.key || item.action;
            row.innerHTML = `<span class="popup-item-icon">${item.icon}</span><span>${item.label}</span>`;
            
            row.addEventListener('pointerdown', (ev) => ev.stopPropagation());
            row.addEventListener('click', (ev) => {
                ev.stopPropagation();
                this.handleContextChoice(item);
                this.hideContextMenu();
            });
            menu.appendChild(row);
        });

        // Pozycja w oknie - zabezpieczenie przed wyjściem poza ekran na smartfonach i tabletach
        const menuW = Math.min(240, window.innerWidth - 20);
        const menuH = 220;
        const posX = Math.max(10, Math.min(window.innerWidth - menuW - 10, x));
        const posY = Math.max(10, Math.min(window.innerHeight - menuH - 10, y));

        menu.style.left = `${posX}px`;
        menu.style.top = `${posY}px`;
        menu.style.display = 'flex';
    }

    hideContextMenu() {
        const menu = document.getElementById('context-menu');
        if (menu) menu.style.display = 'none';
        this.activeSocketClickContext = null;
    }

    handleContextChoice(item) {
        if (!item) return;

        if (item.action === 'rotate') {
            if (this.editLayout(() => this.barBuilder.rotateSelected())) {
                this.tour?.onAction('module_rotated', { mode: this.barBuilder.selectionMode });
            }
            return;
        }
        if (item.action === 'delete') {
            this.editLayout(() => this.barBuilder.removeSelected());
            return;
        }

        const modelKey = item.key || item;

        if (this.activeSocketClickContext) {
            // Dołączenie do konkretnej kropki (gniazda)
            const { parentModule, socketDef } = this.activeSocketClickContext;
            const newMod = this.editLayout(() => this.barBuilder.attachModuleToSocket(parentModule, socketDef, modelKey));
            this.showToast(t('toast_module_snapped'));
            if (newMod) this.tour?.onAction('single_module_placed', { via: 'socket' });
        } else {
            // Uruchomienie trybu przyklejonego do kursora z automatycznym magnetycznym przyciąganiem do gniazd
            this.barBuilder.startGhost(modelKey);
            if (this.lastContextMenuFloorPos) {
                this.barBuilder.updateGhost(this.lastContextMenuFloorPos);
            }
            if (!this.touchPlacementActive) this.showToast(t('toast_ghost_attached'));
        }
    }

    getModuleLabel(key) {
        switch (key) {
            case 'BAR_STRAIGHT':     return t('context_straight');
            case 'BAR_CORNER':
            case 'BAR_CORNER_RIGHT':
            case 'BAR_CORNER_LEFT':  return t('context_corner');
            case 'BACK_SHELF':       return t('context_shelf');
            case 'BACK_FRIDGE':      return t('context_fridge');
            case 'BACK_FRIDGE_SLIM': return t('context_fridge_slim');
            default: return key;
        }
    }

    /** Odcisk stanu projektu (moduły + grafika + LED) do wykrywania niezapisanych zmian. */
    captureLayoutEdit() {
        const branding = this.brandingManager;
        const led = this.ledManager;
        const styleMaps = [
            branding.moduleGraphics, branding.cornerGraphics, branding.moduleColors,
            branding.layoutLooks, branding.subgroupLooks,
            led.moduleLeds, led.layoutLeds, led.subgroupLeds
        ];
        return {
            layout: this.barBuilder.captureLayout(),
            styles: styleMaps.map(map => ({ map, entries: new Map(map) }))
        };
    }

    editLayout(edit) {
        const before = this.captureLayoutEdit();
        const result = edit();
        this.rememberLayoutEdit(before);
        return result;
    }

    rememberLayoutEdit(before) {
        if (!before || JSON.stringify(before.layout) === JSON.stringify(this.barBuilder.captureLayout())) return;
        const styles = before.styles.flatMap(({ map, entries }) =>
            [...new Set([...entries.keys(), ...map.keys()])].flatMap(key => {
                const previous = entries.get(key);
                const next = map.get(key);
                return previous === next ? [] : [{ map, key, previous, next }];
            })
        );
        this.layoutHistory.push({ layout: before.layout, styles });
        if (this.layoutHistory.length > LAYOUT_HISTORY_LIMIT) this.layoutHistory.shift();
        this.undoLayoutButton.disabled = false;
    }

    undoLayoutEdit() {
        if (this.touchDrag) return;
        const step = this.layoutHistory.pop();
        if (!step) return;
        this.hideContextMenu();
        this.hideRadialMenu();
        this.barBuilder.batchSceneChanges(() => {
            this.barBuilder.cancelGhost();
            this.barBuilder.restoreLayout(step.layout);
            // Przywróć ustawienia zmienione przez ruch, zachowując późniejszą ręczną edycję.
            for (const { map, key, previous, next } of step.styles) {
                if (map.get(key) !== next) continue;
                if (previous === undefined) map.delete(key);
                else map.set(key, previous);
            }
            this.ledManager.applyToAll();
            // Ostatni zapis wyglądu mógł zostać usunięty podczas cofania połączenia.
            if (!this.brandingManager.hasFrontOverrides()) this.brandingManager.updateFrontPanoramas();
        });
        this.undoLayoutButton.disabled = this.layoutHistory.length === 0;
        this.showToast(t('toast_layout_undone'));
    }

    projectSignature() {
        try {
            const p = this.barBuilder.exportProject(null, this.brandingManager.getSettings(), this.ledManager.getSettings());
            delete p.savedAt;
            return JSON.stringify(p);
        } catch (e) { return ''; }
    }

    markProjectSaved() { this.savedSignature = this.projectSignature(); }

    hasUnsavedProject() {
        if (!this.barBuilder.modules.length) return false;
        return this.projectSignature() !== this.savedSignature;
    }

    /** Ostrzeżenie przed zamknięciem karty / odświeżeniem, gdy projekt nie jest zapisany do pliku. */
    initLeaveGuard() {
        this.savedSignature = this.projectSignature();
        const guard = (e) => {
            if (!this.hasUnsavedProject()) return;
            e.preventDefault();
            e.returnValue = t('leave_warning');
            return e.returnValue;
        };
        window.addEventListener('beforeunload', guard);
        try { if (window.parent && window.parent !== window) window.parent.addEventListener('beforeunload', guard); } catch (e) { /* inna domena */ }
    }

    /** Przycisk pełnego ekranu (Fullscreen API; w iframe wymaga allow="fullscreen"). */
    initFullscreen() {
        const btn = document.getElementById('btn-fullscreen');
        if (!btn) return;
        const root = document.documentElement;
        const req = root.requestFullscreen || root.webkitRequestFullscreen;
        if (!req || document.fullscreenEnabled === false) { btn.style.display = 'none'; return; }
        const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
        const sync = () => {
            const on = isFs();
            btn.classList.toggle('active', on);
            btn.querySelector('.fs-on').style.display = on ? 'none' : '';
            btn.querySelector('.fs-off').style.display = on ? '' : 'none';
        };
        btn.addEventListener('click', () => {
            try {
                const p = isFs() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : req.call(root);
                if (p && p.catch) p.catch(e => console.warn('Pełny ekran niedostępny:', e));
            } catch (e) { console.warn('Pełny ekran niedostępny:', e); }
        });
        document.addEventListener('fullscreenchange', sync);
        document.addEventListener('webkitfullscreenchange', sync);
        sync();
    }

    initUI() {
        // Dostosowanie dymka podpowiedzi dla ekranów dotykowych (telefony/tablety)
        if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
            const hint = document.querySelector('.canvas-hint');
            if (hint) {
                hint.innerHTML = t('canvas_hint_touch');
            }
        }

        // Kalibrator offsetów (Admin Tool)
        const calibContainer = document.getElementById('calibration-container');
        this.calibrationTool = new CalibrationTool(this.registry, this.barBuilder, calibContainer);
        calibContainer?.addEventListener('input', () => this.requestRender({ shadows: true }));
        calibContainer?.addEventListener('click', () => this.requestRender({ shadows: true }));

        // Dodawanie modułów z katalogu
        document.getElementById('btn-add-straight')?.addEventListener('click', () => {
            this.barBuilder.startGhost('BAR_STRAIGHT');
            if (!this.touchPlacementActive) this.showToast(t('toast_pick_straight'));
        });
        document.getElementById('btn-add-corner')?.addEventListener('click', () => {
            this.barBuilder.startGhost('BAR_CORNER');
            if (!this.touchPlacementActive) this.showToast(t('toast_pick_corner'));
        });
        document.getElementById('btn-add-shelf')?.addEventListener('click', () => {
            this.barBuilder.startGhost('BACK_SHELF');
            if (!this.touchPlacementActive) this.showToast(t('toast_pick_shelf'));
        });
        document.getElementById('btn-add-fridge')?.addEventListener('click', () => {
            this.barBuilder.startGhost('BACK_FRIDGE');
            if (!this.touchPlacementActive) this.showToast(t('toast_pick_fridge'));
        });
        document.getElementById('btn-add-fridge-slim')?.addEventListener('click', () => {
            this.barBuilder.startGhost('BACK_FRIDGE_SLIM');
            if (!this.touchPlacementActive) this.showToast(t('toast_pick_fridge_slim'));
        });

        // Przyciski widoków
        document.getElementById('btn-view-orbit')?.addEventListener('click', (e) => {
            this.setActiveViewBtn(e.currentTarget);
            this.setCameraView('perspective', new THREE.Vector3(0, 6.5, 9.5), new THREE.Vector3(0, 0.6, 0));
        });

        document.getElementById('btn-view-top')?.addEventListener('click', (e) => {
            this.setActiveViewBtn(e.currentTarget);
            this.setCameraView('perspective', new THREE.Vector3(0, 15, 0.001), new THREE.Vector3(0, 0, 0));
        });

        document.getElementById('btn-view-ortho')?.addEventListener('click', (e) => {
            this.setActiveViewBtn(e.currentTarget);
            // Kąt aksonometryczny pod kątem 45°
            this.setCameraView('orthographic', new THREE.Vector3(10, 8.5, 10), new THREE.Vector3(0, 0.5, 0));
        });

        // Obsługa przycisków menu półradialnego nad obiektem 3D
        const radialMenuElem = document.getElementById('radial-action-menu');
        radialMenuElem?.addEventListener('pointerdown', (e) => e.stopPropagation());
        radialMenuElem?.addEventListener('click', (e) => e.stopPropagation());

        document.getElementById('radial-btn-rotate')?.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.editLayout(() => this.barBuilder.rotateSelected())) {
                this.tour?.onAction('module_rotated', { mode: this.barBuilder.selectionMode });
            }
            this.showToast(t('toast_rotated'));
        });

        document.getElementById('radial-btn-rotate-all')?.addEventListener('click', (e) => {
            e.stopPropagation();
            const count = this.editLayout(() => this.barBuilder.rotateSelectedGroup());
            if (count > 0) {
                this.tour?.onAction('module_rotated', { mode: this.barBuilder.selectionMode });
                this.showToast(t('toast_rotated_all', { count }));
            }
        });

        document.getElementById('radial-btn-mobile-graphic')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openMobilePropSheet('graphics');
        });

        document.getElementById('radial-btn-mobile-led')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openMobilePropSheet('led');
        });

        document.getElementById('mobile-prop-backdrop')?.addEventListener('click', () => {
            this.closeMobilePropSheet();
        });

        document.getElementById('radial-btn-delete')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.editLayout(() => this.barBuilder.removeSelected());
            this.hideRadialMenu();
            this.showToast(t('toast_module_removed'));
        });

        document.getElementById('radial-btn-delete-all')?.addEventListener('click', (e) => {
            e.stopPropagation();
            const count = this.editLayout(() => this.barBuilder.removeSelectedGroup());
            this.hideRadialMenu();
            if (count > 0) {
                this.showToast(count > 1 ? t('toast_module_all_removed', { count }) : t('toast_module_removed'));
            }
        });

        this.undoLayoutButton.addEventListener('click', () => this.undoLayoutEdit());

        document.getElementById('btn-clear-scene').addEventListener('click', () => {
            if (confirm(t('confirm_clear_scene'))) {
                this.editLayout(() => this.barBuilder.clearScene());
                this.showToast(t('toast_scene_cleared'));
            }
        });

        // Zapis konfiguracji układu z bitmapą do pliku JSON
        document.getElementById('btn-save-project').addEventListener('click', () => {
            try {
                const brandingSettings = this.brandingManager.getSettings();
                const ledSettings = this.ledManager.getSettings();
                const projectData = this.barBuilder.exportProject(
                    this.brandingManager.currentDataUrl,
                    brandingSettings,
                    ledSettings
                );
                projectData.floorSettings = {
                    roughness: this.floorMesh?.material?.roughness ?? 0.50,
                    metalness: this.floorMesh?.material?.metalness ?? 0.20
                };
                const jsonStr = JSON.stringify(projectData, null, 2);
                const blob = new Blob([jsonStr], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                
                const now = new Date();
                const timestamp = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}_${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}`;
                const filename = `artbar-uklad-${timestamp}.json`;

                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                this.markProjectSaved();
                this.showToast(t('toast_layout_saved', { filename }));
            } catch (err) {
                console.error('Błąd zapisu projektu:', err);
                this.showToast(t('toast_layout_save_error'));
            }
        });

        // Wczytanie konfiguracji z pliku JSON
        const projectFileInput = document.getElementById('project-file-input');
        document.getElementById('btn-load-project').addEventListener('click', () => {
            projectFileInput.value = '';
            projectFileInput.click();
        });

        projectFileInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const projectData = JSON.parse(event.target.result);
                    const imported = this.barBuilder.importProject(projectData);
                    this.layoutHistory.length = 0;
                    this.undoLayoutButton.disabled = true;
                    const savedBitmap = (typeof imported === 'string') ? imported : imported?.brandingDataUrl;
                    const savedSettings = (typeof imported === 'object') ? imported?.brandingSettings : null;
                    const savedLedSettings = (typeof imported === 'object') ? imported?.ledSettings : null;

                    if (savedSettings) {
                        this.brandingManager.applySettings(savedSettings);
                        this.commonLook = undefined;
                    }

                    if (savedLedSettings) {
                        this.ledManager.applySettings(savedLedSettings);
                        this.commonLed = undefined;
                    }

                    if (projectData.floorSettings) {
                        const r = projectData.floorSettings.roughness;
                        const m = projectData.floorSettings.metalness;
                        if (r !== undefined && this.floorMesh?.material) {
                            this.floorMesh.material.roughness = r;
                            const slider = document.getElementById('slider-floor-roughness');
                            if (slider) slider.value = r;
                            const valLabel = document.getElementById('val-floor-roughness');
                            if (valLabel) {
                                let desc = (r < 0.25) ? ` (${t('scene_floor_high_gloss')})` : (r < 0.6 ? ` (${t('scene_floor_semi_matte')})` : ` (${t('scene_floor_full_matte')})`);
                                valLabel.textContent = `${r.toFixed(2)}${desc}`;
                            }
                        }
                        if (m !== undefined && this.floorMesh?.material) {
                            this.floorMesh.material.metalness = m;
                            const slider = document.getElementById('slider-floor-metalness');
                            if (slider) slider.value = m;
                            const valLabel = document.getElementById('val-floor-metalness');
                            if (valLabel) valLabel.textContent = m.toFixed(2);
                        }
                    }

                    if (savedBitmap) {
                        this.brandingManager.loadGraphicFromDataUrl(savedBitmap, (dataUrl) => {
                            document.getElementById('branding-preview-img').src = dataUrl;
                            document.getElementById('branding-preview-box').style.display = 'flex';
                            document.getElementById('branding-adjust-controls').style.display = 'block';
                            const toggle = document.getElementById('branding-enable-toggle');
                            if (toggle) toggle.checked = true;
                            this.brandingManager.setEnabled(true);
                        });
                    } else {
                        this.brandingManager.resetBranding();
                        const toggle = document.getElementById('branding-enable-toggle');
                        if (toggle) toggle.checked = false;
                        this.brandingManager.setEnabled(false);
                        document.getElementById('branding-preview-box').style.display = 'none';
                        document.getElementById('branding-adjust-controls').style.display = 'none';
                    }
                    this.showToast(t('toast_layout_loaded'));
                    setTimeout(() => this.markProjectSaved(), 900);
                } catch (err) {
                    console.error('Błąd wczytywania pliku projektu:', err);
                    alert(t('alert_layout_load_failed'));
                }
            };
            reader.readAsText(file);
        });

        this.setupSidePanel('btn-open-calib', 'panel-calibration');

        const presetsBtn = document.getElementById('btn-presets-dropdown');
        const presetsMenu = document.getElementById('presets-dropdown-menu');
        const emptyPickerBtn = document.getElementById('btn-empty-presets');
        const pickerTabs = presetsMenu.querySelectorAll('[data-picker-tab]');
        const selectPickerTab = (name) => {
            pickerTabs.forEach(tab => {
                const selected = tab.dataset.pickerTab === name;
                tab.setAttribute('aria-pressed', String(selected));
                document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
            });
            this.tour?.refreshSpot?.();
        };
        const setPresetsOpen = (open, restoreFocus = false) => {
            presetsMenu.hidden = !open;
            presetsBtn.setAttribute('aria-expanded', String(open));
            if (open) {
                document.getElementById('more-menu')?.classList.remove('open');
                document.getElementById('btn-more-menu')?.setAttribute('aria-expanded', 'false');
                presetsMenu.querySelector('[data-picker-tab][aria-pressed="true"]').focus();
            } else if (restoreFocus) {
                presetsBtn.focus();
            }
            this.tour?.refreshSpot?.();
        };
        presetsBtn.addEventListener('click', () => setPresetsOpen(presetsMenu.hidden, true));
        emptyPickerBtn.addEventListener('click', () => {
            selectPickerTab('layouts');
            setPresetsOpen(true);
        });
        document.getElementById('picker-close').addEventListener('click', () => setPresetsOpen(false, true));
        pickerTabs.forEach(tab => tab.addEventListener('click', () => selectPickerTab(tab.dataset.pickerTab)));
        document.getElementById('picker-elements').addEventListener('click', (event) => {
            if (event.target.closest('.picker-item')) setPresetsOpen(false, true);
        });
        document.addEventListener('click', (event) => {
            if (!presetsMenu.hidden && !presetsMenu.contains(event.target) &&
                !presetsBtn.contains(event.target) && !emptyPickerBtn.contains(event.target)) {
                setPresetsOpen(false);
            }
        });

        const summaryModal = document.getElementById('panel-summary');
        const openQuoteModal = () => {
            setPresetsOpen(false);
            this.renderPrintSpec();
            summaryModal?.classList.add('visible');
            this.tour?.onAction('quote_opened');
        };
        document.getElementById('btn-open-quote')?.addEventListener('click', openQuoteModal);
        document.getElementById('btn-close-summary')?.addEventListener('click', () => summaryModal?.classList.remove('visible'));
        summaryModal?.addEventListener('click', (e) => {
            if (e.target === summaryModal) summaryModal.classList.remove('visible');
        });
        document.getElementById('btn-print-spec')?.addEventListener('click', () => openProjectCard(this));
        document.getElementById('btn-summary-send')?.addEventListener('click', () => {
            summaryModal?.classList.remove('visible');
        });

        // Skrót "Scena i światło" z menu Więcej otwiera i przewija akordeon w inspektorze Właściwości (a na mobile okienko sceny)
        document.getElementById('btn-open-scene-settings')?.addEventListener('click', () => {
            if (this.isCompactViewport()) {
                this.openMobilePropSheet('scene');
                return;
            }
            this.wizard?.toggleDock?.(false);
            const acc = document.getElementById('prop-section-scene');
            if (acc) {
                acc.hidden = false;
                acc.open = true;
                setTimeout(() => acc.scrollIntoView({ behavior: 'smooth', block: 'end' }), 80);
            }
        });

        // Modal pomocy i instrukcji
        this.setupHelpModal();

        // Modal "Zapisz i wyślij" z formularzem kontaktowym
        this.setupSaveAndSendModal();

        // Presety gotowych układów baru
        document.querySelectorAll('.preset-card').forEach(card => {
            card.addEventListener('click', () => {
                const preset = card.dataset.preset;
                setPresetsOpen(false, true);
                if (preset === 'empty') {
                    if (this.barBuilder.modules.length || this.barBuilder.ghostModule) {
                        document.getElementById('btn-clear-scene').click();
                    }
                } else if (this.barBuilder.startPresetGhost(preset)) {
                    if (!this.touchPlacementActive) this.showToast(t('toast_preset_ghost', { name: card.querySelector('.preset-name').textContent }));
                    this.tour?.onAction('preset_picked', { preset });
                }
                this.wizard?.markPreset(preset);
            });
        });

        // ==========================================
        // PRAWY INSPEKTOR: GRAFIKA I FRONTY + KATALOG POPUP
        // ==========================================
        document.getElementById('btn-prop-scope-reset')?.addEventListener('click', () => {
            const scope = this.getActivePropertyScope();
            this.brandingManager.resetScopeLook(scope);
            this.ledManager.resetScopeLed(scope);
            this.syncPropertiesUI();
            this.showToast('Przywrócono domyślne ustawienia zaznaczenia.');
        });

        const catalogModal = document.getElementById('modal-catalog');
        document.getElementById('btn-open-catalog')?.addEventListener('click', () => {
            this.syncPropertiesUI();
            catalogModal?.classList.add('visible');
            this.tour?.refreshSpot?.();
        });
        document.getElementById('btn-close-catalog')?.addEventListener('click', () => {
            catalogModal?.classList.remove('visible');
            this.tour?.refreshSpot?.();
        });
        catalogModal?.addEventListener('click', (e) => {
            if (e.target === catalogModal) {
                catalogModal.classList.remove('visible');
                this.tour?.refreshSpot?.();
            }
        });

        const presetCards = document.querySelectorAll('#modal-catalog .panorama-card');
        presetCards.forEach(card => {
            card.addEventListener('click', () => {
                const presetId = card.dataset.preset;
                const scope = this.getActivePropertyScope();
                this.brandingManager.applyCatalogPresetToScope(presetId, scope, () => {
                    const title = card.querySelector('.panorama-title')?.textContent || presetId;
                    this.syncPropertiesUI();
                    this.showToast(t('toast_pano_applied', { name: title }));
                    this.tour?.onAction('branding_changed', { source: 'catalog' });
                });
                catalogModal?.classList.remove('visible');
                this.tour?.refreshSpot?.();
            });
        });

        const propFileInput = document.getElementById('prop-graphic-file-input');
        let pendingGraphicScope;
        const openGraphicPicker = (scope) => {
            if (!propFileInput) return;
            pendingGraphicScope = scope;
            propFileInput.value = '';
            propFileInput.click();
        };
        document.getElementById('btn-prop-upload-graphic')?.addEventListener('click', () => {
            openGraphicPicker(this.getActivePropertyScope());
        });
        document.getElementById('prop-corner-sides')?.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            const row = button?.closest('[data-corner-side]');
            if (!row) return;
            const scope = this.getActivePropertyScope();
            if (scope.mode !== 'single' || !scope.moduleData?.modelKey.startsWith('BAR_CORNER')) return;
            const side = Number(row.dataset.cornerSide);
            if (button.hasAttribute('data-corner-reset')) {
                this.brandingManager.resetCornerSideGraphic(scope.moduleData, side);
                row.querySelector('[data-corner-upload]').focus();
                return;
            }
            openGraphicPicker({ ...scope, cornerSide: side });
        });
        propFileInput?.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            const scope = pendingGraphicScope || this.getActivePropertyScope();
            pendingGraphicScope = null;
            if (!file) return;
            if (scope.cornerSide != null) {
                this.brandingManager.setCornerSideGraphic(scope.moduleData, scope.cornerSide, { file }, () => {
                    this.showToast(t('toast_module_graphic_loaded'));
                    this.tour?.onAction('branding_changed', { source: 'upload' });
                }, () => this.showToast(t('corner_graphic_load_error')));
                return;
            }
            this.brandingManager.applyUploadedFileToScope(file, scope, () => {
                this.syncPropertiesUI();
                this.showToast(t('toast_pano_custom_loaded'));
                this.tour?.onAction('branding_changed', { source: 'upload' });
            });
        });

        // Powrót jednym kliknięciem do wcześniej wgranej grafiki (np. po zmianie na kolor jednolity)
        document.getElementById('prop-uploaded-list')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.prop-uploaded-chip');
            if (!btn) return;
            const item = this.brandingManager.uploadedGraphics[parseInt(btn.dataset.idx, 10)];
            if (!item) return;
            const scope = this.getActivePropertyScope();
            this.brandingManager.applyUploadedDataUrlToScope(item.dataUrl, item.name, scope, () => {
                this.syncPropertiesUI();
                this.showToast(t('toast_pano_custom_loaded'));
                this.tour?.onAction('branding_changed', { source: 'upload' });
            });
        });

        document.getElementById('btn-prop-reset-graphic')?.addEventListener('click', () => {
            const scope = this.getActivePropertyScope();
            this.brandingManager.resetScopeLook(scope);
            this.syncPropertiesUI();
            this.showToast(t('toast_pano_reset'));
        });

        document.getElementById('btn-prop-mode-chain')?.addEventListener('click', () => {
            this.brandingManager.setPanoramaModeForScope('chain', this.getActivePropertyScope());
            this.showToast(t('toast_pano_chain'));
        });
        document.getElementById('btn-prop-mode-repeat')?.addEventListener('click', () => {
            this.brandingManager.setPanoramaModeForScope('repeat', this.getActivePropertyScope());
            this.showToast(t('toast_pano_repeat'));
        });
        document.getElementById('slider-prop-span')?.addEventListener('input', (e) => {
            this.brandingManager.setPanoramaSpanForScope(parseInt(e.target.value, 10), this.getActivePropertyScope());
        });

        const propSolidCustom = document.getElementById('prop-solid-custom');
        document.querySelectorAll('#prop-solid-chips .solid-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                this.brandingManager.applySolidColorToScope(chip.dataset.color || null, this.getActivePropertyScope());
                this.syncPropertiesUI();
                this.tour?.onAction('branding_changed', { source: 'solid' });
            });
        });
        propSolidCustom?.addEventListener('input', (e) => {
            this.brandingManager.applySolidColorToScope(e.target.value, this.getActivePropertyScope());
            this.syncPropertiesUI();
            this.tour?.onAction('branding_changed', { source: 'solid' });
        });

        // Synchronizacja UI przy zmianie stanu tła / frontów
        this.brandingManager.onBackgroundChanged = () => {
            this.renderPrintSpec();
            this.syncPropertiesUI();
            this.requestRender();
        };

        // ==========================================
        // LOGOTYP / BRANDING NAKŁADKOWY
        // ==========================================
        const brandingToggle = document.getElementById('branding-enable-toggle');
        brandingToggle?.addEventListener('change', (e) => {
            this.brandingManager.setEnabled(e.target.checked);
            this.requestRender();
            this.showToast(t(e.target.checked ? 'toast_logo_applied' : 'toast_logo_removed'));
        });

        const logoFileInput = document.getElementById('branding-file-input');
        document.getElementById('btn-prop-logo-upload')?.addEventListener('click', () => {
            if (logoFileInput) {
                logoFileInput.value = '';
                logoFileInput.click();
            }
        });
        logoFileInput?.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                this.handleBrandingFile(e.target.files[0]);
            }
        });

        document.getElementById('btn-reset-branding')?.addEventListener('click', () => {
            this.brandingManager.resetBranding();
            const previewBox = document.getElementById('branding-preview-box');
            if (previewBox) previewBox.style.display = 'none';
            const adjustControls = document.getElementById('branding-adjust-controls');
            if (adjustControls) adjustControls.style.display = 'none';
            const btnResetLogo = document.getElementById('btn-reset-branding');
            if (btnResetLogo) btnResetLogo.hidden = true;
            this.requestRender();
            this.showToast(t('toast_logo_removed'));
        });

        const sliderScale = document.getElementById('slider-branding-scale');
        const valScale = document.getElementById('val-branding-scale');
        const sliderPosY = document.getElementById('slider-branding-posy');
        const valPosY = document.getElementById('val-branding-posy');
        const btnAutoAspect = document.getElementById('btn-auto-aspect');

        this.brandingManager.onDimensionsChanged = (dims) => {
            if (sliderScale && valScale) {
                sliderScale.value = dims.scale;
                valScale.textContent = `${dims.scale}%`;
            }
            if (sliderPosY && valPosY) {
                sliderPosY.value = dims.offsetY.toFixed(2);
                valPosY.textContent = `${dims.offsetY.toFixed(2)} m`;
            }
            this.requestRender();
        };

        sliderScale?.addEventListener('input', (e) => {
            this.brandingManager.setScale(parseFloat(e.target.value));
        });
        sliderPosY?.addEventListener('input', (e) => {
            this.brandingManager.setOffsetY(parseFloat(e.target.value));
        });
        btnAutoAspect?.addEventListener('click', () => {
            this.brandingManager.resetAspect();
            this.showToast('Dopasowano rozmiar do oryginalnych proporcji pliku graficznego.');
        });

        // ==========================================
        // USTAWIENIA LED (WG AKTYWNEGO ZAZNACZENIA)
        // ==========================================
        const ledToggle = document.getElementById('led-enable-toggle');
        ledToggle?.addEventListener('change', (e) => {
            this.ledManager.updateScopeLed({ isEnabled: e.target.checked }, this.getActivePropertyScope());
            this.showToast(e.target.checked ? 'Włączono podświetlenie LED.' : 'Wyłączono podświetlenie LED.');
            this.tour?.onAction('led_changed');
        });

        const ledChips = document.querySelectorAll('#prop-led-chips .led-chip');
        const ledCustomInput = document.getElementById('led-color-custom');
        ledChips.forEach(chip => {
            chip.addEventListener('click', () => {
                const col = chip.dataset.color;
                if (ledCustomInput) ledCustomInput.value = col;
                this.ledManager.updateScopeLed({ color: col }, this.getActivePropertyScope());
                this.tour?.onAction('led_changed');
            });
        });
        ledCustomInput?.addEventListener('input', (e) => {
            this.ledManager.updateScopeLed({ color: e.target.value }, this.getActivePropertyScope());
            this.tour?.onAction('led_changed');
        });

        const ledSlider = document.getElementById('slider-led-intensity');
        ledSlider?.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.ledManager.updateScopeLed({ intensity: val }, this.getActivePropertyScope());
            this.tour?.onAction('led_changed');
        });

        document.getElementById('btn-led-off-invisible')?.addEventListener('click', () => {
            this.ledManager.updateScopeLed({ offAppearance: 'invisible' }, this.getActivePropertyScope());
            this.showToast('Gdy LED wyłączony: elementy są niewidoczne.');
        });
        document.getElementById('btn-led-off-black')?.addEventListener('click', () => {
            this.ledManager.updateScopeLed({ offAppearance: 'black' }, this.getActivePropertyScope());
            this.showToast('Gdy LED wyłączony: czarny profil matowy.');
        });
        document.getElementById('btn-led-scope-reset')?.addEventListener('click', () => {
            this.ledManager.resetScopeLed(this.getActivePropertyScope());
            this.syncPropertiesUI();
        });

        this.ledManager.onLedChanged = () => {
            this.syncPropertiesUI();
            this.requestRender({ lights: true });
        };

        // Ustawienia Sceny (w akordeonie na dole inspektora)
        const sceneColorChips = document.querySelectorAll('#prop-scene-chips .color-chip');
        const bgCustomInput = document.getElementById('scene-bg-custom');

        sceneColorChips.forEach(chip => {
            chip.addEventListener('click', () => {
                sceneColorChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                const col = chip.dataset.color;
                if (bgCustomInput) bgCustomInput.value = col;
                this.setSceneBackgroundColor(col);
            });
        });

        bgCustomInput?.addEventListener('input', (e) => {
            sceneColorChips.forEach(c => c.classList.remove('active'));
            this.setSceneBackgroundColor(e.target.value);
        });

        const lightMainSlider = document.getElementById('scene-light-main');
        const valLightMain = document.getElementById('val-light-main');
        lightMainSlider?.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (valLightMain) valLightMain.textContent = val.toFixed(1);
            if (this.mainLight) this.mainLight.intensity = val;
            this.requestRender();
        });

        const lightAmbientSlider = document.getElementById('scene-light-ambient');
        const valLightAmbient = document.getElementById('val-light-ambient');
        lightAmbientSlider?.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (valLightAmbient) valLightAmbient.textContent = val.toFixed(1);
            if (this.ambientLight) this.ambientLight.intensity = val;
            this.requestRender();
        });

        const lightAzimuthSlider = document.getElementById('scene-light-azimuth');
        const valLightAzimuth = document.getElementById('val-light-azimuth');
        lightAzimuthSlider?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value, 10);
            this.lightAzimuth = val;
            if (valLightAzimuth) valLightAzimuth.textContent = `${val}°`;
            this.updateMainLightPosition();
            this.requestRender({ shadows: true });
        });

        const lightElevationSlider = document.getElementById('scene-light-elevation');
        const valLightElevation = document.getElementById('val-light-elevation');
        lightElevationSlider?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value, 10);
            this.lightElevation = val;
            if (valLightElevation) valLightElevation.textContent = `${val}°`;
            this.updateMainLightPosition();
            this.requestRender({ shadows: true });
        });

        // Właściwości materiału podłogi (Połysk / Chropowatość i Refleksyjność)
        const floorRoughnessSlider = document.getElementById('slider-floor-roughness');
        const valFloorRoughness = document.getElementById('val-floor-roughness');
        floorRoughnessSlider?.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (this.floorMesh?.material) {
                this.floorMesh.material.roughness = val;
                this.floorMesh.material.needsUpdate = true;
            }
            if (valFloorRoughness) {
                let desc = '';
                if (val < 0.25) desc = ' (Wysoki połysk)';
                else if (val < 0.6) desc = ' (Półmat)';
                else desc = ' (Matowa)';
                valFloorRoughness.textContent = `${val.toFixed(2)}${desc}`;
            }
            this.requestRender();
        });

        const floorMetalnessSlider = document.getElementById('slider-floor-metalness');
        const valFloorMetalness = document.getElementById('val-floor-metalness');
        floorMetalnessSlider?.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (this.floorMesh?.material) {
                this.floorMesh.material.metalness = val;
                this.floorMesh.material.needsUpdate = true;
            }
            if (valFloorMetalness) {
                valFloorMetalness.textContent = val.toFixed(2);
            }
            this.requestRender();
        });

        // Rysunek techniczny
        document.getElementById('btn-tech-drawing')?.addEventListener('click', event => this.openTechDrawing(event.currentTarget));
        document.getElementById('btn-close-tech-drawing')?.addEventListener('click', () => this.closeTechDrawing());
        document.getElementById('modal-tech-drawing')?.addEventListener('click', (e) => {
            if (e.target.id === 'modal-tech-drawing') this.closeTechDrawing();
        });
        document.getElementById('btn-tech-drawing-print')?.addEventListener('click', () => {
            if (this.lastTechDrawingSvg) printTechDrawing(this.lastTechDrawingSvg, this.currentLang);
        });

        // Podświetlenie półek regałów
        document.getElementById('led-shelves-toggle')?.addEventListener('change', (e) => {
            this.ledManager.updateScopeLed({ shelfLedEnabled: e.target.checked }, this.getActivePropertyScope());
            this.tour?.onAction('led_changed');
        });

        document.getElementById('btn-summary-tech-drawing')?.addEventListener('click', event => this.openTechDrawing(event.currentTarget));

        // Pomocnik UI (prawy inspektor, dropdown, licznik Wyceny)
        this.wizard = new Wizard(this);
        this.tour = new Tour(this);
        this.barBuilder.onPresetPlaced = () => this.tour?.onAction('preset_placed');
        this.barBuilder.onSingleModulePlaced = (mod) => this.tour?.onAction('single_module_placed', { modelKey: mod?.modelKey });
        if (Tour.autoStart()) setTimeout(() => {
            if (Tour.autoStart() && !this.tour.active && !this.barBuilder.ghostModule) this.tour.start();
        }, 1200);

        this.renderPrintSpec();
        this.updateModuleGraphicUI();
    }

    handleBrandingFile(file) {
        this.brandingManager.loadGraphicFromFile(file, (dataUrl) => {
            const img = document.getElementById('branding-preview-img');
            if (img) img.src = dataUrl;
            const box = document.getElementById('branding-preview-box');
            if (box) box.style.display = 'flex';
            const adjustControls = document.getElementById('branding-adjust-controls');
            if (adjustControls) adjustControls.style.display = 'block';
            const btnResetLogo = document.getElementById('btn-reset-branding');
            if (btnResetLogo) btnResetLogo.hidden = false;
            const toggle = document.getElementById('branding-enable-toggle');
            if (toggle && !toggle.checked) {
                toggle.checked = true;
                this.brandingManager.setEnabled(true);
            }
            this.requestRender();
            this.showToast(t('toast_logo_loaded'));
        });
    }

    handlePanoramaFile(file) {
        this.brandingManager.loadBackgroundFromFile(file, () => {
            const toggle = document.getElementById('toggle-panorama-enable');
            if (toggle && !toggle.checked) toggle.checked = true;
            document.querySelectorAll('.panorama-card').forEach(c => c.classList.remove('active'));
            this.showToast(t('toast_pano_custom_loaded'));
        });
    }

    setupSidePanel(btnId, panelId) {
        const btn = document.getElementById(btnId);
        const panel = document.getElementById(panelId);
        const closeBtn = panel.querySelector('.panel-close-btn');

        btn.addEventListener('click', () => {
            const isCurrentlyOpen = panel.style.display === 'flex';
            // Zamknij inne panele
            document.querySelectorAll('.side-panel').forEach(p => p.style.display = 'none');
            document.querySelectorAll('.btn-tool').forEach(b => b.classList.remove('active'));

            if (!isCurrentlyOpen) {
                // Zamknij modal pomocy jeśli był otwarty
                document.getElementById('modal-help')?.classList.remove('visible');
                document.getElementById('btn-open-help')?.classList.remove('active');

                panel.style.display = 'flex';
                btn.classList.add('active');
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                panel.style.display = 'none';
                btn.classList.remove('active');
            });
        }
    }

    setupHelpModal() {
        const modalHelp = document.getElementById('modal-help');
        const btnOpen = document.getElementById('btn-open-help');
        const btnClose = document.getElementById('btn-close-help');
        const btnDismiss = document.getElementById('btn-help-dismiss');
        const chkDontShow = document.getElementById('chk-dont-show-help');

        if (!modalHelp) return;

        this.openHelpModal = () => {
            // Zamknij ewentualnie otwarte panele boczne
            document.querySelectorAll('.side-panel').forEach(p => p.style.display = 'none');
            document.querySelectorAll('.btn-tool').forEach(b => b.classList.remove('active'));
            btnOpen?.classList.add('active');

            const hasSeen = localStorage.getItem('artbar_has_seen_help') === '1';
            if (chkDontShow) chkDontShow.checked = hasSeen;
            modalHelp.classList.add('visible');
        };

        this.closeHelpModal = () => {
            if (chkDontShow && chkDontShow.checked) {
                localStorage.setItem('artbar_has_seen_help', '1');
            } else {
                localStorage.removeItem('artbar_has_seen_help');
            }
            modalHelp.classList.remove('visible');
            btnOpen?.classList.remove('active');
        };

        btnOpen?.addEventListener('click', () => {
            if (modalHelp.classList.contains('visible')) {
                this.closeHelpModal();
            } else {
                this.openHelpModal();
            }
        });

        btnClose?.addEventListener('click', () => {
            this.closeHelpModal();
        });

        btnDismiss?.addEventListener('click', () => {
            this.closeHelpModal();
        });

        // Kliknięcie w tło modala (poza oknem) zamyka okno
        modalHelp.addEventListener('click', (e) => {
            if (e.target === modalHelp) {
                this.closeHelpModal();
            }
        });

        // Sprawdzenie pierwszego wejścia do konfiguratora
        const hasSeenHelp = localStorage.getItem('artbar_has_seen_help');
        if (!hasSeenHelp) {
            // Pierwsze wejście: otwórz okno pomocy z zaznaczonym domyślnie checkboxem "Nie pokazuj przy uruchomieniu"
            if (chkDontShow) chkDontShow.checked = true;
            modalHelp.classList.add('visible');
            btnOpen?.classList.add('active');
        }
    }

    setupSaveAndSendModal() {
        const modalSaveSend = document.getElementById('modal-save-send');
        const btnSaveSend = document.getElementById('btn-save-send');
        const btnSummarySend = document.getElementById('btn-summary-send');
        const btnClose = document.getElementById('btn-close-save-send');
        const btnQuoteDone = document.getElementById('btn-quote-done');
        const btnDownloadJson = document.getElementById('btn-quote-download-json');
        const formSaveSend = document.getElementById('form-save-send');
        const successScreen = document.getElementById('quote-success-screen');

        if (!modalSaveSend) return;

        this.openSaveAndSendModal = () => {
            const stats = this.barBuilder.getStats();
            const totalCount = stats.BAR_STRAIGHT + stats.BAR_CORNER + stats.BACK_SHELF + stats.BACK_FRIDGE + stats.BACK_FRIDGE_SLIM;

            if (totalCount === 0) {
                this.showToast(t('toast_quote_empty_hint'));
            }

            // Zamknij ewentualnie otwarte panele boczne i inne okna dialogowe
            document.querySelectorAll('.side-panel').forEach(p => p.style.display = 'none');
            document.querySelectorAll('.btn-tool').forEach(b => b.classList.remove('active'));
            document.getElementById('modal-help')?.classList.remove('visible');
            btnSaveSend?.classList.add('active');

            // Przygotowanie danych projektu do zapisu
            const brandingSettings = this.brandingManager.getSettings();
            const ledSettings = this.ledManager.getSettings();
            const projectData = this.barBuilder.exportProject(
                this.brandingManager.currentDataUrl,
                brandingSettings,
                ledSettings
            );
            projectData.floorSettings = {
                roughness: this.floorMesh?.material?.roughness ?? 0.50,
                metalness: this.floorMesh?.material?.metalness ?? 0.20
            };
            this.currentExportedData = projectData;

            // Czyste zrzuty 3D (bez interfejsu, siatki i uchwytów edytora)
            this.cleanViews = captureCleanViews(this);
            const previewImg = document.getElementById('quote-preview-img');
            if (previewImg && this.cleanViews[0]) previewImg.src = this.cleanViews[0].url;

            const now = new Date();
            const dateEl = document.getElementById('quote-preview-date');
            if (dateEl) {
                const dateLocale = this.currentLang === 'en' ? 'en-US' : 'pl-PL';
                dateEl.textContent = `${now.toLocaleDateString(dateLocale)} ${now.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' })}`;
            }

            // Wypełnienie parametrów w karcie specyfikacji technicznej
            const lengthEl = document.getElementById('quote-spec-length');
            if (lengthEl) {
                const lenStr = this.currentLang === 'en'
                    ? stats.totalFrontMeters.toFixed(1)
                    : stats.totalFrontMeters.toFixed(1).replace('.', ',');
                lengthEl.textContent = `${lenStr} m`;
            }

            const modulesEl = document.getElementById('quote-spec-modules');
            if (modulesEl) {
                const totalBar = stats.BAR_STRAIGHT + stats.BAR_CORNER;
                modulesEl.textContent = t('modules_breakdown', { total: totalBar, straight: stats.BAR_STRAIGHT, corners: stats.BAR_CORNER });
            }

            const shelvesEl = document.getElementById('quote-spec-shelves');
            if (shelvesEl) shelvesEl.textContent = `${stats.BACK_SHELF}`;

            const fridgesEl = document.getElementById('quote-spec-fridges');
            if (fridgesEl) {
                const totalFridges = stats.BACK_FRIDGE + stats.BACK_FRIDGE_SLIM;
                fridgesEl.textContent = `${totalFridges}`;
            }

            // Podświetlenie LED (tylko kropka z kolorem bez kodu)
            const ledColor = ledSettings?.color || '#facb7d';
            const ledEl = document.getElementById('quote-spec-led');
            if (ledEl) {
                ledEl.innerHTML = `<span style="display:inline-block;width:13px;height:13px;border-radius:50%;background:${ledColor};vertical-align:middle;box-shadow:0 0 8px ${ledColor};border:1px solid rgba(255,255,255,0.35);"></span>`;
            }

            // Reset stanu formularza (pokazanie pól wejściowych, schowanie ekranu sukcesu)
            if (formSaveSend) formSaveSend.style.display = 'flex';
            if (successScreen) successScreen.style.display = 'none';

            // Otwórz okno modalne
            this.renderQuoteGraphicSpec();
            modalSaveSend.classList.add('visible');
            this.showToast(t('toast_quote_opened'));
        };

        this.closeSaveSendModal = () => {
            modalSaveSend.classList.remove('visible');
            btnSaveSend?.classList.remove('active');
            btnSummarySend?.classList.remove('active');
        };

        // Podpięcie przycisków otwierających modal
        btnSaveSend?.addEventListener('click', () => {
            if (modalSaveSend.classList.contains('visible')) {
                this.closeSaveSendModal();
            } else {
                this.openSaveAndSendModal();
            }
        });

        btnSummarySend?.addEventListener('click', () => {
            this.openSaveAndSendModal();
        });

        // Przyciski zamykające
        btnClose?.addEventListener('click', () => {
            this.closeSaveSendModal();
        });

        btnQuoteDone?.addEventListener('click', () => {
            this.closeSaveSendModal();
        });

        modalSaveSend.addEventListener('click', (e) => {
            if (e.target === modalSaveSend) {
                this.closeSaveSendModal();
            }
        });

        // Pobranie kopii pliku projektu .json na dysk użytkownika
        btnDownloadJson?.addEventListener('click', () => {
            if (!this.currentExportedData) {
                this.showToast(t('toast_quote_no_data'));
                return;
            }
            try {
                const jsonStr = JSON.stringify(this.currentExportedData, null, 2);
                const blob = new Blob([jsonStr], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const now = new Date();
                const timestamp = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}_${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}`;
                const filename = `artbar-uklad-${timestamp}.json`;

                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                this.showToast(t('toast_quote_downloaded', { filename }));
            } catch (err) {
                console.error('Błąd pobierania pliku JSON:', err);
                this.showToast(t('toast_layout_save_error'));
            }
        });

        // Pobranie specyfikacji technicznej jako PDF (okno druku -> Zapisz jako PDF)
        const btnDownloadPdf = document.getElementById('btn-quote-download-pdf');
        btnDownloadPdf?.addEventListener('click', () => {
            const stats = this.barBuilder.getStats();
            const ledColor = this.ledManager.getSettings()?.color || '#facb7d';
            const views = this.cleanViews?.length ? this.cleanViews : captureCleanViews(this);
            const printSpec = computePrintSpec(this.brandingManager);
            const sheetsSvg = buildTechDrawingSVG(this.barBuilder, this.brandingManager, this.currentLang, { printSpec }) || '';
            const totalBar = stats.BAR_STRAIGHT + stats.BAR_CORNER;
            const totalFridges = stats.BACK_FRIDGE + stats.BACK_FRIDGE_SLIM;
            const lenStr = this.currentLang === 'en'
                ? stats.totalFrontMeters.toFixed(1)
                : stats.totalFrontMeters.toFixed(1).replace('.', ',');
            const isEn = this.currentLang === 'en';
            const dateStr = new Date().toLocaleDateString(isEn ? 'en-US' : 'pl-PL');

            const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            }[c]));
            const emptyVal = isEn ? '—' : '—';

            const name = document.getElementById('quote-name')?.value.trim() || '';
            const company = document.getElementById('quote-company')?.value.trim() || '';
            const email = document.getElementById('quote-email')?.value.trim() || '';
            const phone = document.getElementById('quote-phone')?.value.trim() || '';
            const eventType = document.getElementById('quote-event-type')?.value || '';
            const guests = document.getElementById('quote-guests')?.value.trim() || '';
            const eventDate = document.getElementById('quote-event-date')?.value || '';
            const days = document.getElementById('quote-days')?.value || '1';
            const location = document.getElementById('quote-location')?.value.trim() || '';
            const graphicsChoice = document.querySelector('input[name="quote-graphics"]:checked')?.value || 'standard';
            const graphicsFileName = document.getElementById('quote-gfx-file-input')?.files?.[0]?.name || '';
            const services = Array.from(document.querySelectorAll('input[name="quote-services"]:checked')).map(cb => cb.value);
            const notes = document.getElementById('quote-notes')?.value.trim() || '';

            const graphicsText = graphicsChoice === 'own'
                ? (isEn ? `Own artwork${graphicsFileName ? ' (' + graphicsFileName + ')' : ''}` : `Mam własną grafikę${graphicsFileName ? ' (' + graphicsFileName + ')' : ''}`)
                : graphicsChoice === 'design'
                    ? (isEn ? 'I need graphic design from you' : 'Potrzebuję projektu grafiki od Was')
                    : (isEn ? 'Standard Art Bar graphics (included in rental)' : 'Chcę standardową grafikę Art Bar (w cenie wynajmu)');

            const servicesText = services.length > 0 ? services.join(', ') : emptyVal;

            const printWin = window.open('', '_blank', 'width=850,height=950');
            if (!printWin) {
                window.print();
                return;
            }
            writePrintDocument(printWin, `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'pl'}">
<head>
<meta charset="UTF-8">
<title>ArtBar Solutions - ${isEn ? 'Bar 3D Specification' : 'Specyfikacja Baru 3D'}</title>
<style>
  @page { size: A4 portrait; margin: 24mm 12mm 14mm; @top-left { ${PRINT_LOGO_MARGIN} } }
  @page sheet { size: A4 landscape; margin: 0; }
  body { font-family: Arial, sans-serif; color: #111; margin: 0; line-height: 1.45; font-size: 13px; }
  .views { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
  .views figure { margin: 0; } .views img { width: 100%; display: block; border-radius: 6px; background: #0a0a0a; }
  .views figcaption { font-size: 10px; color: #666; margin-top: 3px; text-align: center; }
  .sheets { page: sheet; break-before: page; }
  .sheets .tech-drawing-svg { width: 297mm; height: 210mm; display: block; break-inside: avoid; }
  .sheets .tech-drawing-svg + .tech-drawing-svg { break-before: page; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #c39f65; padding-bottom: 10px; margin-bottom: 18px; }
  .date { margin-left: auto; font-size: 12px; color: #666; }
  h1 { font-size: 17px; margin: 0 0 14px; text-transform: uppercase; letter-spacing: 0.5px; }
  h2 { font-size: 12px; margin: 18px 0 6px; text-transform: uppercase; letter-spacing: 1px; color: #8c6723; border-bottom: 1px solid #e2d3b5; padding-bottom: 4px; break-after: avoid; }
  .preview { width: 100%; max-height: 280px; object-fit: contain; background: #0a0a0a; border-radius: 8px; margin-bottom: 14px; }
  table { width: 100%; border-collapse: collapse; margin-top: 4px; }
  th, td { text-align: left; padding: 6px 10px; border-bottom: 1px solid #ececec; font-size: 13px; vertical-align: top; }
  th { color: #555; font-weight: 600; width: 40%; }
  .led-dot { display: inline-block; width: 13px; height: 13px; border-radius: 50%; background: ${ledColor}; border: 1px solid #999; vertical-align: middle; }
  .notes-box { background: #fafafa; border: 1px solid #e5e5e5; border-radius: 6px; padding: 8px 12px; margin-top: 6px; white-space: pre-wrap; }
  .footer { margin-top: 24px; font-size: 11px; color: #777; border-top: 1px solid #eee; padding-top: 8px; }
  ${PRINT_SPEC_PRINT_CSS}
  ${PRINT_LOGO_PREVIEW_CSS}
</style>
<script>window.addEventListener('load', () => window.print(), { once: true });<\/script>
</head>
<body>
  <div class="header">
    ${PRINT_LOGO_PREVIEW}
    <div class="date">${dateStr}</div>
  </div>
  <h1>${isEn ? '3D Bar Project Specification' : 'Specyfikacja techniczna projektu baru 3D'}</h1>
  ${views.length ? `<div class="views">${views.map(v => `<figure><img src="${v.url}" alt=""><figcaption>${esc(v.label)}</figcaption></figure>`).join('')}</div>` : ''}

  <h2>${isEn ? 'YOUR PROJECT' : 'TWÓJ PROJEKT'}</h2>
  <table>
    <tr><th>${isEn ? 'Front length' : 'Długość frontu'}</th><td><strong>${lenStr} m</strong></td></tr>
    <tr><th>${isEn ? 'Modules' : 'Moduły'}</th><td><strong>${esc(t('modules_breakdown', { total: totalBar, straight: stats.BAR_STRAIGHT, corners: stats.BAR_CORNER }))}</strong></td></tr>
    <tr><th>${isEn ? 'Back shelves' : 'Regały zaplecza'}</th><td><strong>${stats.BACK_SHELF}</strong></td></tr>
    <tr><th>${isEn ? 'Fridges' : 'Lodówki'}</th><td><strong>${totalFridges}</strong></td></tr>
    <tr><th>${isEn ? 'LED lighting' : 'Podświetlenie LED'}</th><td><span class="led-dot"></span></td></tr>
  </table>

  <h2>${isEn ? 'CONTACT DETAILS' : 'DANE KONTAKTOWE'}</h2>
  <table>
    <tr><th>${isEn ? 'Full name' : 'Imię i nazwisko'}</th><td>${esc(name) || emptyVal}</td></tr>
    <tr><th>${isEn ? 'Company / organizer' : 'Firma / organizator'}</th><td>${esc(company) || emptyVal}</td></tr>
    <tr><th>${isEn ? 'E-mail' : 'E-mail'}</th><td>${esc(email) || emptyVal}</td></tr>
    <tr><th>${isEn ? 'Phone' : 'Telefon'}</th><td>${esc(phone) || emptyVal}</td></tr>
  </table>

  <h2>${isEn ? 'EVENT' : 'WYDARZENIE'}</h2>
  <table>
    <tr><th>${isEn ? 'Event type' : 'Rodzaj eventu'}</th><td>${esc(eventType) || emptyVal}</td></tr>
    <tr><th>${isEn ? 'Estimated guests' : 'Szacowana liczba gości'}</th><td>${esc(guests) || emptyVal}</td></tr>
    <tr><th>${isEn ? 'Start date' : 'Data rozpoczęcia'}</th><td>${esc(eventDate) || emptyVal}</td></tr>
    <tr><th>${isEn ? 'Rental days' : 'Liczba dni wynajmu'}</th><td>${esc(days) || emptyVal}</td></tr>
    <tr><th>${isEn ? 'Event location' : 'Miejsce wydarzenia'}</th><td>${esc(location) || emptyVal}</td></tr>
  </table>

  <h2>${isEn ? 'GRAPHICS & ADDITIONAL SERVICES' : 'GRAFIKA I DODATKOWE USŁUGI'}</h2>
  <table>
    <tr><th>${isEn ? 'Bar front graphics' : 'Grafika na frontach baru'}</th><td>${esc(graphicsText)}</td></tr>
    <tr><th>${isEn ? 'Additional services' : 'Dodatkowe usługi'}</th><td>${esc(servicesText)}</td></tr>
  </table>

  <h2>${isEn ? 'NOTES' : 'UWAGI'}</h2>
  <div class="notes-box">${esc(notes) || emptyVal}</div>

  <h2>${isEn ? 'Print graphic sizes' : 'Wymiary grafik do druku'}</h2>
  ${renderPrintSpecHTML(printSpec, this.currentLang)}

  <div class="footer">ArtBar Solutions · https://artbar.com.pl · eventy@artbar.com.pl</div>
  ${sheetsSvg ? `<div class="sheets">${sheetsSvg}</div>` : ''}
</body>
</html>`);
            printWin.focus();
        });

        // Obsługa przycisku [ Dodaj plik ] dla własnej grafiki w formularzu wyceny
        const btnGfxFile = document.getElementById('btn-quote-gfx-file');
        const inputGfxFile = document.getElementById('quote-gfx-file-input');
        const labelGfxFile = document.getElementById('quote-gfx-file-name');
        const radioGfxOwn = document.getElementById('quote-gfx-own');

        formSaveSend?.addEventListener('change', (event) => {
            if (event.target.name === 'quote-graphics') this.renderQuoteGraphicSpec();
        });
        btnGfxFile?.addEventListener('click', () => {
            if (radioGfxOwn) radioGfxOwn.checked = true;
            this.renderQuoteGraphicSpec();
            inputGfxFile?.click();
        });
        inputGfxFile?.addEventListener('change', () => {
            const file = inputGfxFile.files?.[0];
            if (file && labelGfxFile) {
                labelGfxFile.textContent = file.name;
                labelGfxFile.removeAttribute('data-i18n');
            }
        });

        // Obsługa wysłania formularza kontaktowego
        formSaveSend?.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('quote-name')?.value.trim() || '';
            const company = document.getElementById('quote-company')?.value.trim() || '';
            const email = document.getElementById('quote-email')?.value.trim() || '';
            const phone = document.getElementById('quote-phone')?.value.trim() || '';
            const eventType = document.getElementById('quote-event-type')?.value || '';
            const guests = document.getElementById('quote-guests')?.value.trim() || '';
            const date = document.getElementById('quote-event-date')?.value || '';
            const days = document.getElementById('quote-days')?.value || '1';
            const location = document.getElementById('quote-location')?.value.trim() || '';
            const graphicsChoice = document.querySelector('input[name="quote-graphics"]:checked')?.value || 'standard';
            const graphicsFileName = inputGfxFile?.files?.[0]?.name || '';
            const services = Array.from(document.querySelectorAll('input[name="quote-services"]:checked')).map(cb => cb.value);
            const notes = document.getElementById('quote-notes')?.value.trim() || '';
            const marketingConsent = !!document.getElementById('quote-marketing-consent')?.checked;

            const stats = this.barBuilder.getStats();
            const ledSettings = this.ledManager.getSettings();
            const ledColor = ledSettings?.color || '#facb7d';

            const quotePayload = {
                client: { name, company, email, phone, eventType, guests, date, days, location, graphicsChoice, graphicsFileName, services, notes, marketingConsent },
                spec: {
                    totalFrontMeters: stats.totalFrontMeters.toFixed(1),
                    modulesCount: stats.BAR_STRAIGHT + stats.BAR_CORNER,
                    straightModules: stats.BAR_STRAIGHT,
                    cornerModules: stats.BAR_CORNER,
                    backShelves: stats.BACK_SHELF,
                    backFridges: stats.BACK_FRIDGE + stats.BACK_FRIDGE_SLIM,
                    ledColor: ledColor
                },
                projectData: this.currentExportedData,
                timestamp: new Date().toISOString()
            };

            // Zapisz kopię w pamięci przeglądarki
            try {
                localStorage.setItem('artbar_last_quote', JSON.stringify(quotePayload));
            } catch (_) {}

            // Przygotowanie linku mailto (zgodnego ze wszystkimi klientami pocztowymi)
            const mailtoHref = getTranslatedMailto({
                name,
                company,
                email,
                phone,
                eventType,
                guests,
                date,
                days,
                location,
                graphicsChoice,
                graphicsFileName,
                services,
                notes,
                stats,
                ledColor
            });

            const mailtoLink = document.getElementById('quote-mailto-link');
            if (mailtoLink) {
                mailtoLink.href = mailtoHref;
            }

            // Komunikacja z oknem rodzica (jeśli konfigurator jest osadzony w iframe na stronie głównej)
            if (window.parent && window.parent !== window) {
                try {
                    window.parent.postMessage({ type: 'ARTBAR_QUOTE_SUBMITTED', payload: quotePayload }, '*');
                } catch (_) {}
            }

            // Przełączenie na ekran potwierdzenia sukcesu
            formSaveSend.style.display = 'none';
            if (successScreen) successScreen.style.display = 'flex';
            this.showToast(t('toast_quote_submitted'));
        });
    }

    setActiveViewBtn(btn) {
        document.querySelectorAll('.editor-cameras button').forEach(button => {
            const active = button === btn;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    }

    cancelCameraAnimation() {
        cancelAnimationFrame(this.cameraAnimationFrame);
        this.cameraAnimationFrame = null;
    }

    animateCamera(targetOffset, targetLookAt) {
        const startTarget = this.controls.target.clone();
        const start = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(startTarget));
        const end = new THREE.Spherical().setFromVector3(targetOffset);
        const angleDelta = THREE.MathUtils.euclideanModulo(end.theta - start.theta + Math.PI, 2 * Math.PI) - Math.PI;
        const duration = 600;
        const startTime = performance.now();

        const anim = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1.0);
            const ease = 0.5 - Math.cos(progress * Math.PI) / 2; // InOutQuad

            this.controls.target.lerpVectors(startTarget, targetLookAt, ease);
            this.camera.position.setFromSphericalCoords(
                start.radius,
                THREE.MathUtils.lerp(start.phi, end.phi, ease),
                start.theta + angleDelta * ease
            ).add(this.controls.target);
            this.controls.update();

            this.requestRender();
            this.cameraAnimationFrame = progress < 1.0 ? requestAnimationFrame(anim) : null;
        };
        this.cameraAnimationFrame = requestAnimationFrame(anim);
    }

    updateUIStats(stats) {
        const unit = t('unit_pcs');
        // Panel podsumowania
        const sumStraight = document.getElementById('sum-straight');
        if (sumStraight) sumStraight.textContent = `${stats.BAR_STRAIGHT} ${unit}`;

        const sumCorners = document.getElementById('sum-corners');
        if (sumCorners) sumCorners.textContent = `${stats.BAR_CORNER} ${unit}`;

        const sumShelves = document.getElementById('sum-shelves');
        if (sumShelves) sumShelves.textContent = `${stats.BACK_SHELF} ${unit}`;

        const sumFridges = document.getElementById('sum-fridges');
        if (sumFridges) sumFridges.textContent = `${stats.BACK_FRIDGE} ${unit}`;

        const sumFridgesSlim = document.getElementById('sum-fridges-slim');
        if (sumFridgesSlim) sumFridgesSlim.textContent = `${stats.BACK_FRIDGE_SLIM || 0} ${unit}`;

        const sumTotalLength = document.getElementById('sum-total-length');
        if (sumTotalLength) sumTotalLength.textContent = `${stats.totalFrontMeters.toFixed(1)} m`;

        // Automatycznie zaktualizuj podział panoramy, kolory i grafiki modułów po każdej zmianie na scenie
        if (this.brandingManager && this.brandingManager.hasFrontOverrides()) {
            this.brandingManager.pruneModuleGraphics();
            this.brandingManager.updateFrontPanoramas();
        }
        this.renderPrintSpec();
        if (document.getElementById('modal-save-send')?.classList.contains('visible')) this.renderQuoteGraphicSpec();
        this.updateModuleGraphicUI();
        this.updateEmptyState();
        this.wizard?.updateStats(stats);
        this.requestRender({ shadows: true, lights: true });
    }

    // ── Wymiary grafik do druku (panel Podsumowanie) ─────────────────
    renderPrintSpec() {
        const el = document.getElementById('print-spec-content');
        if (!el || !this.brandingManager) return;
        try {
            this.printSpec = computePrintSpec(this.brandingManager);
            el.innerHTML = renderPrintSpecHTML(this.printSpec, this.currentLang);
        } catch (err) {
            console.warn('Nie udało się policzyć wymiarów grafik:', err);
        }
    }

    renderPanoramaGraphicSpec() {
        const el = document.getElementById('panorama-graphic-spec');
        if (!el || !this.printSpec) return;
        const mod = this.barBuilder.selectedModule;
        el.hidden = !this.commonLook && !mod;
        if (el.hidden) return;
        const moduleIds = this.commonLook ? null : new Set(this.barBuilder.getGroupMembers(mod).map(m => m.id));
        el.innerHTML = renderPanoramaGraphicSpecHTML(this.printSpec, this.currentLang, {
            moduleIds, mode: this.brandingManager.backgroundMode
        });
    }

    renderQuoteGraphicSpec() {
        const el = document.getElementById('quote-graphic-spec');
        if (!el || !this.printSpec) return;
        el.hidden = !document.getElementById('quote-gfx-own')?.checked;
        if (el.hidden) return;

        const selected = this.barBuilder.selectedModule;
        const moduleIds = selected ? new Set(this.barBuilder.getGroupMembers(selected).map(m => m.id)) : null;
        const en = this.currentLang === 'en';
        const heading = selected
            ? (en ? 'Artwork for the selected layout' : 'Grafiki dla zaznaczonego układu')
            : (en ? 'Artwork for the full project' : 'Grafiki dla całego projektu');
        el.innerHTML = `<p class="quote-graphic-spec-title">${heading}</p>${renderPanoramaGraphicSpecHTML(
            this.printSpec, this.currentLang, { moduleIds, showPreviewNote: false }
        )}`;
    }

    /** Duży napis na pustej scenie (znika, gdy jest moduł albo układ czeka na postawienie). */
    updateEmptyState() {
        const el = document.getElementById('scene-empty');
        if (!el || !this.barBuilder) return;
        const empty = this.barBuilder.modules.length === 0 && !this.barBuilder.ghostModule;
        el.classList.toggle('is-visible', empty);
        this.wizard?.refreshCoach?.();
    }

    getActivePropertyScope() {
        const sel = this.barBuilder?.selectedModule;
        if (!sel) {
            return { mode: 'all', groupId: null, subgroup: null, moduleData: null, targets: this.barBuilder?.modules || [] };
        }
        const mode = this.barBuilder.selectionMode || 'single';
        const groupId = this.barBuilder.ensureGroupId(sel);
        const subgroup = mode === 'subgroup' ? this.barBuilder.getSubgroupTypeFor(sel) : null;
        const targets = this.barBuilder.getSelectedMoveTargets();
        return { mode, groupId, subgroup, moduleData: sel, targets };
    }

    updateModuleGraphicUI() {
        this.syncPropertiesUI();
    }

    openMobilePropSheet(mode) {
        if (!mode) return;
        document.body.dataset.mobileSheet = mode;
        const backdrop = document.getElementById('mobile-prop-backdrop');
        if (backdrop) backdrop.hidden = false;
        const titleEl = document.querySelector('#panel-properties .prop-title');
        if (titleEl) {
            if (mode === 'graphics') titleEl.textContent = t('radial_graphic') || 'Grafika i fronty';
            else if (mode === 'led') titleEl.textContent = t('led_panel_title') || 'Podświetlenie LED';
            else if (mode === 'scene') titleEl.textContent = t('scene_panel_title') || 'Scena i światło';
        }
        if (mode === 'scene') {
            const acc = document.getElementById('prop-section-scene');
            if (acc) {
                acc.hidden = false;
                acc.open = true;
            }
        }
        this.syncPropertiesUI();
        this.tour?.refreshSpot?.();
    }

    closeMobilePropSheet() {
        if (!document.body.dataset.mobileSheet) return;
        delete document.body.dataset.mobileSheet;
        const backdrop = document.getElementById('mobile-prop-backdrop');
        if (backdrop) backdrop.hidden = true;
        const titleEl = document.querySelector('#panel-properties .prop-title');
        if (titleEl) titleEl.textContent = 'Właściwości';
        this.tour?.refreshSpot?.();
    }

    syncPropertiesUI() {
        const bb = this.barBuilder;
        const bm = this.brandingManager;
        const lm = this.ledManager;
        if (!bb || !bm || !lm) return;

        const scope = this.getActivePropertyScope();
        const mod = scope.moduleData;
        const mobGfxBtn = document.getElementById('radial-btn-mobile-graphic');
        if (mobGfxBtn) {
            const hideGfx = scope.mode === 'single' && mod && !bm.canHoldModuleGraphic(mod);
            mobGfxBtn.style.display = hideGfx ? 'none' : '';
        }

        // 1. Nagłówek i zakres zaznaczenia (pusty/nieaktywny gdy nic nie wybrano)
        const panelEl = document.getElementById('panel-properties');
        const emptyStateEl = document.getElementById('prop-empty-state');
        const scopeBoxEl = document.getElementById('prop-scope-box');
        const gfxSection = document.getElementById('prop-section-graphics');
        const logoSection = document.getElementById('prop-section-logo');
        const ledSection = document.getElementById('prop-section-led');
        const sceneSection = document.getElementById('prop-section-scene');
        const subEl = document.getElementById('prop-selection-sub');
        const titleEl = document.getElementById('prop-scope-title');
        const levelHint = document.getElementById('prop-level-hint');
        const scopeResetBtn = document.getElementById('btn-prop-scope-reset');

        const isEmpty = !mod;
        panelEl?.classList.toggle('is-empty', isEmpty);
        if (emptyStateEl) emptyStateEl.hidden = !isEmpty;
        if (scopeBoxEl) scopeBoxEl.hidden = isEmpty;

        if (isEmpty) {
            if (subEl) subEl.textContent = t('prop_empty_title') || 'Brak zaznaczenia';
            if (levelHint) levelHint.hidden = true;
            if (gfxSection) gfxSection.hidden = true;
            if (logoSection) logoSection.hidden = true;
            if (ledSection) ledSection.hidden = true;
            if (sceneSection) sceneSection.hidden = !sceneSection.open;
            return;
        }

        if (ledSection) ledSection.hidden = false;
        if (sceneSection) sceneSection.hidden = false;

        const members = bb.getGroupMembers(mod);
        const subType = bb.getSubgroupTypeFor(mod);
        const subMembers = bb.getSubgroupMembers(mod);
        const hasDistinctSubgroup = members.length > 1 && subMembers.length > 1 && subMembers.length < members.length;

        let scopeText = '';
        let subText = '';
        let hintText = '';

        if (scope.mode === 'group') {
            scopeText = `Cały moduł (${members.length} elem.)`;
            subText = hasDistinctSubgroup ? '2. kliknięcie zaznaczy podgrupę' : 'Zaznaczony układ';
            hintText = hasDistinctSubgroup
                ? `Kolejne kliknięcie zaznaczy tylko ${subType === 'bars' ? 'bary' : 'zaplecze'}.`
                : 'Kolejne kliknięcie zaznaczy pojedynczy element.';
        } else if (scope.mode === 'subgroup') {
            scopeText = subType === 'bars'
                ? `Tylko bary (${scope.targets.length} elem.)`
                : `Tylko zaplecze (${scope.targets.length} elem.)`;
            subText = '3. kliknięcie przejdzie do 1 obiektu';
            hintText = 'Zmiany grafiki i LED dotyczą teraz tylko wybranej podgrupy.';
        } else {
            scopeText = `${this.getModuleLabel(mod.modelKey)} (1 elem.)`;
            subText = members.length > 1 ? 'Pojedynczy element z modułu' : 'Pojedynczy element';
            hintText = 'Zmiany dotyczą wyłącznie tego jednego elementu.';
        }

        if (subEl) subEl.textContent = subText;
        if (titleEl) titleEl.textContent = scopeText;
        if (levelHint) {
            levelHint.textContent = hintText;
            levelHint.hidden = !hintText;
        }

        // 2. Grafika i fronty
        const gState = bm.getScopeState(scope);
        const noFrontSingle = scope.mode === 'single' && mod && !bm.canHoldModuleGraphic(mod);
        if (gfxSection) gfxSection.hidden = !!noFrontSingle;
        const cornerSides = document.getElementById('prop-corner-sides');
        const singleCorner = scope.mode === 'single' && mod.modelKey.startsWith('BAR_CORNER');
        const uploadGraphic = document.getElementById('btn-prop-upload-graphic');
        if (uploadGraphic) {
            uploadGraphic.textContent = t(singleCorner ? 'corner_graphic_upload_both' : 'corner_graphic_upload_default');
        }
        if (cornerSides) {
            cornerSides.hidden = !singleCorner;
            if (singleCorner) {
                cornerSides.querySelectorAll('[data-corner-side]').forEach(row => {
                    const side = Number(row.dataset.cornerSide);
                    const { source, graphic } = bm.getCornerSideState(mod, side);
                    row.querySelector('[data-corner-status]').textContent = t(`corner_graphic_status_${source}`, {
                        name: graphic?.name || t('module_own_graphic_custom')
                    });
                    const reset = row.querySelector('[data-corner-reset]');
                    reset.hidden = source !== 'own';
                    reset.setAttribute('aria-label', t('corner_graphic_reset_side', { n: side + 1 }));
                });
            }
        }

        const thumbEl = document.getElementById('prop-catalog-thumb');
        const swatchEl = document.getElementById('prop-catalog-swatch');
        const labelEl = document.getElementById('prop-catalog-label');
        const presetObj = gState.presetId ? PANORAMA_PRESETS.find(p => p.id === gState.presetId) : null;

        if (gState.isBackgroundEnabled && (gState.url || presetObj)) {
            const thumbSrc = presetObj ? `grafiki/thumbs/${presetObj.id}.webp` : gState.url;
            if (thumbEl) { thumbEl.src = thumbSrc; thumbEl.hidden = false; }
            if (swatchEl) swatchEl.hidden = true;
            if (labelEl) labelEl.textContent = presetObj ? presetObj.name : (gState.name || 'Własna grafika');
        } else {
            if (thumbEl) { thumbEl.hidden = true; thumbEl.removeAttribute('src'); }
            if (swatchEl) {
                swatchEl.style.background = gState.solidColor || '#141414';
                swatchEl.hidden = false;
            }
            if (labelEl) labelEl.textContent = gState.solidColor ? `Kolor: ${gState.solidColor.toUpperCase()}` : 'Czarny front basic (domyślny)';
        }

        // Katalog modal: podświetl aktywny wzór i pokaż cel edycji
        const catalogSub = document.getElementById('catalog-modal-sub');
        if (catalogSub) catalogSub.textContent = `Zastosuj do: ${titleEl?.textContent || 'Wszystkie moduły'}`;
        document.querySelectorAll('#modal-catalog .panorama-card').forEach(c => {
            c.classList.toggle('active', !!(gState.presetId && c.dataset.preset === gState.presetId));
        });

        // Wgrane grafiki: zostają pod ręką także po zmianie na kolor jednolity lub wzór z katalogu
        const upBlock = document.getElementById('prop-uploaded-block');
        const upList = document.getElementById('prop-uploaded-list');
        const uploads = bm.uploadedGraphics || [];
        if (upBlock && upList) {
            upBlock.hidden = uploads.length === 0;
            const sig = uploads.map(u => u.dataUrl.length + u.name).join('|');
            if (upList.dataset.sig !== sig) {
                upList.dataset.sig = sig;
                upList.textContent = '';
                uploads.forEach((u, i) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'prop-uploaded-chip';
                    b.dataset.idx = String(i);
                    b.title = u.name;
                    b.setAttribute('aria-label', 'Użyj wgranej grafiki: ' + u.name);
                    const img = document.createElement('img');
                    img.src = u.dataUrl;
                    img.alt = '';
                    b.appendChild(img);
                    upList.appendChild(b);
                });
            }
            upList.querySelectorAll('.prop-uploaded-chip').forEach((b, i) => {
                const isActive = !!(gState.isBackgroundEnabled && !gState.presetId && uploads[i] && gState.url === uploads[i].dataUrl);
                b.classList.toggle('active', isActive);
            });
        }

        // Kolory jednolite
        const activeColor = (!gState.isBackgroundEnabled ? (gState.solidColor || '') : '').toLowerCase();
        document.querySelectorAll('#prop-solid-chips .solid-chip').forEach(chip => {
            chip.classList.toggle('active', !gState.isBackgroundEnabled && (chip.dataset.color || '').toLowerCase() === activeColor);
        });
        const solidPicker = document.getElementById('prop-solid-custom');
        if (solidPicker && gState.solidColor) solidPicker.value = gState.solidColor;

        // Kontrola trybu panoramy (tylko poza pojedynczym elementem, gdy włączona grafika)
        const panoControls = document.getElementById('prop-pano-controls');
        const showPanoCtrl = scope.mode !== 'single' && !!gState.isBackgroundEnabled;
        if (panoControls) {
            panoControls.hidden = !showPanoCtrl;
            if (showPanoCtrl) {
                const isChain = (gState.backgroundMode || 'chain') === 'chain';
                document.getElementById('btn-prop-mode-chain')?.classList.toggle('active', isChain);
                document.getElementById('btn-prop-mode-repeat')?.classList.toggle('active', !isChain);
                const spanRow = document.getElementById('prop-span-row');
                if (spanRow) spanRow.hidden = !isChain;
                const spanSlider = document.getElementById('slider-prop-span');
                const spanVal = document.getElementById('val-prop-span');
                if (spanSlider) spanSlider.value = gState.spanModules || 5;
                if (spanVal) spanVal.textContent = formatBarSpan(gState.spanModules || 5);
            }
        }
        this.renderPanoramaGraphicSpec();

        // 3. Logotyp na barze (widoczny dla całości, grupy lub podgrupy barów / pojedynczego BAR_STRAIGHT)
        if (logoSection) {
            const hasBarsInScope = !mod || scope.mode === 'group' ||
                (scope.mode === 'subgroup' && scope.subgroup === 'bars') ||
                (scope.mode === 'single' && mod.modelKey === 'BAR_STRAIGHT');
            logoSection.hidden = !hasBarsInScope;
        }
        const btnResetLogo = document.getElementById('btn-reset-branding');
        if (btnResetLogo) btnResetLogo.hidden = !bm.currentDataUrl;

        // 4. Podświetlenie LED wg aktywnego zakresu
        const ledCfg = lm.getEffectiveCfgForScope(scope) || { isEnabled: true, color: '#FACB7D', intensity: 2.5, shelfLedEnabled: true };
        const ledHasOverride = lm.hasScopeOverride(scope);
        const ledToggle = document.getElementById('led-enable-toggle');
        if (ledToggle) ledToggle.checked = !!ledCfg.isEnabled;

        const ledSlider = document.getElementById('slider-led-intensity');
        const valLed = document.getElementById('val-led-intensity');
        if (ledSlider) ledSlider.value = ledCfg.intensity;
        if (valLed) valLed.textContent = Number(ledCfg.intensity).toFixed(1);

        const ledPicker = document.getElementById('led-color-custom');
        if (ledPicker && ledCfg.color) ledPicker.value = ledCfg.color;
        document.querySelectorAll('#prop-led-chips .led-chip').forEach(chip => {
            chip.classList.toggle('active', (chip.dataset.color || '').toLowerCase() === (ledCfg.color || '').toLowerCase());
        });

        const shelvesRow = document.getElementById('prop-led-shelves-row');
        const hasBackInScope = !mod || scope.mode === 'group' ||
            (scope.mode === 'subgroup' && scope.subgroup === 'back') ||
            (scope.mode === 'single' && mod.modelKey === 'BACK_SHELF');
        if (shelvesRow) shelvesRow.hidden = !hasBackInScope;
        const shelvesChk = document.getElementById('led-shelves-toggle');
        if (shelvesChk) shelvesChk.checked = ledCfg.shelfLedEnabled !== false;

        document.getElementById('btn-led-off-invisible')?.classList.toggle('active', lm.offAppearance !== 'black');
        document.getElementById('btn-led-off-black')?.classList.toggle('active', lm.offAppearance === 'black');
        const ledResetBtn = document.getElementById('btn-led-scope-reset');
        if (ledResetBtn) ledResetBtn.hidden = !ledHasOverride;

        if (scopeResetBtn) {
            scopeResetBtn.hidden = !(gState.hasOverride || ledHasOverride);
        }
    }

    // ── Rysunek techniczny ───────────────────────────────────────────
    openTechDrawing(trigger) {
        const modal = document.getElementById('modal-tech-drawing');
        const container = document.getElementById('tech-drawing-container');
        if (!modal || !container) return;
        const svg = buildTechDrawingSVG(this.barBuilder, this.brandingManager, this.currentLang);
        this.lastTechDrawingSvg = svg;
        container.innerHTML = svg || `<div class="print-spec-empty">${t('tech_empty')}</div>`;
        const printBtn = document.getElementById('btn-tech-drawing-print');
        if (printBtn) printBtn.disabled = !svg;
        this.techDrawingTrigger = trigger;
        modal.classList.add('visible');
        document.getElementById('btn-close-tech-drawing').focus();
    }

    closeTechDrawing() {
        document.getElementById('modal-tech-drawing').classList.remove('visible');
        this.techDrawingTrigger?.focus();
        this.techDrawingTrigger = null;
    }

    showToast(message) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }

    onResize() {
        const aspect = window.innerWidth / window.innerHeight;
        this.perspCamera.aspect = aspect;
        this.perspCamera.updateProjectionMatrix();
        this.updateOrthoFrustum();
        const isMobileOrTouch = window.innerWidth <= 900 || window.matchMedia?.('(pointer: coarse)')?.matches;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileOrTouch ? 1.5 : 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        if (this.barBuilder?.ghostModule) {
            this.updateTouchPlacement(true);
        }
        this.requestRender();
    }

    updateRadialMenuPosition() {
        const menu = document.getElementById('radial-action-menu');
        if (!menu) return;

        if (!this.barBuilder.selectedModule) {
            if (menu.classList.contains('visible')) {
                menu.classList.remove('visible');
            }
            return;
        }

        const anchor = this.barBuilder.getSelectedModuleAnchor();
        if (!anchor) {
            menu.classList.remove('visible');
            return;
        }

        const projected = anchor.clone().project(this.camera);

        // Jeśli punkt znajduje się za płaszczyzną kamery (niewidoczny), ukryj
        if (projected.z > 1.0) {
            menu.classList.remove('visible');
            return;
        }

        const rawX = (projected.x * 0.5 + 0.5) * window.innerWidth;
        const rawY = (-(projected.y * 0.5) + 0.5) * window.innerHeight;

        // Marginesy ekranowe dostosowane do rozmiaru wyświetlacza (smartfon vs desktop)
        const isMobile = this.isCompactViewport();
        const marginX = isMobile ? 160 : 155;
        const marginTop = isMobile ? 156 : 150;
        const marginBottom = isMobile ? 75 : 85;

        const screenX = Math.max(marginX, Math.min(window.innerWidth - marginX, rawX));
        const screenY = Math.max(marginTop, Math.min(window.innerHeight - marginBottom, rawY));

        menu.style.left = `${screenX}px`;
        menu.style.top = `${screenY}px`;
        if (!menu.classList.contains('visible')) {
            menu.classList.add('visible');
        }
    }

    hideRadialMenu() {
        const menu = document.getElementById('radial-action-menu');
        if (menu) menu.classList.remove('visible');
    }


    requestRender({ shadows = false, lights = false } = {}) {
        if (shadows) this._dirtyShadows = true;
        if (lights) this._dirtyLights = true;
        if (document.hidden || this._renderQueued) return;
        this._renderQueued = true;
        this._rafId = requestAnimationFrame(() => this.renderFrame());
    }

    renderFrame() {
        this._renderQueued = false;
        this._rafId = null;
        if (document.hidden) return;

        this._inRenderFrame = true;
        const controlsMoved = this.controls ? this.controls.update() : false;
        this._inRenderFrame = false;

        if (this._dirtyLights && this.ledManager) {
            this._dirtyLights = false;
            this.ledManager.updateLightPool();
        }
        if (this._dirtyShadows && this.renderer?.shadowMap) {
            this._dirtyShadows = false;
            this.renderer.shadowMap.needsUpdate = true;
        }
        this.updateRadialMenuPosition();
        if (this.barBuilder?.moveGizmo?.visible) this.barBuilder.updateMoveGizmo(this.camera);
        this.renderer.render(this.scene, this.camera);

        if (controlsMoved) {
            this.requestRender();
        }
    }

    animate() {
        this.requestRender({ shadows: true, lights: true });
    }
}

// Bezpieczne uruchomienie aplikacji (działa natychmiast, nawet jeśli DOMContentLoaded już minął)
function startApp() {
    if (!window.app) {
        console.log('[ARTBAR] Inicjalizacja ArtbarApp...');
        window.app = new ArtbarApp();
        window.showToast = (msg) => window.app.showToast(msg);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}
