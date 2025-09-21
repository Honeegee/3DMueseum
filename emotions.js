// Emotions Hall - 3D Implementation

// Global variables
let scene, camera, renderer, controls = { isLocked: false };
let emotionExhibits = {};
let raycaster, mouse;
let clock;

// Movement variables
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let prevTime = performance.now();

// Initialize the Emotions Hall
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x2c1810, 50, 200);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 15);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x2c1810);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    document.getElementById('emotions-container').appendChild(renderer.domElement);

    // Initialize raycaster
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Initialize clock
    clock = new THREE.Clock();

    // Create the gallery room
    createEmotionsHall();

    // Add lighting
    addLighting();

    // Create exhibits
    createExhibits();

    // Set up controls
    setupControls();

    // Hide loading screen
    document.getElementById('loading').style.display = 'none';

    // Start the render loop
    animate();
}

// Create the Emotions Hall room
function createEmotionsHall() {
    const hallGroup = new THREE.Group();

    // Floor
    const floorGeometry = new THREE.PlaneGeometry(50, 40);
    const floorMaterial = new THREE.MeshLambertMaterial({
        color: 0x8b1538,
        transparent: true,
        opacity: 0.8
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    hallGroup.add(floor);

    // Walls with warm colors
    const wallMaterial = new THREE.MeshLambertMaterial({ color: 0xf8d7da });

    // Back wall
    const backWallGeometry = new THREE.PlaneGeometry(50, 18);
    const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    backWall.position.set(0, 9, -20);
    backWall.receiveShadow = true;
    hallGroup.add(backWall);

    // Left wall
    const leftWallGeometry = new THREE.PlaneGeometry(40, 18);
    const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    leftWall.position.set(-25, 9, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    hallGroup.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    rightWall.position.set(25, 9, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    hallGroup.add(rightWall);

    // Ceiling
    const ceilingGeometry = new THREE.PlaneGeometry(50, 40);
    const ceilingMaterial = new THREE.MeshLambertMaterial({
        color: 0xe9ecef,
        transparent: true,
        opacity: 0.7
    });
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.position.y = 18;
    ceiling.rotation.x = Math.PI / 2;
    hallGroup.add(ceiling);

    // Gallery title on back wall
    const titleCanvas = document.createElement('canvas');
    titleCanvas.width = 1024;
    titleCanvas.height = 256;
    const titleContext = titleCanvas.getContext('2d');

    titleContext.fillStyle = '#e74c3c';
    titleContext.fillRect(0, 0, 1024, 256);

    titleContext.fillStyle = '#ffffff';
    titleContext.font = 'bold 48px Times';
    titleContext.textAlign = 'center';
    titleContext.fillText('EMOTIONS HALL', 512, 80);

    titleContext.font = '32px Times';
    titleContext.fillText('Filling Digital Spaces with Heart', 512, 130);

    titleContext.font = 'italic 24px Times';
    titleContext.fillText('2000-2010: How Filipinos humanized technology with kilig, laughter, and love', 512, 180);

    const titleTexture = new THREE.CanvasTexture(titleCanvas);
    const titleMaterial = new THREE.MeshLambertMaterial({ map: titleTexture });
    const titleGeometry = new THREE.PlaneGeometry(18, 5);
    const titlePlane = new THREE.Mesh(titleGeometry, titleMaterial);
    titlePlane.position.set(0, 12, -19.9);
    hallGroup.add(titlePlane);

    scene.add(hallGroup);
}

// Add lighting
function addLighting() {
    // Warm ambient light
    const ambientLight = new THREE.AmbientLight(0xff6b47, 0.3);
    scene.add(ambientLight);

    // Spotlights for exhibits with warm tones
    const spotlight1 = new THREE.SpotLight(0xe74c3c, 1.2, 35, Math.PI / 5, 0.5, 1);
    spotlight1.position.set(-15, 15, -10);
    spotlight1.target.position.set(-15, 0, -10);
    spotlight1.castShadow = true;
    scene.add(spotlight1);
    scene.add(spotlight1.target);

    const spotlight2 = new THREE.SpotLight(0xe74c3c, 1.2, 35, Math.PI / 5, 0.5, 1);
    spotlight2.position.set(0, 15, -10);
    spotlight2.target.position.set(0, 0, -10);
    spotlight2.castShadow = true;
    scene.add(spotlight2);
    scene.add(spotlight2.target);

    const spotlight3 = new THREE.SpotLight(0xe74c3c, 1.2, 35, Math.PI / 5, 0.5, 1);
    spotlight3.position.set(15, 15, -10);
    spotlight3.target.position.set(15, 0, -10);
    spotlight3.castShadow = true;
    scene.add(spotlight3);
    scene.add(spotlight3.target);

    // Central warm ceiling light
    const centralLight = new THREE.PointLight(0xffd6cc, 0.8, 50);
    centralLight.position.set(0, 16, 0);
    scene.add(centralLight);
}

// Create exhibits
function createExhibits() {
    // OPM Music Exhibit
    createOPMExhibit(new THREE.Vector3(-15, 0, -12));

    // Teleserye Theater Exhibit
    createTeleserveExhibit(new THREE.Vector3(0, 0, -12));

    // Pacquiao Moments Exhibit
    createPackquiaoExhibit(new THREE.Vector3(15, 0, -12));

    // Faith & Community Exhibit
    createFaithExhibit(new THREE.Vector3(-10, 0, 8));

    // Digital Love Letters Exhibit
    createLoveLettersExhibit(new THREE.Vector3(10, 0, 8));
}

// OPM Music Exhibit
function createOPMExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Music stage setup
    const stageGeometry = new THREE.CylinderGeometry(3, 3, 0.5, 16);
    const stageMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    const stage = new THREE.Mesh(stageGeometry, stageMaterial);
    stage.position.copy(position);
    stage.position.y = 0.25;
    exhibitGroup.add(stage);

    // CD collection display
    const cdPositions = [
        { x: -1, z: -1, artist: "Parokya ni Edgar", color: 0xe74c3c },
        { x: 0, z: -1, artist: "Mayonnaise", color: 0xf39c12 },
        { x: 1, z: -1, artist: "Itchyworms", color: 0x3498db },
        { x: -0.5, z: 0, artist: "Hale", color: 0x9b59b6 },
        { x: 0.5, z: 0, artist: "Rivermaya", color: 0x1abc9c }
    ];

    cdPositions.forEach(cd => {
        const cdGeometry = new THREE.CylinderGeometry(0.6, 0.6, 0.05, 16);
        const cdMaterial = new THREE.MeshLambertMaterial({ color: cd.color });
        const cdMesh = new THREE.Mesh(cdGeometry, cdMaterial);
        cdMesh.position.set(position.x + cd.x, position.y + 1, position.z + cd.z);
        cdMesh.userData = {
            type: 'exhibit',
            name: `${cd.artist} Album`,
            description: `${cd.artist} - Part of the OPM Hugot Era that stirred hearts and emotions. These bands turned love and heartbreak into songs people could feel in their core.`
        };
        exhibitGroup.add(cdMesh);
    });

    // Jukebox
    const jukeboxGeometry = new THREE.BoxGeometry(1.5, 2, 1);
    const jukeboxMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const jukebox = new THREE.Mesh(jukeboxGeometry, jukeboxMaterial);
    jukebox.position.set(position.x + 2, position.y + 1, position.z + 2);
    jukebox.userData = {
        type: 'exhibit',
        name: 'OPM Jukebox',
        description: 'Every song carried the weight of Filipino emotions. From "Harana" to "Jopay" - these melodies became the soundtrack of our digital hearts.'
    };
    exhibitGroup.add(jukebox);

    createExhibitPlaque(
        'OPM Hugot Era',
        '2000-2010',
        'When love and heartbreak found their voice in melodies that touched every Filipino soul',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Teleserye Theater Exhibit
function createTeleserveExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Large TV screen
    const tvGeometry = new THREE.BoxGeometry(4, 3, 0.5);
    const tvMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const tv = new THREE.Mesh(tvGeometry, tvMaterial);
    tv.position.copy(position);
    tv.position.y = 3;
    exhibitGroup.add(tv);

    // TV screen with teleserye scene
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 384;
    const screenContext = screenCanvas.getContext('2d');

    // Create teleserye scene
    screenContext.fillStyle = '#9b59b6';
    screenContext.fillRect(0, 0, 512, 384);

    screenContext.fillStyle = '#ffffff';
    screenContext.font = 'bold 32px Arial';
    screenContext.textAlign = 'center';
    screenContext.fillText('Pangako Sa \'Yo', 256, 80);

    screenContext.font = '20px Arial';
    screenContext.fillText('Kristine Hermosa', 256, 140);
    screenContext.fillText('Jericho Rosales', 256, 170);

    screenContext.font = 'italic 16px Arial';
    screenContext.fillText('"Families crying, laughing, and cheering together"', 256, 250);

    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    const screenMaterial = new THREE.MeshLambertMaterial({ map: screenTexture });
    const screenGeometry = new THREE.PlaneGeometry(3.8, 2.8);
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.copy(position);
    screen.position.y = 3;
    screen.position.z += 0.26;
    screen.userData = {
        type: 'exhibit',
        name: 'Teleserye Theater',
        description: 'Pangako Sa \'Yo, Panday, Marina - families crying, laughing, and cheering together. Shared emotional experiences that united households nightly.'
    };
    exhibitGroup.add(screen);

    // Viewing chairs
    for (let i = -1; i <= 1; i++) {
        const chairGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        const chairMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        const chair = new THREE.Mesh(chairGeometry, chairMaterial);
        chair.position.set(position.x + i * 1.5, position.y + 0.4, position.z + 3);
        exhibitGroup.add(chair);
    }

    createExhibitPlaque(
        'Teleserye Theater',
        '2000-2010',
        'Where families gathered every night to laugh, cry, and dream together',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Pacquiao Moments Exhibit
function createPackquiaoExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Boxing ring
    const ringGeometry = new THREE.CylinderGeometry(3, 3, 0.3, 16);
    const ringMaterial = new THREE.MeshLambertMaterial({ color: 0xe74c3c });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(position);
    ring.position.y = 0.15;
    exhibitGroup.add(ring);

    // Boxing gloves
    const gloveGeometry = new THREE.SphereGeometry(0.4, 16, 16);
    const gloveMaterial = new THREE.MeshLambertMaterial({ color: 0xc0392b });

    const leftGlove = new THREE.Mesh(gloveGeometry, gloveMaterial);
    leftGlove.position.set(position.x - 1, position.y + 1, position.z);
    leftGlove.userData = {
        type: 'exhibit',
        name: 'Pacquiao\'s Gloves',
        description: 'Every victory turned the entire nation into one big barkada. Empty streets during fight nights, explosive celebrations after each win. Manny united us in pride.'
    };
    exhibitGroup.add(leftGlove);

    const rightGlove = new THREE.Mesh(gloveGeometry, gloveMaterial);
    rightGlove.position.set(position.x + 1, position.y + 1, position.z);
    rightGlove.userData = {
        type: 'exhibit',
        name: 'Pacquiao\'s Legacy',
        description: 'From Erik Morales to the world stage - Pacquiao fights brought goosebumps, cheers, and national pride that resonated in every corner of the Philippines.'
    };
    exhibitGroup.add(rightGlove);

    // Championship belt
    const beltGeometry = new THREE.TorusGeometry(0.8, 0.2, 8, 16);
    const beltMaterial = new THREE.MeshLambertMaterial({ color: 0xf1c40f });
    const belt = new THREE.Mesh(beltGeometry, beltMaterial);
    belt.position.set(position.x, position.y + 1.5, position.z);
    belt.rotation.x = Math.PI / 2;
    exhibitGroup.add(belt);

    createExhibitPlaque(
        'Pacquiao Moments',
        '2005-2010',
        'When one man\'s victories became an entire nation\'s celebration',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Faith & Community Exhibit
function createFaithExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Church/gathering space
    const altarGeometry = new THREE.BoxGeometry(4, 1, 2);
    const altarMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    const altar = new THREE.Mesh(altarGeometry, altarMaterial);
    altar.position.copy(position);
    altar.position.y = 0.5;
    exhibitGroup.add(altar);

    // Cross
    const crossGeometry = new THREE.BoxGeometry(0.2, 2, 0.2);
    const crossMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
    const crossVertical = new THREE.Mesh(crossGeometry, crossMaterial);
    crossVertical.position.set(position.x, position.y + 2, position.z);
    exhibitGroup.add(crossVertical);

    const crossHorizontal = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 0.2), crossMaterial);
    crossHorizontal.position.set(position.x, position.y + 2.3, position.z);
    crossHorizontal.userData = {
        type: 'exhibit',
        name: 'Faith & Community',
        description: 'El Shaddai gatherings at Luneta, Black Nazarene processions, Bro. Eli Soriano\'s broadcasts - faith gave Filipinos comfort, belonging, and spiritual uplift in the digital age.'
    };
    exhibitGroup.add(crossHorizontal);

    // Speakers for broadcasts
    const speakerGeometry = new THREE.BoxGeometry(0.5, 0.8, 0.3);
    const speakerMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });

    for (let i = -1; i <= 1; i += 2) {
        const speaker = new THREE.Mesh(speakerGeometry, speakerMaterial);
        speaker.position.set(position.x + i * 2, position.y + 1.5, position.z + 1);
        exhibitGroup.add(speaker);
    }

    createExhibitPlaque(
        'Faith & Community',
        '2000-2010',
        'Digital broadcasts and massive gatherings strengthened Filipino spiritual connections',
        new THREE.Vector3(position.x, position.y - 1, position.z + 3)
    );

    scene.add(exhibitGroup);
}

// Digital Love Letters Exhibit
function createLoveLettersExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Friendster testimonial wall
    const testimonials = [
        'You\'re the best friend ever!',
        'Thanks for always being there',
        'Barkada for life!',
        'You make me smile everyday',
        'True friend pa more!'
    ];

    testimonials.forEach((testimonial, index) => {
        const letterCanvas = document.createElement('canvas');
        letterCanvas.width = 256;
        letterCanvas.height = 192;
        const letterContext = letterCanvas.getContext('2d');

        letterContext.fillStyle = '#3498db';
        letterContext.fillRect(0, 0, 256, 192);

        letterContext.strokeStyle = '#ffffff';
        letterContext.lineWidth = 4;
        letterContext.strokeRect(8, 8, 240, 176);

        letterContext.fillStyle = '#ffffff';
        letterContext.font = '16px Arial';
        letterContext.textAlign = 'center';
        letterContext.fillText('Friendster Testimonial', 128, 40);

        letterContext.font = '14px Arial';
        const words = testimonial.split(' ');
        let line = '';
        let y = 80;

        words.forEach(word => {
            const testLine = line + word + ' ';
            const metrics = letterContext.measureText(testLine);
            if (metrics.width > 200 && line !== '') {
                letterContext.fillText(line, 128, y);
                line = word + ' ';
                y += 20;
            } else {
                line = testLine;
            }
        });
        letterContext.fillText(line, 128, y);

        const letterTexture = new THREE.CanvasTexture(letterCanvas);
        const letterMaterial = new THREE.MeshLambertMaterial({ map: letterTexture });
        const letterGeometry = new THREE.PlaneGeometry(2, 1.5);
        const letter = new THREE.Mesh(letterGeometry, letterMaterial);
        letter.position.set(
            position.x + (index - 2) * 1.2,
            position.y + 2 + Math.sin(index) * 0.3,
            position.z
        );
        letter.userData = {
            type: 'exhibit',
            name: 'Friendster Testimonials',
            description: `"${testimonial}" - Testimonials became love letters of friendship, carefully written to make our barkada feel special.`
        };
        exhibitGroup.add(letter);
    });

    createExhibitPlaque(
        'Digital Love Letters',
        '2002-2008',
        'When friendship found new ways to express itself through testimonials and walls',
        new THREE.Vector3(position.x, position.y - 1, position.z + 3)
    );

    scene.add(exhibitGroup);
}

// Create exhibit plaque (same as technology gallery)
function createExhibitPlaque(title, period, description, position) {
    const plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 512;
    plaqueCanvas.height = 256;
    const plaqueContext = plaqueCanvas.getContext('2d');

    plaqueContext.fillStyle = '#e74c3c';
    plaqueContext.fillRect(0, 0, 512, 256);

    plaqueContext.strokeStyle = '#ffffff';
    plaqueContext.lineWidth = 4;
    plaqueContext.strokeRect(4, 4, 504, 248);

    plaqueContext.fillStyle = '#ffffff';
    plaqueContext.font = 'bold 24px Arial';
    plaqueContext.textAlign = 'center';
    plaqueContext.fillText(title, 256, 50);

    plaqueContext.fillStyle = '#f8d7da';
    plaqueContext.font = '18px Arial';
    plaqueContext.fillText(period, 256, 80);

    plaqueContext.fillStyle = '#ffffff';
    plaqueContext.font = '14px Arial';
    const words = description.split(' ');
    let line = '';
    let y = 120;

    words.forEach(word => {
        const testLine = line + word + ' ';
        const metrics = plaqueContext.measureText(testLine);
        if (metrics.width > 480 && line !== '') {
            plaqueContext.fillText(line, 256, y);
            line = word + ' ';
            y += 20;
        } else {
            line = testLine;
        }
    });
    plaqueContext.fillText(line, 256, y);

    const plaqueTexture = new THREE.CanvasTexture(plaqueCanvas);
    const plaqueMaterial = new THREE.MeshLambertMaterial({ map: plaqueTexture });
    const plaqueGeometry = new THREE.PlaneGeometry(4, 2);
    const plaque = new THREE.Mesh(plaqueGeometry, plaqueMaterial);
    plaque.position.copy(position);
    scene.add(plaque);
}

// Controls and functions (same pattern as technology gallery)
function setupControls() {
    renderer.domElement.addEventListener('click', function() {
        if (!controls.isLocked) {
            renderer.domElement.requestPointerLock().catch(function(error) {
                console.log('Pointer lock request failed:', error);
            });
        }
    });

    document.addEventListener('pointerlockchange', onPointerLockChange, false);
    document.addEventListener('mousemove', onMouseMove, false);
    document.addEventListener('keydown', onKeyDown, false);
    document.addEventListener('keyup', onKeyUp, false);
    document.addEventListener('click', onMouseClick, false);
    window.addEventListener('resize', onWindowResize, false);
}

function onPointerLockChange() {
    if (document.pointerLockElement === renderer.domElement) {
        controls = { isLocked: true };
    } else {
        controls = { isLocked: false };
    }
}

function onMouseMove(event) {
    if (document.pointerLockElement === renderer.domElement) {
        const movementX = event.movementX || 0;
        const movementY = event.movementY || 0;

        camera.rotation.y -= movementX * 0.002;
        camera.rotation.x -= movementY * 0.002;
        camera.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, camera.rotation.x));
    }
}

function onMouseClick(event) {
    if (controls && controls.isLocked) {
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        const intersects = raycaster.intersectObjects(scene.children, true);

        for (let intersect of intersects) {
            if (intersect.object.userData.type === 'exhibit') {
                showExhibitInfo(intersect.object.userData.name, intersect.object.userData.description);
                break;
            }
        }
    }
}

function onKeyDown(event) {
    switch (event.code) {
        case 'KeyW': moveForward = true; break;
        case 'KeyS': moveBackward = true; break;
        case 'KeyA': moveLeft = true; break;
        case 'KeyD': moveRight = true; break;
        case 'Escape':
            if (controls && controls.isLocked) {
                document.exitPointerLock();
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

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function showExhibitInfo(name, description) {
    alert(`${name}\n\n${description}`);
}

function backToHall() {
    window.location.href = 'museum3d.html';
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    const time = performance.now();
    const delta = (time - prevTime) / 1000;

    if (controls && controls.isLocked === true) {
        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;

        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();

        if (moveForward || moveBackward) velocity.z -= direction.z * 400.0 * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * 400.0 * delta;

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

        camera.position.x = Math.max(-22, Math.min(22, camera.position.x));
        camera.position.z = Math.max(-17, Math.min(17, camera.position.z));
        camera.position.y = Math.max(2, Math.min(15, camera.position.y));
    }

    prevTime = time;
    renderer.render(scene, camera);
}

// Make functions global
window.backToHall = backToHall;

// Initialize when page loads
window.addEventListener('load', init);