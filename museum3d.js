// Digital Pinoy Museum - 3D Implementation

// Global variables
let scene, camera, renderer, controls = { isLocked: false };
let museumHall, galleries = {};
let selectedGallery = null;
let raycaster, mouse;
let clock;

// Movement variables
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let prevTime = performance.now();

// Initialize the 3D museum
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x1a1a1a, 50, 200);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 15);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x1a1a1a);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    document.getElementById('museum-container').appendChild(renderer.domElement);

    // Initialize raycaster for clicking
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Initialize clock for animations
    clock = new THREE.Clock();

    // Create the museum hall
    createMuseumHall();

    // Add lighting
    addLighting();

    // Create gallery entrances
    createGalleryEntrances();

    // Add decorative elements
    addDecorations();

    // Set up controls
    setupControls();

    // Hide loading screen
    document.getElementById('loading').style.display = 'none';

    // Start the render loop
    animate();
}

// Create the main museum hall structure
function createMuseumHall() {
    const hallGroup = new THREE.Group();

    // Floor
    const floorGeometry = new THREE.PlaneGeometry(60, 40);
    const floorMaterial = new THREE.MeshLambertMaterial({
        color: 0x2c3e50,
        transparent: true,
        opacity: 0.9
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    hallGroup.add(floor);

    // Walls
    const wallMaterial = new THREE.MeshLambertMaterial({ color: 0xf8f9fa });

    // Back wall
    const backWallGeometry = new THREE.PlaneGeometry(60, 20);
    const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    backWall.position.set(0, 10, -20);
    backWall.receiveShadow = true;
    hallGroup.add(backWall);

    // Left wall
    const leftWallGeometry = new THREE.PlaneGeometry(40, 20);
    const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    leftWall.position.set(-30, 10, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    hallGroup.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    rightWall.position.set(30, 10, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    hallGroup.add(rightWall);

    // Ceiling
    const ceilingGeometry = new THREE.PlaneGeometry(60, 40);
    const ceilingMaterial = new THREE.MeshLambertMaterial({
        color: 0xe9ecef,
        transparent: true,
        opacity: 0.8
    });
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.position.y = 20;
    ceiling.rotation.x = Math.PI / 2;
    hallGroup.add(ceiling);

    // Add ceiling beams
    for (let i = -20; i <= 20; i += 10) {
        const beamGeometry = new THREE.BoxGeometry(2, 1, 40);
        const beamMaterial = new THREE.MeshLambertMaterial({ color: 0x95a5a6 });
        const beam = new THREE.Mesh(beamGeometry, beamMaterial);
        beam.position.set(i, 19.5, 0);
        beam.castShadow = true;
        hallGroup.add(beam);
    }

    scene.add(hallGroup);
    museumHall = hallGroup;
}

// Add lighting to the museum
function addLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    scene.add(ambientLight);

    // Main ceiling lights
    for (let i = -15; i <= 15; i += 15) {
        for (let j = -10; j <= 10; j += 20) {
            const light = new THREE.SpotLight(0xffffff, 1, 50, Math.PI / 6, 0.5, 1);
            light.position.set(i, 18, j);
            light.target.position.set(i, 0, j);
            light.castShadow = true;
            light.shadow.mapSize.width = 1024;
            light.shadow.mapSize.height = 1024;
            scene.add(light);
            scene.add(light.target);
        }
    }

    // Gallery entrance lighting
    const galleryLight1 = new THREE.PointLight(0x3498db, 0.8, 20);
    galleryLight1.position.set(-25, 15, -10);
    scene.add(galleryLight1);

    const galleryLight2 = new THREE.PointLight(0xe74c3c, 0.8, 20);
    galleryLight2.position.set(0, 15, -18);
    scene.add(galleryLight2);

    const galleryLight3 = new THREE.PointLight(0xf39c12, 0.8, 20);
    galleryLight3.position.set(25, 15, -10);
    scene.add(galleryLight3);
}

// Create gallery entrances
function createGalleryEntrances() {
    // Technology Gallery (Left)
    const techGallery = createGalleryEntrance(
        "Technology Gallery",
        "More Than Machines\n2000-2010",
        0x3498db,
        new THREE.Vector3(-25, 0, -15)
    );
    galleries.technology = techGallery;
    scene.add(techGallery);

    // Emotions Hall (Center)
    const emotionsGallery = createGalleryEntrance(
        "Emotions Hall",
        "Filling Digital Spaces with Heart\n2000-2010",
        0xe74c3c,
        new THREE.Vector3(0, 0, -18),
        true // larger entrance
    );
    galleries.emotions = emotionsGallery;
    scene.add(emotionsGallery);

    // Globalization Wing (Right)
    const globalGallery = createGalleryEntrance(
        "Globalization Wing",
        "The World Knocks on Our Doors\n2000-2010",
        0xf39c12,
        new THREE.Vector3(25, 0, -15)
    );
    galleries.globalization = globalGallery;
    scene.add(globalGallery);
}

// Create individual gallery entrance
function createGalleryEntrance(title, description, color, position, isLarge = false) {
    const galleryGroup = new THREE.Group();

    // Entrance arch
    const archWidth = isLarge ? 8 : 6;
    const archHeight = isLarge ? 12 : 10;
    const archDepth = 2;

    // Arch frame
    const archGeometry = new THREE.BoxGeometry(archWidth, archHeight, archDepth);
    const archMaterial = new THREE.MeshLambertMaterial({ color: 0x34495e });
    const arch = new THREE.Mesh(archGeometry, archMaterial);
    arch.position.copy(position);
    arch.position.y = archHeight / 2;
    arch.castShadow = true;

    // Arch opening (dark entrance)
    const openingGeometry = new THREE.BoxGeometry(archWidth - 1, archHeight - 2, archDepth + 0.1);
    const openingMaterial = new THREE.MeshLambertMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.8
    });
    const opening = new THREE.Mesh(openingGeometry, openingMaterial);
    opening.position.copy(position);
    opening.position.y = archHeight / 2;
    opening.position.z += 0.05;

    // Gallery sign
    const signGeometry = new THREE.PlaneGeometry(archWidth - 1, 3);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const context = canvas.getContext('2d');

    // Draw sign background
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, 512, 192);

    // Draw border
    context.strokeStyle = '#2c3e50';
    context.lineWidth = 8;
    context.strokeRect(4, 4, 504, 184);

    // Draw text
    context.fillStyle = '#2c3e50';
    context.font = 'bold 36px Times';
    context.textAlign = 'center';
    context.fillText(title.toUpperCase(), 256, 60);

    context.font = '24px Times';
    const lines = description.split('\n');
    lines.forEach((line, index) => {
        context.fillText(line, 256, 100 + (index * 30));
    });

    const signTexture = new THREE.CanvasTexture(canvas);
    const signMaterial = new THREE.MeshLambertMaterial({ map: signTexture });
    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.position.copy(position);
    sign.position.y = archHeight - 2;
    sign.position.z += archDepth / 2 + 0.1;

    // Add floating title above the entrance
    const floatingTitleCanvas = document.createElement('canvas');
    floatingTitleCanvas.width = 512;
    floatingTitleCanvas.height = 128;
    const floatingContext = floatingTitleCanvas.getContext('2d');

    // Draw floating title background (semi-transparent)
    floatingContext.fillStyle = 'rgba(44, 62, 80, 0.9)';
    floatingContext.fillRect(0, 0, 512, 128);

    // Draw floating title text
    floatingContext.fillStyle = '#ffffff';
    floatingContext.font = 'bold 32px Arial';
    floatingContext.textAlign = 'center';
    floatingContext.fillText(title.toUpperCase(), 256, 50);

    floatingContext.font = '18px Arial';
    floatingContext.fillStyle = `rgb(${(color >> 16) & 255}, ${(color >> 8) & 255}, ${color & 255})`;
    floatingContext.fillText('CLICK TO ENTER', 256, 80);

    const floatingTexture = new THREE.CanvasTexture(floatingTitleCanvas);
    const floatingMaterial = new THREE.MeshBasicMaterial({
        map: floatingTexture,
        transparent: true,
        opacity: 1.0
    });
    const floatingGeometry = new THREE.PlaneGeometry(8, 2);
    const floatingSign = new THREE.Mesh(floatingGeometry, floatingMaterial);
    floatingSign.position.copy(position);
    floatingSign.position.y = archHeight + 4; // Higher up
    floatingSign.position.z += 2; // Move it forward so it's not hidden behind the arch

    // Gallery entrance glow
    const glowGeometry = new THREE.RingGeometry(0, archWidth, 16);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.copy(position);
    glow.position.y = archHeight / 2;
    glow.position.z += archDepth / 2 + 0.2;

    // Add interactive properties
    arch.userData = { type: 'gallery', name: title, description: description };
    opening.userData = { type: 'gallery', name: title, description: description };
    sign.userData = { type: 'gallery', name: title, description: description };
    floatingSign.userData = { type: 'gallery', name: title, description: description };

    galleryGroup.add(arch);
    galleryGroup.add(opening);
    galleryGroup.add(sign);
    galleryGroup.add(floatingSign);
    galleryGroup.add(glow);

    return galleryGroup;
}

// Add decorative elements
function addDecorations() {
    // Central floor decoration
    const decorationGeometry = new THREE.CylinderGeometry(3, 3, 0.2, 16);
    const decorationMaterial = new THREE.MeshLambertMaterial({ color: 0x3498db });
    const decoration = new THREE.Mesh(decorationGeometry, decorationMaterial);
    decoration.position.set(0, 0.1, 0);
    decoration.receiveShadow = true;
    scene.add(decoration);

    // Museum title on back wall
    const titleCanvas = document.createElement('canvas');
    titleCanvas.width = 1024;
    titleCanvas.height = 256;
    const titleContext = titleCanvas.getContext('2d');

    titleContext.fillStyle = '#2c3e50';
    titleContext.fillRect(0, 0, 1024, 256);

    titleContext.fillStyle = '#ffffff';
    titleContext.font = 'bold 48px Times';
    titleContext.textAlign = 'center';
    titleContext.fillText('DIGITAL PINOY MUSEUM', 512, 80);

    titleContext.font = '32px Times';
    titleContext.fillText('Philippine Pop Culture 2000-2010', 512, 130);

    titleContext.font = 'italic 24px Times';
    titleContext.fillText('"Welcome to our digital time machine"', 512, 180);

    const titleTexture = new THREE.CanvasTexture(titleCanvas);
    const titleMaterial = new THREE.MeshLambertMaterial({ map: titleTexture });
    const titleGeometry = new THREE.PlaneGeometry(20, 5);
    const titlePlane = new THREE.Mesh(titleGeometry, titleMaterial);
    titlePlane.position.set(0, 12, -19.9);
    scene.add(titlePlane);

    // Information pedestals
    createPedestal("Museum Guide", "Explore three wings of\nFilipino digital culture", new THREE.Vector3(-10, 0, 10));
    createPedestal("Exhibition Period", "2000-2010:\nThe Foundational Decade", new THREE.Vector3(10, 0, 10));
}

// Create information pedestal
function createPedestal(title, description, position) {
    const pedestalGroup = new THREE.Group();

    // Pedestal base
    const baseGeometry = new THREE.CylinderGeometry(1.5, 2, 3, 8);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.copy(position);
    base.position.y = 1.5;
    base.castShadow = true;

    // Pedestal top
    const topGeometry = new THREE.CylinderGeometry(1.8, 1.8, 0.3, 16);
    const topMaterial = new THREE.MeshLambertMaterial({ color: 0xa0522d });
    const top = new THREE.Mesh(topGeometry, topMaterial);
    top.position.copy(position);
    top.position.y = 3.15;
    top.castShadow = true;

    // Information plaque
    const plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 256;
    plaqueCanvas.height = 256;
    const plaqueContext = plaqueCanvas.getContext('2d');

    plaqueContext.fillStyle = '#2c3e50';
    plaqueContext.fillRect(0, 0, 256, 256);

    plaqueContext.fillStyle = '#ffffff';
    plaqueContext.font = 'bold 24px Arial';
    plaqueContext.textAlign = 'center';
    plaqueContext.fillText(title, 128, 80);

    plaqueContext.font = '16px Arial';
    const lines = description.split('\n');
    lines.forEach((line, index) => {
        plaqueContext.fillText(line, 128, 120 + (index * 25));
    });

    const plaqueTexture = new THREE.CanvasTexture(plaqueCanvas);
    const plaqueMaterial = new THREE.MeshLambertMaterial({ map: plaqueTexture });
    const plaqueGeometry = new THREE.PlaneGeometry(2, 2);
    const plaque = new THREE.Mesh(plaqueGeometry, plaqueMaterial);
    plaque.position.copy(position);
    plaque.position.y = 4;
    plaque.position.z += 1.1;

    pedestalGroup.add(base);
    pedestalGroup.add(top);
    pedestalGroup.add(plaque);

    scene.add(pedestalGroup);
}

// Set up controls
function setupControls() {
    // Set up pointer lock with error handling - only when explicitly requested
    document.getElementById('controls').addEventListener('click', function() {
        if (!controls.isLocked) {
            renderer.domElement.requestPointerLock().catch(function(error) {
                console.log('Pointer lock request failed:', error);
            });
        }
    });

    // Add double-click to enter first-person mode
    renderer.domElement.addEventListener('dblclick', function() {
        if (!controls.isLocked) {
            renderer.domElement.requestPointerLock().catch(function(error) {
                console.log('Pointer lock request failed:', error);
            });
        }
    });

    document.addEventListener('pointerlockchange', onPointerLockChange, false);
    document.addEventListener('pointerlockerror', onPointerLockError, false);

    // Mouse movement
    document.addEventListener('mousemove', onMouseMove, false);

    // Keyboard controls
    document.addEventListener('keydown', onKeyDown, false);
    document.addEventListener('keyup', onKeyUp, false);

    // Mouse click for interactions
    document.addEventListener('click', onMouseClick, false);

    // Window resize
    window.addEventListener('resize', onWindowResize, false);
}

// Pointer lock event handlers
function onPointerLockChange() {
    if (document.pointerLockElement === renderer.domElement) {
        console.log('Pointer locked');
        controls = { isLocked: true };
    } else {
        console.log('Pointer unlocked');
        controls = { isLocked: false };
    }
}

function onPointerLockError() {
    console.log('Pointer lock error');
}

// Mouse movement handler
function onMouseMove(event) {
    if (document.pointerLockElement === renderer.domElement) {
        const movementX = event.movementX || 0;
        const movementY = event.movementY || 0;

        // Rotate camera based on mouse movement
        camera.rotation.y -= movementX * 0.002;
        camera.rotation.x -= movementY * 0.002;

        // Limit vertical rotation
        camera.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, camera.rotation.x));
    }
}

// Mouse click for interactions
function onMouseClick(event) {
    if (controls.isLocked) {
        // When in pointer lock mode, use center of screen (crosshair)
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    } else {
        // When not in pointer lock mode, use actual mouse position
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
    }

    const intersects = raycaster.intersectObjects(scene.children, true);
    console.log('Raycast intersects:', intersects.length); // Debug log

    for (let intersect of intersects) {
        console.log('Checking object:', intersect.object.userData); // Debug log
        if (intersect.object.userData && intersect.object.userData.type === 'gallery') {
            console.log('Found gallery object:', intersect.object.userData.name); // Debug log
            showGalleryInfo(intersect.object.userData.name, intersect.object.userData.description);
            break;
        }
    }
}

// Keyboard controls
function onKeyDown(event) {
    switch (event.code) {
        case 'KeyW': moveForward = true; break;
        case 'KeyS': moveBackward = true; break;
        case 'KeyA': moveLeft = true; break;
        case 'KeyD': moveRight = true; break;
        case 'Escape':
            if (controls.isLocked) {
                controls.unlock();
            }
            break;
    }
}

function onKeyUp(event) {
    switch (event.code) {
        case 'KeyW': moveForward = false; break;
        case 'KeyS': moveBackward = false; break;
        case 'KeyA': moveLeft = false; break;
        case 'KeyD': moveRight = false; break;
    }
}

// Window resize
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Show gallery information
function showGalleryInfo(name, description) {
    console.log('Gallery clicked:', name); // Debug log
    document.getElementById('gallery-title').textContent = name;
    document.getElementById('gallery-description').textContent = description;
    document.getElementById('gallery-info').style.display = 'block';
    selectedGallery = name;
}

// Close gallery info
function closeGalleryInfo() {
    document.getElementById('gallery-info').style.display = 'none';
    selectedGallery = null;
}

// Enter selected gallery
function enterSelectedGallery() {
    if (selectedGallery) {
        console.log('Entering gallery:', selectedGallery); // Debug log
        // Redirect to the appropriate gallery room
        switch(selectedGallery) {
            case 'Technology Gallery':
                console.log('Redirecting to technology.html');
                window.location.href = 'technology.html';
                break;
            case 'Emotions Hall':
                console.log('Redirecting to emotions.html');
                window.location.href = 'emotions.html';
                break;
            case 'Globalization Wing':
                console.log('Redirecting to globalization.html');
                window.location.href = 'globalization.html';
                break;
            default:
                console.log('Unknown gallery:', selectedGallery);
                alert(`Entering ${selectedGallery}...`);
        }
        closeGalleryInfo();
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    const time = performance.now();
    const delta = (time - prevTime) / 1000;

    // Handle movement with custom controls
    if (controls && controls.isLocked === true) {
        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;

        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();

        if (moveForward || moveBackward) velocity.z -= direction.z * 400.0 * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * 400.0 * delta;

        // Apply movement relative to camera rotation
        const forward = new THREE.Vector3(0, 0, -1);
        forward.applyQuaternion(camera.quaternion);
        forward.y = 0;
        forward.normalize();

        const right = new THREE.Vector3(1, 0, 0);
        right.applyQuaternion(camera.quaternion);
        right.y = 0;
        right.normalize();

        camera.position.add(forward.multiplyScalar(-velocity.z * delta));
        camera.position.add(right.multiplyScalar(-velocity.x * delta));

        // Keep camera within bounds
        camera.position.x = Math.max(-25, Math.min(25, camera.position.x));
        camera.position.z = Math.max(-15, Math.min(15, camera.position.z));
        camera.position.y = Math.max(2, Math.min(15, camera.position.y));
    }

    prevTime = time;

    // Animate gallery entrance glows and floating signs
    const clockTime = clock.getElapsedTime();
    scene.traverse((object) => {
        if (object.material && object.material.color) {
            if (object.material.color.r > 0.5) { // Likely a glow material
                object.material.opacity = 0.3 + Math.sin(clockTime * 2) * 0.1;
            }
        }

        // Animate floating signs (just opacity pulse, no movement)
        if (object.userData && object.userData.type === 'gallery' && object.material && object.material.map) {
            // Make floating signs pulse gently
            object.material.opacity = 0.9 + Math.sin(clockTime * 2) * 0.1;
        }
    });

    renderer.render(scene, camera);
}

// Make functions global
window.closeGalleryInfo = closeGalleryInfo;
window.enterSelectedGallery = enterSelectedGallery;

// Initialize when page loads
window.addEventListener('load', init);