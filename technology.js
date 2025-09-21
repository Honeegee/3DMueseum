// Technology Gallery - 3D Implementation

// Global variables
let scene, camera, renderer, controls = { isLocked: false };
let techExhibits = {};
let raycaster, mouse;
let clock;

// Movement variables
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let prevTime = performance.now();

// Initialize the Technology Gallery
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x1a1a2e, 50, 200);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 15);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x1a1a2e);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    document.getElementById('tech-container').appendChild(renderer.domElement);

    // Initialize raycaster
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Initialize clock
    clock = new THREE.Clock();

    // Create the gallery room
    createTechGallery();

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

// Create the Technology Gallery room
function createTechGallery() {
    const galleryGroup = new THREE.Group();

    // Floor
    const floorGeometry = new THREE.PlaneGeometry(40, 30);
    const floorMaterial = new THREE.MeshLambertMaterial({
        color: 0x2c3e50,
        transparent: true,
        opacity: 0.9
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    galleryGroup.add(floor);

    // Walls
    const wallMaterial = new THREE.MeshLambertMaterial({ color: 0xecf0f1 });

    // Back wall
    const backWallGeometry = new THREE.PlaneGeometry(40, 15);
    const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    backWall.position.set(0, 7.5, -15);
    backWall.receiveShadow = true;
    galleryGroup.add(backWall);

    // Left wall
    const leftWallGeometry = new THREE.PlaneGeometry(30, 15);
    const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    leftWall.position.set(-20, 7.5, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    galleryGroup.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    rightWall.position.set(20, 7.5, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    galleryGroup.add(rightWall);

    // Ceiling
    const ceilingGeometry = new THREE.PlaneGeometry(40, 30);
    const ceilingMaterial = new THREE.MeshLambertMaterial({
        color: 0xe9ecef,
        transparent: true,
        opacity: 0.8
    });
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.position.y = 15;
    ceiling.rotation.x = Math.PI / 2;
    galleryGroup.add(ceiling);

    // Gallery title on back wall
    const titleCanvas = document.createElement('canvas');
    titleCanvas.width = 1024;
    titleCanvas.height = 256;
    const titleContext = titleCanvas.getContext('2d');

    titleContext.fillStyle = '#3498db';
    titleContext.fillRect(0, 0, 1024, 256);

    titleContext.fillStyle = '#ffffff';
    titleContext.font = 'bold 48px Times';
    titleContext.textAlign = 'center';
    titleContext.fillText('TECHNOLOGY GALLERY', 512, 80);

    titleContext.font = '32px Times';
    titleContext.fillText('More Than Machines', 512, 130);

    titleContext.font = 'italic 24px Times';
    titleContext.fillText('2000-2010: When technology became part of our barkada', 512, 180);

    const titleTexture = new THREE.CanvasTexture(titleCanvas);
    const titleMaterial = new THREE.MeshLambertMaterial({ map: titleTexture });
    const titleGeometry = new THREE.PlaneGeometry(15, 4);
    const titlePlane = new THREE.Mesh(titleGeometry, titleMaterial);
    titlePlane.position.set(0, 10, -14.9);
    galleryGroup.add(titlePlane);

    scene.add(galleryGroup);
}

// Add lighting
function addLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);

    // Spotlights for exhibits
    const spotlight1 = new THREE.SpotLight(0x3498db, 1, 30, Math.PI / 6, 0.5, 1);
    spotlight1.position.set(-12, 12, -8);
    spotlight1.target.position.set(-12, 0, -8);
    spotlight1.castShadow = true;
    scene.add(spotlight1);
    scene.add(spotlight1.target);

    const spotlight2 = new THREE.SpotLight(0x3498db, 1, 30, Math.PI / 6, 0.5, 1);
    spotlight2.position.set(0, 12, -8);
    spotlight2.target.position.set(0, 0, -8);
    spotlight2.castShadow = true;
    scene.add(spotlight2);
    scene.add(spotlight2.target);

    const spotlight3 = new THREE.SpotLight(0x3498db, 1, 30, Math.PI / 6, 0.5, 1);
    spotlight3.position.set(12, 12, -8);
    spotlight3.target.position.set(12, 0, -8);
    spotlight3.castShadow = true;
    scene.add(spotlight3);
    scene.add(spotlight3.target);

    // Central ceiling light
    const centralLight = new THREE.PointLight(0xffffff, 0.6, 40);
    centralLight.position.set(0, 13, 0);
    scene.add(centralLight);
}

// Create exhibits
function createExhibits() {
    // Nokia Phone Exhibit
    createNokiaExhibit(new THREE.Vector3(-12, 0, -10));

    // Internet Café Exhibit
    createInternetCafeExhibit(new THREE.Vector3(0, 0, -10));

    // Social Media Evolution Exhibit
    createSocialMediaExhibit(new THREE.Vector3(12, 0, -10));

    // Text Messaging Exhibit
    createTextMessagingExhibit(new THREE.Vector3(-8, 0, 5));

    // Gaming Culture Exhibit
    createGamingExhibit(new THREE.Vector3(8, 0, 5));
}

// Nokia Phone Exhibit
function createNokiaExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Display case
    const caseGeometry = new THREE.BoxGeometry(4, 6, 3);
    const caseMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
        roughness: 0.1,
        metalness: 0.1
    });
    const displayCase = new THREE.Mesh(caseGeometry, caseMaterial);
    displayCase.position.copy(position);
    displayCase.position.y = 3;
    exhibitGroup.add(displayCase);

    // Nokia phone model
    const phoneGeometry = new THREE.BoxGeometry(0.8, 1.5, 0.3);
    const phoneMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const phone = new THREE.Mesh(phoneGeometry, phoneMaterial);
    phone.position.copy(position);
    phone.position.y = 2;
    phone.userData = {
        type: 'exhibit',
        name: 'Nokia 3310',
        description: 'The indestructible phone that made texting the national pastime. Filipinos sent over 350 million text messages daily, making the Philippines the texting capital of the world.'
    };
    exhibitGroup.add(phone);

    // Phone screen
    const screenGeometry = new THREE.PlaneGeometry(0.5, 0.3);
    const screenMaterial = new THREE.MeshLambertMaterial({ color: 0x1abc9c });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.copy(position);
    screen.position.y = 2.3;
    screen.position.z += 0.16;
    exhibitGroup.add(screen);

    // Plaque
    createExhibitPlaque(
        'Nokia 3310',
        '2000-2005',
        'The phone that connected every Filipino family. Snake game included!',
        new THREE.Vector3(position.x, position.y - 1, position.z + 2)
    );

    scene.add(exhibitGroup);
}

// Internet Café Exhibit
function createInternetCafeExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Computer setup
    const monitorGeometry = new THREE.BoxGeometry(2, 1.5, 0.3);
    const monitorMaterial = new THREE.MeshLambertMaterial({ color: 0x34495e });
    const monitor = new THREE.Mesh(monitorGeometry, monitorMaterial);
    monitor.position.copy(position);
    monitor.position.y = 2;
    monitor.userData = {
        type: 'exhibit',
        name: 'Internet Café Station',
        description: 'Modern-day plazas where strangers became teammates. Counter-Strike, DOTA, and friendships forged over late-night gaming sessions. "Tara DOTA!"'
    };
    exhibitGroup.add(monitor);

    // Screen
    const screenGeometry = new THREE.PlaneGeometry(1.8, 1.3);
    const screenMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.copy(position);
    screen.position.y = 2;
    screen.position.z += 0.16;
    exhibitGroup.add(screen);

    // Game interface
    const gameCanvas = document.createElement('canvas');
    gameCanvas.width = 256;
    gameCanvas.height = 192;
    const gameContext = gameCanvas.getContext('2d');

    gameContext.fillStyle = '#2c3e50';
    gameContext.fillRect(0, 0, 256, 192);

    gameContext.fillStyle = '#e74c3c';
    gameContext.font = 'bold 20px Arial';
    gameContext.textAlign = 'center';
    gameContext.fillText('Counter-Strike', 128, 50);

    gameContext.fillStyle = '#3498db';
    gameContext.font = '14px Arial';
    gameContext.fillText('Terrorists Win!', 128, 80);
    gameContext.fillText('Score: 16-14', 128, 110);

    const gameTexture = new THREE.CanvasTexture(gameCanvas);
    const gameInterfaceMaterial = new THREE.MeshLambertMaterial({ map: gameTexture });
    const gameInterface = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), gameInterfaceMaterial);
    gameInterface.position.copy(position);
    gameInterface.position.y = 2;
    gameInterface.position.z += 0.17;
    exhibitGroup.add(gameInterface);

    // Keyboard
    const keyboardGeometry = new THREE.BoxGeometry(1.5, 0.1, 0.5);
    const keyboardMaterial = new THREE.MeshLambertMaterial({ color: 0x95a5a6 });
    const keyboard = new THREE.Mesh(keyboardGeometry, keyboardMaterial);
    keyboard.position.copy(position);
    keyboard.position.y = 1;
    keyboard.position.z += 1;
    exhibitGroup.add(keyboard);

    createExhibitPlaque(
        'Internet Café Culture',
        '2000-2010',
        'Where friendships were forged and legends were born. "Pakbet tayo!"',
        new THREE.Vector3(position.x, position.y - 1, position.z + 2)
    );

    scene.add(exhibitGroup);
}

// Social Media Evolution Exhibit
function createSocialMediaExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Three panels showing evolution
    const panelGeometry = new THREE.PlaneGeometry(2, 3);

    // Friendster panel
    const friendsterCanvas = document.createElement('canvas');
    friendsterCanvas.width = 256;
    friendsterCanvas.height = 384;
    const friendsterContext = friendsterCanvas.getContext('2d');

    friendsterContext.fillStyle = '#ffffff';
    friendsterContext.fillRect(0, 0, 256, 384);

    friendsterContext.fillStyle = '#ff6b35';
    friendsterContext.fillRect(0, 0, 256, 60);

    friendsterContext.fillStyle = '#ffffff';
    friendsterContext.font = 'bold 24px Arial';
    friendsterContext.textAlign = 'center';
    friendsterContext.fillText('Friendster', 128, 40);

    friendsterContext.fillStyle = '#2c3e50';
    friendsterContext.font = '16px Arial';
    friendsterContext.fillText('Profile Picture', 128, 120);
    friendsterContext.fillText('Testimonials', 128, 160);
    friendsterContext.fillText('Top 8 Friends', 128, 200);
    friendsterContext.fillText('Favorite Song', 128, 240);

    const friendsterTexture = new THREE.CanvasTexture(friendsterCanvas);
    const friendsterMaterial = new THREE.MeshLambertMaterial({ map: friendsterTexture });
    const friendsterPanel = new THREE.Mesh(panelGeometry, friendsterMaterial);
    friendsterPanel.position.set(position.x - 2, position.y + 2, position.z);
    friendsterPanel.userData = {
        type: 'exhibit',
        name: 'Friendster Era',
        description: 'Our first digital homes. Testimonials became love letters of friendship, carefully written to make our barkada feel special. Remember choosing your top 8?'
    };
    exhibitGroup.add(friendsterPanel);

    createExhibitPlaque(
        'Social Media Evolution',
        '2002-2008',
        'From Friendster testimonials to Facebook walls - our digital friendships evolved',
        new THREE.Vector3(position.x, position.y - 1, position.z + 2)
    );

    scene.add(exhibitGroup);
}

// Text Messaging Exhibit
function createTextMessagingExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Message bubble wall
    const bubbleGeometry = new THREE.SphereGeometry(1, 16, 16);
    const bubbleMaterial = new THREE.MeshLambertMaterial({ color: 0x3498db });

    const messages = [
        'Good morning, ingat lagi',
        'Gud pm, kumain ka na?',
        'Tnx 4 da swt msg',
        'Miss u na agad',
        'Lab u 2 beb'
    ];

    messages.forEach((message, index) => {
        const bubble = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
        bubble.position.set(
            position.x + (index - 2) * 1.5,
            position.y + 2 + Math.sin(index) * 0.5,
            position.z
        );
        bubble.userData = {
            type: 'exhibit',
            name: 'Text Message Poetry',
            description: `"${message}" - 160 characters of pure emotion. Filipinos turned SMS into an art form, creating a new language of digital poetry.`
        };
        exhibitGroup.add(bubble);
    });

    createExhibitPlaque(
        'Text Message Poetry',
        '2000-2010',
        '160 characters that connected hearts across the archipelago',
        new THREE.Vector3(position.x, position.y - 1, position.z + 2)
    );

    scene.add(exhibitGroup);
}

// Gaming Culture Exhibit
function createGamingExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Gaming setup with multiple games
    const gameLogos = ['DOTA', 'Ragnarok', 'Counter-Strike'];

    gameLogos.forEach((game, index) => {
        const logoCanvas = document.createElement('canvas');
        logoCanvas.width = 128;
        logoCanvas.height = 128;
        const logoContext = logoCanvas.getContext('2d');

        const colors = ['#e74c3c', '#f39c12', '#3498db'];
        logoContext.fillStyle = colors[index];
        logoContext.fillRect(0, 0, 128, 128);

        logoContext.fillStyle = '#ffffff';
        logoContext.font = 'bold 16px Arial';
        logoContext.textAlign = 'center';
        logoContext.fillText(game, 64, 70);

        const logoTexture = new THREE.CanvasTexture(logoCanvas);
        const logoMaterial = new THREE.MeshLambertMaterial({ map: logoTexture });
        const logoGeometry = new THREE.PlaneGeometry(1.5, 1.5);
        const logo = new THREE.Mesh(logoGeometry, logoMaterial);
        logo.position.set(
            position.x + (index - 1) * 2,
            position.y + 2,
            position.z
        );
        logo.userData = {
            type: 'exhibit',
            name: `${game} Gaming`,
            description: `${game} dominated internet cafés across the Philippines. Late-night gaming sessions created lasting friendships and legendary moments.`
        };
        exhibitGroup.add(logo);
    });

    createExhibitPlaque(
        'Gaming Culture',
        '2000-2010',
        'Where legends were born and friendships were forged in battle',
        new THREE.Vector3(position.x, position.y - 1, position.z + 2)
    );

    scene.add(exhibitGroup);
}

// Create exhibit plaque
function createExhibitPlaque(title, period, description, position) {
    const plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 512;
    plaqueCanvas.height = 256;
    const plaqueContext = plaqueCanvas.getContext('2d');

    plaqueContext.fillStyle = '#2c3e50';
    plaqueContext.fillRect(0, 0, 512, 256);

    plaqueContext.strokeStyle = '#3498db';
    plaqueContext.lineWidth = 4;
    plaqueContext.strokeRect(4, 4, 504, 248);

    plaqueContext.fillStyle = '#ffffff';
    plaqueContext.font = 'bold 24px Arial';
    plaqueContext.textAlign = 'center';
    plaqueContext.fillText(title, 256, 50);

    plaqueContext.fillStyle = '#3498db';
    plaqueContext.font = '18px Arial';
    plaqueContext.fillText(period, 256, 80);

    plaqueContext.fillStyle = '#ecf0f1';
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

// Set up controls (same as main hall)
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

// Back to main hall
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

        camera.position.x = Math.max(-18, Math.min(18, camera.position.x));
        camera.position.z = Math.max(-12, Math.min(12, camera.position.z));
        camera.position.y = Math.max(2, Math.min(12, camera.position.y));
    }

    prevTime = time;
    renderer.render(scene, camera);
}

// Make functions global
window.backToHall = backToHall;

// Initialize when page loads
window.addEventListener('load', init);