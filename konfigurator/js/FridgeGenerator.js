import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Generator zoptymalizowanych modeli lodówek barowych Artbar (podwójnej i Slim).
 * Łączy statyczne bryły według materiału i zastępuje kosztowną transmisję szkła
 * lekkim szkłem odbiciowym MeshStandardMaterial, redukując liczbę draw calls do 5.
 */
export class FridgeGenerator {
    static _createTranslatedBox(w, h, d, x, y, z) {
        const geom = new THREE.BoxGeometry(w, h, d);
        geom.translate(x, y, z);
        return geom;
    }

    static _mergeGroup(geoms, material, { castShadow = false, receiveShadow = false } = {}) {
        const merged = mergeGeometries(geoms, false);
        for (const g of geoms) g.dispose();
        const mesh = new THREE.Mesh(merged, material);
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        return mesh;
    }

    static _buildFridge({ name, width, doubleDoors }) {
        const fridgeGroup = new THREE.Group();
        fridgeGroup.name = name;

        const height = 2.15;
        const depth = 0.65;
        const wallThickness = 0.04;

        // Współdzielone materiały (statyczne dla szablonu modelu)
        const blackMetalMat = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.35,
            metalness: 0.8
        });

        const chromeMat = new THREE.MeshStandardMaterial({
            color: 0xd0d0d0,
            roughness: 0.15,
            metalness: 0.95
        });

        const shelfMat = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            roughness: 0.3,
            metalness: 0.8
        });

        // Lekki materiał szkła bez dodatkowego przebiegu transmission render-target
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0xdff4ff,
            transparent: true,
            opacity: 0.22,
            roughness: 0.08,
            metalness: 0.9,
            depthWrite: false
        });

        const ledLightMat = new THREE.MeshBasicMaterial({
            color: 0xdff4ff
        });

        // 1. Obudowa zewnętrzna + ramy drzwi (jeden scalony mesh rzucający cień)
        const metalGeoms = [
            this._createTranslatedBox(width, height, wallThickness, 0, height / 2, -depth / 2 + wallThickness / 2),
            this._createTranslatedBox(wallThickness, height, depth, -width / 2 + wallThickness / 2, height / 2, 0),
            this._createTranslatedBox(wallThickness, height, depth, width / 2 - wallThickness / 2, height / 2, 0),
            this._createTranslatedBox(width, 0.18, depth, 0, height - 0.09, 0),
            this._createTranslatedBox(width, 0.14, depth, 0, 0.07, 0)
        ];

        // 2. Wnętrze i półki
        const shelfCount = 4;
        const interiorBottom = 0.15;
        const interiorTop = height - 0.20;
        const stepY = (interiorTop - interiorBottom) / (shelfCount + 1);

        const ledStripGeom = this._createTranslatedBox(width - 0.1, 0.02, 0.04, 0, interiorTop - 0.01, 0);
        const ledStrip = new THREE.Mesh(ledStripGeom, ledLightMat);
        ledStrip.castShadow = false;
        ledStrip.receiveShadow = false;
        fridgeGroup.add(ledStrip);

        const shelfGeoms = [];
        for (let i = 1; i <= shelfCount; i++) {
            const shelfY = interiorBottom + i * stepY;
            shelfGeoms.push(
                this._createTranslatedBox(
                    width - wallThickness * 2 - 0.02,
                    0.015,
                    depth - wallThickness - 0.06,
                    0,
                    shelfY,
                    0.01
                )
            );
        }
        fridgeGroup.add(this._mergeGroup(shelfGeoms, shelfMat, { castShadow: false, receiveShadow: true }));

        // 3. Drzwi przeszklone (jedno- lub dwuskrzydłowe)
        const doorWidth = doubleDoors ? (width - 0.02) / 2 : width - 0.02;
        const doorHeight = height - 0.32;
        const doorY = 0.14 + doorHeight / 2;
        const doorZ = depth / 2 - 0.01;
        const frameThickness = 0.035;
        const paneInset = doubleDoors ? frameThickness * 1.5 : frameThickness * 2;
        const doorOffsets = doubleDoors ? [-1, 1] : [0];

        const glassGeoms = [];
        const handleGeoms = [];

        for (const side of doorOffsets) {
            const doorCenterX = doubleDoors ? side * (doorWidth / 2) : 0;

            glassGeoms.push(
                this._createTranslatedBox(
                    doorWidth - paneInset,
                    doorHeight - paneInset,
                    0.012,
                    doorCenterX,
                    doorY,
                    doorZ
                )
            );

            metalGeoms.push(
                this._createTranslatedBox(doorWidth, frameThickness, 0.025, doorCenterX, doorY + doorHeight / 2 - frameThickness / 2, doorZ),
                this._createTranslatedBox(doorWidth, frameThickness, 0.025, doorCenterX, doorY - doorHeight / 2 + frameThickness / 2, doorZ),
                this._createTranslatedBox(frameThickness, doorHeight, 0.025, doorCenterX - doorWidth / 2 + frameThickness / 2, doorY, doorZ),
                this._createTranslatedBox(frameThickness, doorHeight, 0.025, doorCenterX + doorWidth / 2 - frameThickness / 2, doorY, doorZ)
            );

            const handleGeom = new THREE.CylinderGeometry(0.01, 0.01, 0.45, 12);
            const handleX = doubleDoors
                ? (side < 0 ? doorCenterX + doorWidth / 2 - 0.04 : doorCenterX - doorWidth / 2 + 0.04)
                : doorWidth / 2 - 0.05;
            handleGeom.translate(handleX, doorY, doorZ + 0.03);
            handleGeoms.push(handleGeom);
        }

        fridgeGroup.add(this._mergeGroup(metalGeoms, blackMetalMat, { castShadow: true, receiveShadow: true }));
        fridgeGroup.add(this._mergeGroup(glassGeoms, glassMat, { castShadow: false, receiveShadow: false }));
        fridgeGroup.add(this._mergeGroup(handleGeoms, chromeMat, { castShadow: false, receiveShadow: true }));

        return fridgeGroup;
    }

    /**
     * Generator fotorealistycznego modelu dwudrzwiowej lodówki barowej Artbar.
     * Zgodny ze wzorami z renderów (czarna obudowa, przeszklone drzwi, podświetlenie, półki z napojami).
     */
    static createFridgeModel() {
        return this._buildFridge({
            name: 'FridgeRoot',
            width: 1.0,
            doubleDoors: true
        });
    }

    /**
     * Generator fotorealistycznego modelu jednodrzwiowej lodówki barowej (połowa szerokości - 0.5m).
     */
    static createSingleFridgeModel() {
        return this._buildFridge({
            name: 'SingleFridgeRoot',
            width: 0.5,
            doubleDoors: false
        });
    }
}
