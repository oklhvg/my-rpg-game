// ============================================================================
// ECLIPSE OF THE ABYSS - DARK FANTASY RPG
// scene3d.js: Realistic Three.js 3D WebGL Battle Arena Engine (PBR Edition)
// Features:
// - Procedural Canvas PBR Textures (Diffuse + Bump + Roughness + Glowing Runes)
// - ACES Filmic Tone Mapping, Hemisphere Lighting & Flickering Torchlights
// - 5 Realistic Dark Fantasy Biomes with Atmosphere, Braziers & Depth Props
// - Articulated Dark Knight 3D Hero (Helm Plume, Pauldrons, Cape, Rune Blade)
// - Multi-part Procedural 3D Monsters & Bosses with Wings, Limbs & Orbiting Runes
// - V4 / Awakening 3D Wings, Energy Pillars & Spinning Rune Circles
// - Slash Arcs, Ground Shockwaves, Hit Sparks, Crit Camera Zoom & Shake
// ============================================================================

class Arena3DEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.ready = false;

        this.scene = null;
        this.camera = null;
        this.renderer = null;

        this.zoneGroup = null;
        this.torchLights = [];
        this.torchFlames = [];
        this.floatingRunes = [];

        this.heroGroup = null;
        this.heroTorsoGroup = null;
        this.heroWeaponGroup = null;
        this.heroWeaponMat = null;
        this.heroWeaponCoreMat = null;
        this.heroCapeSegments = [];
        this.heroEyesMat = null;
        this.heroPlumeMat = null;
        this.heroAuraGroup = null;
        this.heroWingsGroup = null;
        this.heroAuraLight = null;

        this.enemyGroup = null;
        this.enemyBody = null;
        this.enemyWings = [];
        this.enemyLimbs = [];
        this.enemyBossRing = null;
        this.enemyOrbitRunes = [];
        this.enemyMats = [];

        this.particles = null;
        this.particleData = [];
        this.fxList = [];

        this.currentZoneId = null;
        this.currentEnemyId = null;
        this.currentHeroColor = 0x60a5fa;
        this.heroTier = 1;
        this.awakeningActive = false;

        // Animation timers
        this.clockTime = 0;
        this.heroAttackAnim = 0;
        this.heroAttackCombo = 0;
        this.heroHitAnim = 0;
        this.enemyHitAnim = 0;
        this.enemyAttackAnim = 0;
        this.camShake = 0;
        this.camZoomBoost = 0;

        // Camera orbit controls
        this.orbitYaw = 0;
        this.orbitPitch = 0.25;
        this.orbitDist = 9.0;
        this.isDragging = false;
        this.dragMoved = false;
        this.lastPointerX = 0;
        this.lastPointerY = 0;

        this.textureCache = {};

        this.zoneThemes = {
            cursed_forest: {
                bg: 0x07120c, fog: 0x0b1c12, fogDensity: 0.048,
                groundHex: "#192d21", veinHex: "#2e5e3d", accent: 0x4ade80,
                hemiSky: 0x4e8c68, hemiGround: 0x0a140d, dirLight: 0xa6f4c5,
                torchColor: 0x4ade80, particleColor: 0x6ee7b7, propType: "forest",
                roughness: 0.88, metalness: 0.08
            },
            infernal_cavern: {
                bg: 0x160504, fog: 0x240806, fogDensity: 0.044,
                groundHex: "#221210", veinHex: "#ff5500", accent: 0xf97316,
                hemiSky: 0x8a3a22, hemiGround: 0x120504, dirLight: 0xffab73,
                torchColor: 0xff6a1a, particleColor: 0xfb923c, propType: "cavern",
                roughness: 0.72, metalness: 0.22
            },
            frost_valley: {
                bg: 0x071322, fog: 0x0c1f36, fogDensity: 0.042,
                groundHex: "#1e3a59", veinHex: "#bae6fd", accent: 0x38bdf8,
                hemiSky: 0x7cb9e8, hemiGround: 0x091626, dirLight: 0xd4f1ff,
                torchColor: 0x38bdf8, particleColor: 0xe0f2fe, propType: "frost",
                roughness: 0.24, metalness: 0.48
            },
            ancient_temple: {
                bg: 0x11091b, fog: 0x1b0f29, fogDensity: 0.045,
                groundHex: "#261b36", veinHex: "#a855f7", accent: 0xc084fc,
                hemiSky: 0x865eb3, hemiGround: 0x10081a, dirLight: 0xe2c4ff,
                torchColor: 0xc084fc, particleColor: 0xd8b4fe, propType: "temple",
                roughness: 0.58, metalness: 0.28
            },
            demon_realm: {
                bg: 0x100207, fog: 0x1e040e, fogDensity: 0.042,
                groundHex: "#240812", veinHex: "#e11d48", accent: 0xf43f5e,
                hemiSky: 0x992544, hemiGround: 0x0d0105, dirLight: 0xff7594,
                torchColor: 0xf43f5e, particleColor: 0xfb7185, propType: "demon",
                roughness: 0.48, metalness: 0.35
            }
        };

        this.init();
    }

    // ------------------------------------------------------------------------
    // PROCEDURAL PBR TEXTURE GENERATORS (NO EXTERNAL IMAGE FILES)
    // ------------------------------------------------------------------------
    createGroundTextures(theme) {
        const key = theme.propType;
        if (this.textureCache[key]) return this.textureCache[key];

        const size = 512;
        const diffCanvas = document.createElement("canvas");
        diffCanvas.width = diffCanvas.height = size;
        const dCtx = diffCanvas.getContext("2d");

        const bumpCanvas = document.createElement("canvas");
        bumpCanvas.width = bumpCanvas.height = size;
        const bCtx = bumpCanvas.getContext("2d");

        // Base fill
        dCtx.fillStyle = theme.groundHex;
        dCtx.fillRect(0, 0, size, size);
        bCtx.fillStyle = "#808080";
        bCtx.fillRect(0, 0, size, size);

        // Layered stone / terrain noise
        for (let i = 0; i < 420; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const r = 8 + Math.random() * 28;
            const alpha = 0.04 + Math.random() * 0.08;
            const bright = Math.random() > 0.5;
            dCtx.fillStyle = bright ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.4})`;
            dCtx.beginPath();
            dCtx.arc(x, y, r, 0, Math.PI * 2);
            dCtx.fill();

            bCtx.fillStyle = bright ? "rgba(210,210,210,0.12)" : "rgba(40,40,40,0.15)";
            bCtx.beginPath();
            bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
            bCtx.fill();
        }

        // Temple tiles
        if (theme.propType === "temple") {
            dCtx.strokeStyle = "rgba(0,0,0,0.45)";
            dCtx.lineWidth = 4;
            bCtx.strokeStyle = "#111111";
            bCtx.lineWidth = 5;
            const step = 64;
            for (let g = 0; g <= size; g += step) {
                dCtx.beginPath(); dCtx.moveTo(g, 0); dCtx.lineTo(g, size); dCtx.stroke();
                dCtx.beginPath(); dCtx.moveTo(0, g); dCtx.lineTo(size, g); dCtx.stroke();
                bCtx.beginPath(); bCtx.moveTo(g, 0); bCtx.lineTo(g, size); bCtx.stroke();
                bCtx.beginPath(); bCtx.moveTo(0, g); bCtx.lineTo(size, g); bCtx.stroke();
            }
        }

        // Cracks & glowing veins (magma / frost / arcane / blood)
        for (let c = 0; c < 18; c++) {
            let cx = Math.random() * size;
            let cy = Math.random() * size;
            dCtx.strokeStyle = theme.veinHex;
            dCtx.lineWidth = theme.propType === "cavern" ? 2.8 : 1.8;
            dCtx.globalAlpha = theme.propType === "cavern" || theme.propType === "demon" ? 0.72 : 0.42;
            dCtx.beginPath();
            dCtx.moveTo(cx, cy);

            bCtx.strokeStyle = "#222222";
            bCtx.lineWidth = 3.2;
            bCtx.beginPath();
            bCtx.moveTo(cx, cy);

            for (let s = 0; s < 6; s++) {
                cx += (Math.random() - 0.5) * 70;
                cy += (Math.random() - 0.5) * 70;
                dCtx.lineTo(cx, cy);
                bCtx.lineTo(cx, cy);
            }
            dCtx.stroke();
            bCtx.stroke();
            dCtx.globalAlpha = 1.0;
        }

        const map = new THREE.CanvasTexture(diffCanvas);
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.repeat.set(3, 3);

        const bumpMap = new THREE.CanvasTexture(bumpCanvas);
        bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
        bumpMap.repeat.set(3, 3);

        this.textureCache[key] = { map, bumpMap };
        return this.textureCache[key];
    }

    createRuneCircleTexture(accentHex) {
        const size = 512;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d");
        const c = size / 2;

        ctx.clearRect(0, 0, size, size);
        ctx.strokeStyle = accentHex;
        ctx.fillStyle = accentHex;
        ctx.shadowColor = accentHex;
        ctx.shadowBlur = 14;

        // Outer concentric rings
        [235, 212, 162, 148, 86].forEach((r, idx) => {
            ctx.lineWidth = idx % 2 === 0 ? 4 : 2;
            ctx.beginPath();
            ctx.arc(c, c, r, 0, Math.PI * 2);
            ctx.stroke();
        });

        // Sacred 8-point geometric star
        ctx.lineWidth = 2.5;
        for (let pass = 0; pass < 2; pass++) {
            ctx.beginPath();
            for (let i = 0; i <= 4; i++) {
                const a = (i / 4) * Math.PI * 2 + (pass * Math.PI) / 4;
                const x = c + Math.cos(a) * 148;
                const y = c + Math.sin(a) * 148;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        // Rune tick marks around outer band
        for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            ctx.lineWidth = i % 3 === 0 ? 4 : 2;
            ctx.beginPath();
            ctx.moveTo(c + Math.cos(a) * 214, c + Math.sin(a) * 214);
            ctx.lineTo(c + Math.cos(a) * 234, c + Math.sin(a) * 234);
            ctx.stroke();
        }

        return new THREE.CanvasTexture(canvas);
    }

    createArmorTexture() {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#2c2e3f";
        ctx.fillRect(0, 0, size, size);

        // Brushed steel horizontal lines
        for (let y = 0; y < size; y += 2) {
            const alpha = Math.random() * 0.08;
            ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
            ctx.fillRect(0, y, size, 1);
        }
        // Subtle battle scratches
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.lineWidth = 1;
        for (let s = 0; s < 24; s++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 18);
            ctx.stroke();
        }
        return new THREE.CanvasTexture(canvas);
    }

    // ------------------------------------------------------------------------
    // INITIALIZATION
    // ------------------------------------------------------------------------
    init() {
        if (!this.container || typeof THREE === "undefined") {
            console.warn("Three.js not loaded — falling back to 2D arena.");
            return;
        }

        const w = Math.max(320, this.container.clientWidth || 640);
        const h = Math.max(260, this.container.clientHeight || 410);

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x07120c);
        this.scene.fog = new THREE.FogExp2(0x0b1c12, 0.048);

        this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 140);
        this.camera.position.set(0, 3.2, this.orbitDist);

        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(w, h);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (THREE.ACESFilmicToneMapping) {
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.28;
        }

        this.container.innerHTML = "";
        this.container.appendChild(this.renderer.domElement);

        // Realistic 3-point + Hemisphere lighting
        this.hemiLight = new THREE.HemisphereLight(0x4e8c68, 0x0a140d, 0.85);
        this.scene.add(this.hemiLight);

        this.dirLight = new THREE.DirectionalLight(0xa6f4c5, 1.5);
        this.dirLight.position.set(6, 11, 7);
        this.dirLight.castShadow = true;
        this.dirLight.shadow.mapSize.width = 1024;
        this.dirLight.shadow.mapSize.height = 1024;
        this.dirLight.shadow.camera.near = 1;
        this.dirLight.shadow.camera.far = 35;
        this.dirLight.shadow.camera.left = -10;
        this.dirLight.shadow.camera.right = 10;
        this.dirLight.shadow.camera.top = 10;
        this.dirLight.shadow.camera.bottom = -10;
        this.scene.add(this.dirLight);

        this.rimLight = new THREE.DirectionalLight(0x4ade80, 0.78);
        this.rimLight.position.set(-7, 5, -7);
        this.scene.add(this.rimLight);

        this.zoneGroup = new THREE.Group();
        this.scene.add(this.zoneGroup);

        this.buildStarfield();
        this.buildHero();

        this.enemyGroup = new THREE.Group();
        this.enemyGroup.position.set(2.35, 0, 0);
        this.scene.add(this.enemyGroup);

        this.setZone("cursed_forest");
        this.bindPointerControls();

        window.addEventListener("resize", () => this.handleResize());
        if (typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() => this.handleResize());
            this.resizeObserver.observe(this.container);
        }

        this.ready = true;
        this.lastFrameTime = performance.now();
        this.animate();
    }

    handleResize() {
        if (!this.renderer || !this.camera || !this.container) return;
        const w = Math.max(200, this.container.clientWidth);
        const h = Math.max(220, this.container.clientHeight);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
    }

    bindPointerControls() {
        const dom = this.renderer.domElement;
        dom.style.cursor = "grab";

        dom.addEventListener("pointerdown", (e) => {
            this.isDragging = true;
            this.dragMoved = false;
            this.lastPointerX = e.clientX;
            this.lastPointerY = e.clientY;
            dom.style.cursor = "grabbing";
        });

        window.addEventListener("pointermove", (e) => {
            if (!this.isDragging) return;
            const dx = e.clientX - this.lastPointerX;
            const dy = e.clientY - this.lastPointerY;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.dragMoved = true;
            this.lastPointerX = e.clientX;
            this.lastPointerY = e.clientY;

            this.orbitYaw = Math.max(-1.35, Math.min(1.35, this.orbitYaw - dx * 0.008));
            this.orbitPitch = Math.max(0.08, Math.min(0.88, this.orbitPitch + dy * 0.006));
        });

        window.addEventListener("pointerup", () => {
            if (!this.isDragging) return;
            this.isDragging = false;
            dom.style.cursor = "grab";
            if (!this.dragMoved && typeof manualAttack === "function") {
                manualAttack();
            }
        });

        // Smooth mouse wheel zoom for 3D camera
        dom.addEventListener("wheel", (e) => {
            e.preventDefault();
            this.orbitDist = Math.max(5.5, Math.min(14.0, this.orbitDist + e.deltaY * 0.005));
        }, { passive: false });

        // Double-click resets camera angle
        dom.addEventListener("dblclick", () => {
            this.resetCamera();
        });
    }

    resetCamera() {
        this.orbitYaw = 0;
        this.orbitPitch = 0.25;
        this.orbitDist = 9.0;
    }

    // ------------------------------------------------------------------------
    // ATMOSPHERIC STARFIELD & DISTANT MIST RINGS
    // ------------------------------------------------------------------------
    buildStarfield() {
        const starCount = 220;
        const positions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI * 0.48;
            const radius = 38 + Math.random() * 18;
            positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
            positions[i * 3 + 1] = Math.cos(phi) * radius + 4;
            positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: 0xe2e8f0,
            size: 0.24,
            transparent: true,
            opacity: 0.55
        });
        this.starfield = new THREE.Points(geo, mat);
        this.scene.add(this.starfield);

        // Distant floating dark mist ring around the outer abyss
        const mistMat = new THREE.MeshBasicMaterial({
            color: 0x1e1b2e,
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide
        });
        this.mistRing = new THREE.Mesh(new THREE.RingGeometry(15.5, 22.0, 48), mistMat);
        this.mistRing.rotation.x = -Math.PI / 2;
        this.mistRing.position.y = 0.12;
        this.scene.add(this.mistRing);
    }

    // ------------------------------------------------------------------------
    // ZONE 3D ENVIRONMENT BUILDER (PBR GROUND, BRAZIERS, RUNE FLOOR, BIOME PROPS)
    // ------------------------------------------------------------------------
    setZone(zoneId) {
        if (!this.scene || this.currentZoneId === zoneId) return;
        this.currentZoneId = zoneId;
        const theme = this.zoneThemes[zoneId] || this.zoneThemes.cursed_forest;

        this.scene.background.setHex(theme.bg);
        this.scene.fog.color.setHex(theme.fog);
        this.scene.fog.density = theme.fogDensity;
        this.hemiLight.color.setHex(theme.hemiSky);
        this.hemiLight.groundColor.setHex(theme.hemiGround);
        this.dirLight.color.setHex(theme.dirLight);
        this.rimLight.color.setHex(theme.accent);

        while (this.zoneGroup.children.length > 0) {
            this.zoneGroup.remove(this.zoneGroup.children[0]);
        }
        this.torchLights = [];
        this.torchFlames = [];
        this.floatingRunes = [];

        // PBR Ground Platform
        const tex = this.createGroundTextures(theme);
        const groundMat = new THREE.MeshStandardMaterial({
            map: tex.map,
            bumpMap: tex.bumpMap,
            bumpScale: 0.16,
            roughness: theme.roughness,
            metalness: theme.metalness
        });
        const ground = new THREE.Mesh(new THREE.CylinderGeometry(18, 20, 1.4, 48), groundMat);
        ground.position.y = -0.7;
        ground.receiveShadow = true;
        this.zoneGroup.add(ground);

        // Glowing Rune Circle Decal on Arena Floor
        const accentCss = "#" + theme.accent.toString(16).padStart(6, "0");
        const runeTex = this.createRuneCircleTexture(accentCss);
        const runePlane = new THREE.Mesh(
            new THREE.PlaneGeometry(10.8, 10.8),
            new THREE.MeshBasicMaterial({
                map: runeTex,
                transparent: true,
                opacity: 0.58,
                depthWrite: false
            })
        );
        runePlane.rotation.x = -Math.PI / 2;
        runePlane.position.y = 0.02;
        this.zoneGroup.add(runePlane);
        this.floatingRunes.push({ mesh: runePlane, speed: 0.08, type: "floor" });

        // 4 Flickering Arena Braziers / Torches casting real light
        const brazierPositions = [
            [-4.6, 0, -2.8], [4.6, 0, -2.8],
            [-4.6, 0, 2.8], [4.6, 0, 2.8]
        ];
        brazierPositions.forEach((pos, idx) => {
            const stand = new THREE.Mesh(
                new THREE.CylinderGeometry(0.18, 0.34, 1.55, 8),
                new THREE.MeshStandardMaterial({ color: 0x1e1e29, metalness: 0.7, roughness: 0.35 })
            );
            stand.position.set(pos[0], 0.77, pos[2]);
            stand.castShadow = true;
            this.zoneGroup.add(stand);

            const bowl = new THREE.Mesh(
                new THREE.CylinderGeometry(0.42, 0.22, 0.28, 8),
                new THREE.MeshStandardMaterial({ color: 0x3b2c22, metalness: 0.6, roughness: 0.4 })
            );
            bowl.position.set(pos[0], 1.58, pos[2]);
            this.zoneGroup.add(bowl);

            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.24, 0.68, 7),
                new THREE.MeshBasicMaterial({ color: theme.torchColor, transparent: true, opacity: 0.92 })
            );
            flame.position.set(pos[0], 1.98, pos[2]);
            this.zoneGroup.add(flame);
            this.torchFlames.push({ mesh: flame, baseY: 1.98, phase: idx * 1.7 });

            const pLight = new THREE.PointLight(theme.torchColor, 2.2, 10.5);
            pLight.position.set(pos[0], 2.25, pos[2]);
            this.zoneGroup.add(pLight);
            this.torchLights.push({ light: pLight, baseInt: 2.2, phase: idx * 1.9 });
        });

        // Biome Perimeter Props (rich depth silhouette)
        const propCount = 16;
        for (let i = 0; i < propCount; i++) {
            const angle = (i / propCount) * Math.PI * 2 + 0.15;
            const radius = 7.8 + (i % 3) * 2.2;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            if (z > 5.0 && Math.abs(x) < 5.5) continue;

            if (theme.propType === "forest") {
                const trunk = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.16, 0.42, 3.8 + (i % 2) * 1.8, 7),
                    new THREE.MeshStandardMaterial({ color: 0x1a130f, roughness: 0.95 })
                );
                trunk.position.set(x, 1.9, z);
                trunk.rotation.z = (Math.random() - 0.5) * 0.16;
                trunk.castShadow = true;
                this.zoneGroup.add(trunk);

                for (let layer = 0; layer < 2; layer++) {
                    const foliage = new THREE.Mesh(
                        new THREE.ConeGeometry(1.45 - layer * 0.35, 2.3, 7),
                        new THREE.MeshStandardMaterial({ color: layer === 0 ? 0x0f2c1c : 0x17402a, roughness: 0.85 })
                    );
                    foliage.position.set(x, 3.5 + layer * 1.15, z);
                    this.zoneGroup.add(foliage);
                }
            } else if (theme.propType === "cavern") {
                const spire = new THREE.Mesh(
                    new THREE.ConeGeometry(0.75 + (i % 2) * 0.35, 3.4 + (i % 3) * 1.1, 6),
                    new THREE.MeshStandardMaterial({ color: 0x1d1212, roughness: 0.72, metalness: 0.15 })
                );
                spire.position.set(x, 1.5, z);
                spire.castShadow = true;
                this.zoneGroup.add(spire);

                if (i % 2 === 0) {
                    const lavaPool = new THREE.Mesh(
                        new THREE.CircleGeometry(0.75, 16),
                        new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.75 })
                    );
                    lavaPool.rotation.x = -Math.PI / 2;
                    lavaPool.position.set(x * 0.78, 0.03, z * 0.78);
                    this.zoneGroup.add(lavaPool);
                }
            } else if (theme.propType === "frost") {
                const crystal = new THREE.Mesh(
                    new THREE.OctahedronGeometry(0.8 + (i % 2) * 0.35, 0),
                    new THREE.MeshStandardMaterial({
                        color: 0x93d5ff, emissive: 0x0369a1, emissiveIntensity: 0.42,
                        roughness: 0.12, metalness: 0.55, transparent: true, opacity: 0.9
                    })
                );
                crystal.scale.set(0.68, 2.7, 0.68);
                crystal.position.set(x, 1.6, z);
                crystal.rotation.y = angle;
                this.zoneGroup.add(crystal);
            } else if (theme.propType === "temple") {
                const col = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.42, 0.48, 4.8, 12),
                    new THREE.MeshStandardMaterial({ color: 0x3b2c4e, roughness: 0.55, metalness: 0.18 })
                );
                col.position.set(x, 2.4, z);
                col.castShadow = true;
                this.zoneGroup.add(col);

                const cap = new THREE.Mesh(
                    new THREE.BoxGeometry(1.15, 0.35, 1.15),
                    new THREE.MeshStandardMaterial({ color: 0x523c6e, roughness: 0.5 })
                );
                cap.position.set(x, 4.9, z);
                this.zoneGroup.add(cap);

                const orb = new THREE.Mesh(
                    new THREE.OctahedronGeometry(0.28, 0),
                    new THREE.MeshBasicMaterial({ color: 0xc084fc })
                );
                orb.position.set(x, 5.55, z);
                this.zoneGroup.add(orb);
                this.floatingRunes.push({ mesh: orb, speed: 1.5, baseY: 5.55, phase: i, type: "float" });
            } else {
                const obelisk = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.18, 0.62, 5.4, 4),
                    new THREE.MeshStandardMaterial({ color: 0x17070d, roughness: 0.42, metalness: 0.45 })
                );
                obelisk.position.set(x, 2.7, z);
                obelisk.castShadow = true;
                this.zoneGroup.add(obelisk);

                const halo = new THREE.Mesh(
                    new THREE.TorusGeometry(0.55, 0.06, 8, 24),
                    new THREE.MeshBasicMaterial({ color: 0xf43f5e })
                );
                halo.position.set(x, 5.75, z);
                this.zoneGroup.add(halo);
                this.floatingRunes.push({ mesh: halo, speed: 1.8, baseY: 5.75, phase: i, type: "spin" });
            }
        }

        // Giant Atmospheric Moon / Eclipse Backdrop
        const moonHalo = new THREE.Mesh(
            new THREE.CircleGeometry(3.4, 40),
            new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: 0.22 })
        );
        moonHalo.position.set(0, 6.2, -16);
        this.zoneGroup.add(moonHalo);

        const innerDisc = new THREE.Mesh(
            new THREE.CircleGeometry(2.65, 40),
            new THREE.MeshBasicMaterial({ color: theme.propType === "demon" ? 0x040103 : theme.bg })
        );
        innerDisc.position.set(0, 6.2, -15.85);
        this.zoneGroup.add(innerDisc);

        this.buildParticles(theme.particleColor, theme.propType === "frost" ? -1 : 1);
    }

    buildParticles(colorHex, directionY = 1) {
        if (this.particles) this.scene.remove(this.particles);
        const count = 160;
        const positions = new Float32Array(count * 3);
        this.particleData = [];
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 20;
            positions[i * 3 + 1] = Math.random() * 8;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
            this.particleData.push({
                speed: 0.35 + Math.random() * 1.1,
                dir: directionY,
                phase: Math.random() * Math.PI * 2
            });
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: colorHex,
            size: 0.13,
            transparent: true,
            opacity: 0.85
        });
        this.particles = new THREE.Points(geo, mat);
        this.scene.add(this.particles);
    }

    // ------------------------------------------------------------------------
    // ARTICULATED 3D HERO (DARK KNIGHT WITH PLUME, CAPE, RUNE BLADE, V4 WINGS)
    // ------------------------------------------------------------------------
    buildHero() {
        this.heroGroup = new THREE.Group();
        this.heroGroup.position.set(-2.35, 0, 0);
        this.heroGroup.rotation.y = Math.PI * 0.44;

        const armorTex = this.createArmorTexture();
        const armorMat = new THREE.MeshStandardMaterial({
            map: armorTex, color: 0x3b3d54, metalness: 0.82, roughness: 0.28
        });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x161622, roughness: 0.65, metalness: 0.3 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3a83c, metalness: 0.88, roughness: 0.22 });
        this.heroEyesMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa });
        this.heroPlumeMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 });

        // Boots & Greaves
        [-0.24, 0.24].forEach(lx => {
            const boot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.44), darkMat);
            boot.position.set(lx, 0.12, 0.06);
            const shin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.3), armorMat);
            shin.position.set(lx, 0.52, 0);
            shin.castShadow = true;
            const knee = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.34), goldMat);
            knee.position.set(lx, 0.82, 0.04);
            this.heroGroup.add(boot, shin, knee);
        });

        // Upper Torso Group (for breathing/twisting)
        this.heroTorsoGroup = new THREE.Group();
        this.heroTorsoGroup.position.y = 0.92;
        this.heroGroup.add(this.heroTorsoGroup);

        // Waist / Belt
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.46), darkMat);
        belt.position.y = 0.12;
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.5), goldMat);
        buckle.position.y = 0.12;
        this.heroTorsoGroup.add(belt, buckle);

        // Sculpted Chestplate
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.56), armorMat);
        torso.position.y = 0.62;
        torso.castShadow = true;
        this.heroTorsoGroup.add(torso);

        const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.6), goldMat);
        chestTrim.position.y = 0.82;
        this.heroTorsoGroup.add(chestTrim);

        // Layered Pauldrons
        [-0.66, 0.66].forEach(px => {
            const pOuter = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), armorMat);
            pOuter.scale.set(1.05, 0.82, 1.0);
            pOuter.position.set(px, 0.92, 0);
            const pRim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 18), goldMat);
            pRim.position.set(px, 0.92, 0);
            pRim.rotation.y = Math.PI / 2;
            this.heroTorsoGroup.add(pOuter, pRim);
        });

        // Sculpted Knight Helm + Visor + Crest Plume
        const helm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.56), armorMat);
        helm.position.y = 1.38;
        helm.castShadow = true;
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.66), goldMat);
        crest.position.set(0, 1.72, -0.02);
        const plume = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 6), this.heroPlumeMat);
        plume.position.set(0, 1.78, -0.38);
        plume.rotation.x = -1.2;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.08), this.heroEyesMat);
        visor.position.set(0, 1.38, 0.27);
        this.heroTorsoGroup.add(helm, crest, plume, visor);

        // Multi-segment Animated Cape
        this.heroCapeSegments = [];
        for (let s = 0; s < 3; s++) {
            const seg = new THREE.Mesh(
                new THREE.BoxGeometry(0.84 + s * 0.06, 0.54, 0.06),
                new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.82, side: THREE.DoubleSide })
            );
            seg.position.set(0, 0.84 - s * 0.44, -0.34 - s * 0.12);
            seg.rotation.x = 0.22 + s * 0.08;
            this.heroTorsoGroup.add(seg);
            this.heroCapeSegments.push(seg);
        }

        // Articulated Rune Sword (Right Hand)
        this.heroWeaponGroup = new THREE.Group();
        this.heroWeaponGroup.position.set(0.76, 0.52, 0.24);
        this.heroWeaponMat = new THREE.MeshStandardMaterial({
            color: 0xe2e8f0, emissive: 0x3b82f6, emissiveIntensity: 0.4,
            metalness: 0.94, roughness: 0.14
        });
        this.heroWeaponCoreMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa });

        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), darkMat);
        hilt.position.y = -0.18;
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.16), goldMat);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.95, 0.06), this.heroWeaponMat);
        blade.position.y = 1.0;
        blade.castShadow = true;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 4), this.heroWeaponMat);
        tip.position.y = 2.14;
        tip.rotation.y = Math.PI / 4;
        const core = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.55, 0.08), this.heroWeaponCoreMat);
        core.position.y = 0.95;

        this.heroWeaponGroup.add(hilt, guard, blade, tip, core);
        this.heroWeaponGroup.rotation.x = 0.48;
        this.heroTorsoGroup.add(this.heroWeaponGroup);

        // V4 / Awakening Energy Wings
        this.heroWingsGroup = new THREE.Group();
        this.heroWingsGroup.position.set(0, 0.85, -0.4);
        [-1, 1].forEach(side => {
            for (let f = 0; f < 3; f++) {
                const feather = new THREE.Mesh(
                    new THREE.BoxGeometry(1.15 - f * 0.22, 0.16, 0.05),
                    new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.78 })
                );
                feather.position.set(side * (0.78 - f * 0.12), 0.25 - f * 0.28, -f * 0.06);
                feather.rotation.z = side * (0.42 - f * 0.18);
                this.heroWingsGroup.add(feather);
            }
        });
        this.heroWingsGroup.visible = false;
        this.heroTorsoGroup.add(this.heroWingsGroup);

        // V4 / Awakening Spinning Aura Rings
        this.heroAuraGroup = new THREE.Group();
        const r1 = new THREE.Mesh(
            new THREE.TorusGeometry(1.25, 0.05, 8, 48),
            new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.9 })
        );
        r1.rotation.x = Math.PI / 2;
        r1.position.y = 0.14;
        const r2 = new THREE.Mesh(
            new THREE.TorusGeometry(1.12, 0.04, 8, 48),
            new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.72 })
        );
        r2.position.y = 1.45;
        this.heroAuraGroup.add(r1, r2);
        this.heroAuraGroup.visible = false;
        this.heroGroup.add(this.heroAuraGroup);

        this.heroAuraLight = new THREE.PointLight(0x60a5fa, 0, 7.5);
        this.heroAuraLight.position.set(0, 1.7, 0);
        this.heroGroup.add(this.heroAuraLight);

        this.scene.add(this.heroGroup);
    }

    updateHero(raceAuraColorHex, raceTier = 1, awakeningActive = false, weaponRarityColorHex = 0x9ca3af) {
        if (!this.ready) return;
        this.currentHeroColor = raceAuraColorHex;
        this.heroTier = raceTier;
        this.awakeningActive = awakeningActive;

        this.heroEyesMat.color.setHex(raceAuraColorHex);
        this.heroWeaponCoreMat.color.setHex(raceAuraColorHex);
        this.heroWeaponMat.emissive.setHex(weaponRarityColorHex);
        this.heroWeaponMat.emissiveIntensity = awakeningActive ? 1.35 : 0.45;

        const showAura = raceTier >= 4 || awakeningActive;
        this.heroAuraGroup.visible = showAura;
        this.heroWingsGroup.visible = showAura;
        this.heroAuraGroup.children.forEach(c => c.material.color.setHex(raceAuraColorHex));
        this.heroWingsGroup.children.forEach(c => c.material.color.setHex(raceAuraColorHex));

        this.heroAuraLight.color.setHex(raceAuraColorHex);
        this.heroAuraLight.intensity = awakeningActive ? 4.2 : (raceTier >= 4 ? 2.1 : 0);
        if (awakeningActive) this.camZoomBoost = 0.65;
    }

    // ------------------------------------------------------------------------
    // MULTI-PART PROCEDURAL 3D MONSTERS & BOSSES
    // ------------------------------------------------------------------------
    spawnEnemy(enemy) {
        if (!this.ready || !enemy) return;
        this.currentEnemyId = enemy.id;

        while (this.enemyGroup.children.length > 0) {
            this.enemyGroup.remove(this.enemyGroup.children[0]);
        }
        this.enemyMats = [];
        this.enemyWings = [];
        this.enemyLimbs = [];
        this.enemyOrbitRunes = [];

        const isBoss = !!enemy.isBoss;
        const scale = isBoss ? 1.56 : 1.04;
        const zoneAccent = this.zoneThemes[enemy.zone]?.accent || 0xe11d48;

        const armorTex = this.createArmorTexture();
        const bodyMat = new THREE.MeshStandardMaterial({
            map: armorTex,
            color: isBoss ? 0x260c19 : 0x2f2f44,
            roughness: 0.42,
            metalness: 0.48
        });
        const accentMat = new THREE.MeshStandardMaterial({
            color: zoneAccent,
            emissive: zoneAccent,
            emissiveIntensity: isBoss ? 0.72 : 0.38,
            roughness: 0.25,
            metalness: 0.5
        });
        const eyeMat = new THREE.MeshBasicMaterial({ color: isBoss ? 0xfbbf24 : zoneAccent });
        this.enemyMats.push(bodyMat, accentMat);

        this.enemyBody = new THREE.Group();
        this.enemyBody.scale.setScalar(scale);

        const id = enemy.id || "";
        if (id.includes("slime")) {
            const outer = new THREE.Mesh(
                new THREE.SphereGeometry(0.98, 24, 20),
                new THREE.MeshStandardMaterial({
                    color: zoneAccent, emissive: zoneAccent, emissiveIntensity: 0.28,
                    roughness: 0.12, transparent: true, opacity: 0.78
                })
            );
            outer.scale.set(1.2, 0.86, 1.2);
            outer.position.y = 0.82;
            const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), accentMat);
            core.position.y = 0.82;
            this.enemyBody.add(outer, core);
            this.enemyMats.push(outer.material);
        } else if (id.includes("golem") || id.includes("yeti") || id.includes("colossus") || id.includes("sentinel")) {
            const chest = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.75, 1.15), bodyMat);
            chest.position.y = 1.4;
            chest.castShadow = true;
            const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), accentMat);
            core.position.set(-0.82, 1.5, 0);
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.62, 0.72), bodyMat);
            head.position.y = 2.55;
            this.enemyBody.add(chest, core, head);

            [-1, 1].forEach(side => {
                const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.55, 0.55), accentMat);
                arm.position.set(0, 1.38, side * 1.12);
                this.enemyBody.add(arm);
                this.enemyLimbs.push(arm);
            });
        } else if (id.includes("bat") || id.includes("crow") || id.includes("wisp") || id.includes("seraph") || id.includes("drake") || id.includes("dragon")) {
            const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 1), bodyMat);
            body.scale.set(0.95, 1.1, 1.25);
            body.position.y = 1.95;
            body.castShadow = true;
            const crest = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 6), accentMat);
            crest.position.set(0, 2.8, 0);
            this.enemyBody.add(body, crest);

            [-1, 1].forEach(side => {
                const wing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.4, 1.95), accentMat);
                wing.position.set(0.1, 2.1, side * 1.45);
                wing.rotation.x = side * 0.35;
                this.enemyBody.add(wing);
                this.enemyWings.push({ mesh: wing, side });
            });
        } else {
            const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.84, 1.75, 10), bodyMat);
            torso.position.y = 1.12;
            torso.castShadow = true;
            const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), bodyMat);
            head.position.y = 2.28;
            this.enemyBody.add(torso, head);

            // Horns
            [-1, 1].forEach(side => {
                const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.82, 6), accentMat);
                horn.position.set(0, 2.75, side * 0.38);
                horn.rotation.x = side * 0.45;
                this.enemyBody.add(horn);
            });
        }

        // Glowing Eyes facing hero
        [-0.22, 0.22].forEach(ez => {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), eyeMat);
            eye.position.set(-0.52, id.includes("slime") ? 0.96 : 2.28, ez);
            this.enemyBody.add(eye);
        });

        // Boss Crown, Ground Rune Ring & Orbiting Shards
        if (isBoss) {
            const crown = new THREE.Mesh(
                new THREE.TorusGeometry(0.62, 0.09, 8, 20),
                new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
            );
            crown.rotation.x = Math.PI / 2;
            crown.position.y = 3.1;
            this.enemyBody.add(crown);

            this.enemyBossRing = new THREE.Mesh(
                new THREE.RingGeometry(1.45, 1.82, 48),
                new THREE.MeshBasicMaterial({ color: zoneAccent, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
            );
            this.enemyBossRing.rotation.x = -Math.PI / 2;
            this.enemyBossRing.position.y = 0.04;
            this.enemyGroup.add(this.enemyBossRing);

            for (let r = 0; r < 4; r++) {
                const shard = new THREE.Mesh(
                    new THREE.OctahedronGeometry(0.24, 0),
                    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
                );
                this.enemyGroup.add(shard);
                this.enemyOrbitRunes.push({ mesh: shard, phase: (r / 4) * Math.PI * 2 });
            }

            this.spawnShockwave(2.35, zoneAccent, 4.2);
        } else {
            this.enemyBossRing = null;
        }

        this.enemyGroup.add(this.enemyBody);
        this.enemyHitAnim = 0.35;
    }

    // ------------------------------------------------------------------------
    // COMBAT VFX: SLASH ARC, GROUND SHOCKWAVE, SPARKS, CRIT SHAKE
    // ------------------------------------------------------------------------
    spawnShockwave(x, colorHex, maxScale = 3.0) {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.55, 0.85, 36),
            new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, 0.08, 0);
        this.scene.add(ring);
        this.fxList.push({ mesh: ring, life: 0.45, maxLife: 0.45, maxScale, type: "shockwave" });
    }

    triggerAttack(isCrit = false, isSkill = false) {
        if (!this.ready) return;
        this.heroAttackAnim = 1.0;
        this.heroAttackCombo = (this.heroAttackCombo + 1) % 2;
        this.enemyHitAnim = 1.0;

        const arcColor = isCrit ? 0xfbbf24 : (isSkill ? 0xc084fc : this.currentHeroColor);
        if (isCrit) {
            this.camShake = Math.max(this.camShake, 0.48);
            this.camZoomBoost = 0.45;
            this.spawnShockwave(2.2, 0xfbbf24, 3.6);
        } else if (isSkill) {
            this.camShake = Math.max(this.camShake, 0.25);
            this.spawnShockwave(2.2, 0xc084fc, 2.8);
        }

        // Crescent Slash Arc
        const arc = new THREE.Mesh(
            new THREE.RingGeometry(1.0, 1.48, 28, 1, 0, Math.PI * 0.95),
            new THREE.MeshBasicMaterial({ color: arcColor, transparent: true, opacity: 0.96, side: THREE.DoubleSide })
        );
        arc.position.set(1.75, 1.48, 0.15);
        arc.rotation.y = Math.PI * 0.12;
        arc.rotation.z = this.heroAttackCombo === 0 ? 0.45 : -1.25;
        this.scene.add(arc);
        this.fxList.push({ mesh: arc, life: 0.28, maxLife: 0.28, type: "slash" });

        // Hit Sparks
        const sparkCount = isCrit ? 18 : 8;
        for (let i = 0; i < sparkCount; i++) {
            const spark = new THREE.Mesh(
                new THREE.OctahedronGeometry(isCrit ? 0.15 : 0.09, 0),
                new THREE.MeshBasicMaterial({ color: arcColor, transparent: true, opacity: 1 })
            );
            spark.position.set(2.15, 1.42, (Math.random() - 0.5) * 0.7);
            this.scene.add(spark);
            this.fxList.push({
                mesh: spark,
                life: 0.48,
                maxLife: 0.48,
                type: "spark",
                vx: (Math.random() - 0.25) * 6.2,
                vy: Math.random() * 5.2 + 1.1,
                vz: (Math.random() - 0.5) * 6.2
            });
        }
    }

    triggerEnemyAttack() {
        if (!this.ready) return;
        this.enemyAttackAnim = 1.0;
        this.heroHitAnim = 1.0;
        this.camShake = Math.max(this.camShake, 0.2);
    }

    triggerGuard() {
        if (!this.ready) return;
        this.spawnShockwave(-2.1, 0x38bdf8, 1.9);
        this.heroAuraLight.color.setHex(0x38bdf8);
        this.heroAuraLight.intensity = 2.6;
    }

    triggerDodge() {
        if (!this.ready) return;
        this.heroHitAnim = 0.85;
        this.spawnShockwave(-2.4, 0x4ade80, 1.7);
    }

    setBossPhase(phase) {
        if (!this.ready || !this.enemyBody) return;
        const color = phase === 3 ? 0xfbbf24 : 0xf43f5e;
        const targetScale = phase === 3 ? 1.88 : 1.72;
        this.enemyBody.scale.setScalar(targetScale);
        this.spawnShockwave(2.35, color, 5.2);
        this.camShake = Math.max(this.camShake, 0.55);
        this.enemyMats.forEach((m, idx) => {
            if (m.emissive && idx > 0) {
                m.emissive.setHex(color);
                m.emissiveIntensity = phase === 3 ? 1.35 : 0.95;
            }
        });
    }

    applyWeather(weatherCfg) {
        if (!this.ready || !weatherCfg) return;
        this.scene.background.setHex(weatherCfg.tint);
        this.scene.fog.color.setHex(weatherCfg.tint);
        this.scene.fog.density = weatherCfg.fogDensity;
        this.buildParticles(weatherCfg.particleColor, weatherCfg.dir);
    }

    applyTransmog(colorHex) {
        if (!this.ready) return;
        this.heroCapeSegments.forEach(seg => seg.material.color.setHex(colorHex));
        if (this.heroPlumeMat) this.heroPlumeMat.color.setHex(colorHex);
    }

    // ------------------------------------------------------------------------
    // LIVE MULTIPLAYER ALLY AVATARS IN 3D SCENE
    // ------------------------------------------------------------------------
    updateOnlineAllies(players, selfName) {
        if (!this.ready || !this.scene) return;
        if (!this.alliesGroup) {
            this.alliesGroup = new THREE.Group();
            this.scene.add(this.alliesGroup);
        }
        while (this.alliesGroup.children.length > 0) {
            this.alliesGroup.remove(this.alliesGroup.children[0]);
        }

        const others = (players || []).filter(p => p.name !== selfName).slice(0, 4);
        others.forEach((p, idx) => {
            const ally = new THREE.Group();
            const zOffset = (idx % 2 === 0 ? -1.85 : 1.85) * (1 + Math.floor(idx / 2) * 0.55);
            const xOffset = -3.35 - Math.floor(idx / 2) * 0.7;

            const colors = [0x38bdf8, 0x4ade80, 0xc084fc, 0xfbbf24];
            const col = colors[idx % colors.length];
            const bodyMat = new THREE.MeshStandardMaterial({
                color: col,
                emissive: col,
                emissiveIntensity: 0.45,
                transparent: true,
                opacity: 0.72,
                roughness: 0.3,
                metalness: 0.6
            });

            const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 1.35, 8), bodyMat);
            body.position.y = 0.78;
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), bodyMat);
            head.position.y = 1.72;
            const halo = new THREE.Mesh(
                new THREE.TorusGeometry(0.45, 0.04, 8, 24),
                new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8 })
            );
            halo.rotation.x = Math.PI / 2;
            halo.position.y = 0.08;

            ally.add(body, head, halo);
            ally.position.set(xOffset, 0, zOffset);
            this.alliesGroup.add(ally);
        });
    }

    triggerDeathBurst() {
        if (!this.ready) return;
        this.spawnShockwave(2.35, 0xf43f5e, 4.4);
        for (let i = 0; i < 24; i++) {
            const shard = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.18, 0),
                new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 1 })
            );
            shard.position.set(2.35, 1.35, 0);
            this.scene.add(shard);
            this.fxList.push({
                mesh: shard,
                life: 0.72,
                maxLife: 0.72,
                type: "spark",
                vx: (Math.random() - 0.5) * 8.2,
                vy: Math.random() * 6.0 + 1.6,
                vz: (Math.random() - 0.5) * 8.2
            });
        }
    }

    // ------------------------------------------------------------------------
    // MAIN RENDER LOOP
    // ------------------------------------------------------------------------
    animate() {
        requestAnimationFrame(() => this.animate());
        if (!this.ready) return;

        const now = performance.now();
        const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
        this.lastFrameTime = now;
        this.clockTime += dt;

        // Flickering Torch Lights & Flames
        this.torchLights.forEach(tl => {
            tl.light.intensity = tl.baseInt + Math.sin(this.clockTime * 7.5 + tl.phase) * 0.45 + Math.cos(this.clockTime * 13 + tl.phase) * 0.2;
        });
        this.torchFlames.forEach(tf => {
            const s = 0.88 + Math.sin(this.clockTime * 9.5 + tf.phase) * 0.18;
            tf.mesh.scale.set(s, 0.9 + Math.cos(this.clockTime * 11 + tf.phase) * 0.22, s);
        });
        this.floatingRunes.forEach(fr => {
            if (fr.type === "floor") {
                fr.mesh.rotation.z += dt * fr.speed;
            } else if (fr.type === "float") {
                fr.mesh.position.y = fr.baseY + Math.sin(this.clockTime * 2.2 + fr.phase) * 0.22;
                fr.mesh.rotation.y += dt * fr.speed;
            } else if (fr.type === "spin") {
                fr.mesh.rotation.y += dt * fr.speed;
            }
        });

        // Hero Animation
        if (this.heroGroup) {
            const breath = Math.sin(this.clockTime * 3.0) * 0.055;
            let lungeX = 0;
            if (this.heroAttackAnim > 0) {
                this.heroAttackAnim = Math.max(0, this.heroAttackAnim - dt * 4.4);
                lungeX = Math.sin(this.heroAttackAnim * Math.PI) * 1.6;
                const swing = Math.sin(this.heroAttackAnim * Math.PI) * 1.85;
                this.heroWeaponGroup.rotation.x = 0.48 + swing;
                this.heroTorsoGroup.rotation.y = this.heroAttackCombo === 0 ? swing * 0.25 : -swing * 0.22;
            } else {
                this.heroWeaponGroup.rotation.x = 0.48 + Math.sin(this.clockTime * 2.2) * 0.08;
                this.heroTorsoGroup.rotation.y *= 0.9;
            }
            if (this.heroHitAnim > 0) {
                this.heroHitAnim = Math.max(0, this.heroHitAnim - dt * 4.5);
                lungeX -= Math.sin(this.heroHitAnim * Math.PI) * 0.45;
            }
            this.heroGroup.position.set(-2.35 + lungeX, 0, 0);
            this.heroTorsoGroup.position.y = 0.92 + breath;

            // Cape wave
            this.heroCapeSegments.forEach((seg, idx) => {
                seg.rotation.x = 0.24 + idx * 0.09 + Math.sin(this.clockTime * 4.2 - idx * 0.7) * 0.1;
            });

            if (this.heroAuraGroup.visible) {
                this.heroAuraGroup.children[0].rotation.z += dt * 2.4;
                this.heroAuraGroup.children[1].rotation.y -= dt * 3.0;
                const pulse = 1 + Math.sin(this.clockTime * 6.5) * 0.08;
                this.heroAuraGroup.scale.setScalar(pulse);
                this.heroWingsGroup.rotation.y = Math.sin(this.clockTime * 4.0) * 0.14;

                // Subtle rising aura embers around the Hero in V4 / Awakening
                if (Math.random() < (this.awakeningActive ? 0.45 : 0.18)) {
                    const ember = new THREE.Mesh(
                        new THREE.OctahedronGeometry(0.08, 0),
                        new THREE.MeshBasicMaterial({ color: this.currentHeroColor, transparent: true, opacity: 0.9 })
                    );
                    ember.position.set(
                        this.heroGroup.position.x + (Math.random() - 0.5) * 1.4,
                        0.2 + Math.random() * 0.8,
                        (Math.random() - 0.5) * 1.4
                    );
                    this.scene.add(ember);
                    this.fxList.push({
                        mesh: ember,
                        life: 0.65,
                        maxLife: 0.65,
                        type: "spark",
                        vx: (Math.random() - 0.5) * 0.6,
                        vy: 2.2 + Math.random() * 1.4,
                        vz: (Math.random() - 0.5) * 0.6
                    });
                }
            }
        }

        // Enemy Animation
        if (this.enemyBody) {
            const floatY = Math.sin(this.clockTime * 2.4) * 0.1;
            let offsetX = 0;
            if (this.enemyHitAnim > 0) {
                this.enemyHitAnim = Math.max(0, this.enemyHitAnim - dt * 4.8);
                offsetX = Math.sin(this.enemyHitAnim * Math.PI) * 0.56;
                this.enemyMats.forEach(m => m.emissive && m.emissive.setHex(0xffffff));
            } else {
                const zAcc = this.zoneThemes[this.currentZoneId]?.accent || 0xe11d48;
                this.enemyMats.forEach((m, idx) => {
                    if (m.emissive) m.emissive.setHex(idx === 0 ? 0x000000 : zAcc);
                });
            }
            if (this.enemyAttackAnim > 0) {
                this.enemyAttackAnim = Math.max(0, this.enemyAttackAnim - dt * 4.0);
                offsetX -= Math.sin(this.enemyAttackAnim * Math.PI) * 1.25;
            }
            this.enemyGroup.position.set(2.35 + offsetX, floatY, 0);

            // Flap wings / swing limbs
            this.enemyWings.forEach(w => {
                w.mesh.rotation.x = w.side * (0.35 + Math.sin(this.clockTime * 5.2) * 0.42);
            });
            this.enemyLimbs.forEach((l, idx) => {
                l.rotation.z = Math.sin(this.clockTime * 2.5 + idx * Math.PI) * 0.2;
            });
        }
        if (this.enemyBossRing) this.enemyBossRing.rotation.z += dt * 1.35;
        if (this.mistRing) this.mistRing.rotation.z -= dt * 0.05;
        if (this.starfield) this.starfield.rotation.y += dt * 0.015;
        this.enemyOrbitRunes.forEach(r => {
            const a = this.clockTime * 1.9 + r.phase;
            r.mesh.position.set(Math.cos(a) * 2.05, 1.85 + Math.sin(a * 2) * 0.35, Math.sin(a) * 2.05);
            r.mesh.rotation.y += dt * 3.0;
        });

        // Ambient Particles
        if (this.particles && this.particleData.length > 0) {
            const posAttr = this.particles.geometry.attributes.position;
            for (let i = 0; i < this.particleData.length; i++) {
                const pd = this.particleData[i];
                let y = posAttr.getY(i) + pd.speed * dt * pd.dir;
                let x = posAttr.getX(i) + Math.sin(this.clockTime + pd.phase) * dt * 0.28;
                if (y > 8.0) y = 0.1;
                if (y < 0.05) y = 7.8;
                posAttr.setXY(i, x, y);
            }
            posAttr.needsUpdate = true;
        }

        // Combat FX cleanup
        for (let i = this.fxList.length - 1; i >= 0; i--) {
            const fx = this.fxList[i];
            fx.life -= dt;
            const ratio = Math.max(0, fx.life / fx.maxLife);
            if (fx.type === "slash") {
                fx.mesh.scale.setScalar(1 + (1 - ratio) * 0.9);
                fx.mesh.material.opacity = ratio;
            } else if (fx.type === "shockwave") {
                const sc = 1 + (1 - ratio) * fx.maxScale;
                fx.mesh.scale.setScalar(sc);
                fx.mesh.material.opacity = ratio * 0.9;
            } else if (fx.type === "spark") {
                fx.mesh.position.x += fx.vx * dt;
                fx.mesh.position.y += fx.vy * dt;
                fx.mesh.position.z += fx.vz * dt;
                fx.vy -= 10.0 * dt;
                fx.mesh.material.opacity = ratio;
            }
            if (fx.life <= 0) {
                this.scene.remove(fx.mesh);
                this.fxList.splice(i, 1);
            }
        }

        // Dynamic Camera Orbit + Crit Zoom + Shake
        this.camZoomBoost = Math.max(0, this.camZoomBoost - dt * 1.4);
        const effDist = this.orbitDist - this.camZoomBoost;
        const swayYaw = this.isDragging ? this.orbitYaw : this.orbitYaw + Math.sin(this.clockTime * 0.42) * 0.065;
        const camX = Math.sin(swayYaw) * Math.cos(this.orbitPitch) * effDist;
        const camY = Math.sin(this.orbitPitch) * effDist + 0.95;
        const camZ = Math.cos(swayYaw) * Math.cos(this.orbitPitch) * effDist;

        let shakeX = 0, shakeY = 0;
        if (this.camShake > 0) {
            shakeX = (Math.random() - 0.5) * this.camShake;
            shakeY = (Math.random() - 0.5) * this.camShake;
            this.camShake = Math.max(0, this.camShake - dt * 1.9);
        }

        this.camera.position.set(camX + shakeX, camY + shakeY, camZ);
        this.camera.lookAt(0, 1.45, 0);

        this.renderer.render(this.scene, this.camera);
    }
}

window.arena3D = null;
