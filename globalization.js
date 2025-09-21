// Globalization Wing - 3D Implementation

// Global variables
let scene, camera, renderer, controls = { isLocked: false };
let globalExhibits = {};
let raycaster, mouse;
let clock;

// Movement variables
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let prevTime = performance.now();

// Initialize the Globalization Wing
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

    document.getElementById('global-container').appendChild(renderer.domElement);

    // Initialize raycaster
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Initialize clock
    clock = new THREE.Clock();

    // Create the gallery room
    createGlobalizationWing();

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

// Create the Globalization Wing room
function createGlobalizationWing() {
    const wingGroup = new THREE.Group();

    // Floor with world map pattern
    const floorGeometry = new THREE.PlaneGeometry(60, 45);
    const floorMaterial = new THREE.MeshLambertMaterial({
        color: 0x2c3e50,
        transparent: true,
        opacity: 0.9
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    wingGroup.add(floor);

    // Walls with international feel
    const wallMaterial = new THREE.MeshLambertMaterial({ color: 0xf8f9fa });

    // Back wall
    const backWallGeometry = new THREE.PlaneGeometry(60, 20);
    const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    backWall.position.set(0, 10, -22);
    backWall.receiveShadow = true;
    wingGroup.add(backWall);

    // Left wall
    const leftWallGeometry = new THREE.PlaneGeometry(45, 20);
    const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    leftWall.position.set(-30, 10, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    wingGroup.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
    rightWall.position.set(30, 10, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    wingGroup.add(rightWall);

    // Ceiling
    const ceilingGeometry = new THREE.PlaneGeometry(60, 45);
    const ceilingMaterial = new THREE.MeshLambertMaterial({
        color: 0xe9ecef,
        transparent: true,
        opacity: 0.8
    });
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.position.y = 20;
    ceiling.rotation.x = Math.PI / 2;
    wingGroup.add(ceiling);

    // Gallery title on back wall
    const titleCanvas = document.createElement('canvas');
    titleCanvas.width = 1024;
    titleCanvas.height = 256;
    const titleContext = titleCanvas.getContext('2d');

    titleContext.fillStyle = '#f39c12';
    titleContext.fillRect(0, 0, 1024, 256);

    titleContext.fillStyle = '#ffffff';
    titleContext.font = 'bold 48px Times';
    titleContext.textAlign = 'center';
    titleContext.fillText('GLOBALIZATION WING', 512, 80);

    titleContext.font = '32px Times';
    titleContext.fillText('The World Knocks on Our Doors', 512, 130);

    titleContext.font = 'italic 24px Times';
    titleContext.fillText('2000-2010: How we made global culture uniquely Filipino', 512, 180);

    const titleTexture = new THREE.CanvasTexture(titleCanvas);
    const titleMaterial = new THREE.MeshLambertMaterial({ map: titleTexture });
    const titleGeometry = new THREE.PlaneGeometry(20, 5);
    const titlePlane = new THREE.Mesh(titleGeometry, titleMaterial);
    titlePlane.position.set(0, 13, -21.9);
    wingGroup.add(titlePlane);

    scene.add(wingGroup);
}

// Add lighting
function addLighting() {
    // Ambient light with international feel
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);

    // Spotlights with different colors representing different cultures
    const spotlight1 = new THREE.SpotLight(0xe74c3c, 1, 40, Math.PI / 5, 0.5, 1); // Korean
    spotlight1.position.set(-18, 16, -12);
    spotlight1.target.position.set(-18, 0, -12);
    spotlight1.castShadow = true;
    scene.add(spotlight1);
    scene.add(spotlight1.target);

    const spotlight2 = new THREE.SpotLight(0x3498db, 1, 40, Math.PI / 5, 0.5, 1); // American
    spotlight2.position.set(0, 16, -12);
    spotlight2.target.position.set(0, 0, -12);
    spotlight2.castShadow = true;
    scene.add(spotlight2);
    scene.add(spotlight2.target);

    const spotlight3 = new THREE.SpotLight(0xf39c12, 1, 40, Math.PI / 5, 0.5, 1); // Filipino fusion
    spotlight3.position.set(18, 16, -12);
    spotlight3.target.position.set(18, 0, -12);
    spotlight3.castShadow = true;
    scene.add(spotlight3);
    scene.add(spotlight3.target);

    // Central warm light
    const centralLight = new THREE.PointLight(0xffffff, 0.8, 60);
    centralLight.position.set(0, 18, 0);
    scene.add(centralLight);
}

// Create exhibits
function createExhibits() {
    // K-Drama Wave Exhibit
    createKDramaExhibit(new THREE.Vector3(-18, 0, -15));

    // Hollywood vs Pinoy Cinema Exhibit
    createCinemaExhibit(new THREE.Vector3(0, 0, -15));

    // Reality TV Filipino Style Exhibit
    createRealityTVExhibit(new THREE.Vector3(18, 0, -15));

    // Cultural Fusion Gallery
    createCulturalFusionExhibit(new THREE.Vector3(-12, 0, 8));

    // Global Music Local Heart Exhibit
    createMusicFusionExhibit(new THREE.Vector3(12, 0, 8));
}

// K-Drama Wave Exhibit
function createKDramaExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Korean drama theater setup
    const theaterGeometry = new THREE.BoxGeometry(5, 4, 1);
    const theaterMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const theater = new THREE.Mesh(theaterGeometry, theaterMaterial);
    theater.position.copy(position);
    theater.position.y = 2;
    exhibitGroup.add(theater);

    // K-Drama screen
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 384;
    const screenContext = screenCanvas.getContext('2d');

    // Korean flag colors
    screenContext.fillStyle = '#e74c3c';
    screenContext.fillRect(0, 0, 512, 384);

    screenContext.fillStyle = '#ffffff';
    screenContext.font = 'bold 32px Arial';
    screenContext.textAlign = 'center';
    screenContext.fillText('K-Drama Fever', 256, 80);

    screenContext.font = '24px Arial';
    screenContext.fillText('Endless Love', 256, 140);
    screenContext.fillText('Boys Over Flowers', 256, 170);
    screenContext.fillText('Full House', 256, 200);

    screenContext.font = 'italic 16px Arial';
    screenContext.fillText('Filipino fans made acoustic covers of OSTs!', 256, 250);

    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    const screenMaterial = new THREE.MeshLambertMaterial({ map: screenTexture });
    const screenGeometry = new THREE.PlaneGeometry(4.8, 3.6);
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.copy(position);
    screen.position.y = 2;
    screen.position.z += 0.51;
    screen.userData = {
        type: 'exhibit',
        name: 'K-Drama Wave',
        description: 'Endless Love, Boys Over Flowers, Full House - Korean dramas captured Filipino hearts. We didn\'t just watch; we made acoustic covers of OSTs and learned Korean phrases!'
    };
    exhibitGroup.add(screen);

    // DVD collection
    const kdramaShows = ['Endless Love', 'Boys Over Flowers', 'Full House', 'Winter Sonata'];
    kdramaShows.forEach((show, index) => {
        const dvdGeometry = new THREE.BoxGeometry(0.3, 1.5, 0.1);
        const dvdMaterial = new THREE.MeshLambertMaterial({ color: 0xe74c3c });
        const dvd = new THREE.Mesh(dvdGeometry, dvdMaterial);
        dvd.position.set(
            position.x - 3 + index * 0.4,
            position.y + 1,
            position.z + 2
        );
        dvd.userData = {
            type: 'exhibit',
            name: show,
            description: `${show} - Part of the K-Drama wave that swept the Philippines. Filipino viewers connected deeply with Korean emotions and storytelling.`
        };
        exhibitGroup.add(dvd);
    });

    createExhibitPlaque(
        'K-Drama Invasion',
        '2003-2010',
        'When Korean emotions met Filipino hearts - a perfect cultural match',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Hollywood vs Pinoy Cinema Exhibit
function createCinemaExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Dual cinema setup
    const leftScreen = createMovieScreen('Hollywood', ['Harry Potter', 'Lord of the Rings', 'Twilight'], 0x3498db);
    leftScreen.position.set(position.x - 3, position.y + 2, position.z);
    leftScreen.userData = {
        type: 'exhibit',
        name: 'Hollywood Blockbusters',
        description: 'Harry Potter, Lord of the Rings, Twilight - global hits that Filipinos embraced while still celebrating local stories.'
    };
    exhibitGroup.add(leftScreen);

    const rightScreen = createMovieScreen('Pinoy Cinema', ['Batad Sa Paang Palay', 'Kubrador', 'Death March'], 0xf39c12);
    rightScreen.position.set(position.x + 3, position.y + 2, position.z);
    rightScreen.userData = {
        type: 'exhibit',
        name: 'Filipino Independent Films',
        description: 'Batad Sa Paang Palay, Kubrador - local stories that proved Filipino cinema had global appeal and artistic merit.'
    };
    exhibitGroup.add(rightScreen);

    // Film reels
    const reelGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.3, 16);
    const hollywoodReelMaterial = new THREE.MeshLambertMaterial({ color: 0x3498db });
    const pinoyReelMaterial = new THREE.MeshLambertMaterial({ color: 0xf39c12 });

    const hollywoodReel = new THREE.Mesh(reelGeometry, hollywoodReelMaterial);
    hollywoodReel.position.set(position.x - 2, position.y + 0.5, position.z + 2);
    exhibitGroup.add(hollywoodReel);

    const pinoyReel = new THREE.Mesh(reelGeometry, pinoyReelMaterial);
    pinoyReel.position.set(position.x + 2, position.y + 0.5, position.z + 2);
    exhibitGroup.add(pinoyReel);

    createExhibitPlaque(
        'Cinema Comparison',
        '2000-2010',
        'Global blockbusters met local masterpieces - proving Filipino stories had world-class power',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Reality TV Filipino Style Exhibit
function createRealityTVExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Big Brother house replica
    const houseGeometry = new THREE.BoxGeometry(6, 3, 4);
    const houseMaterial = new THREE.MeshLambertMaterial({ color: 0xe67e22 });
    const house = new THREE.Mesh(houseGeometry, houseMaterial);
    house.position.copy(position);
    house.position.y = 1.5;
    exhibitGroup.add(house);

    // PBB logo screen
    const pbbCanvas = document.createElement('canvas');
    pbbCanvas.width = 256;
    pbbCanvas.height = 256;
    const pbbContext = pbbCanvas.getContext('2d');

    pbbContext.fillStyle = '#e67e22';
    pbbContext.fillRect(0, 0, 256, 256);

    pbbContext.fillStyle = '#ffffff';
    pbbContext.font = 'bold 32px Arial';
    pbbContext.textAlign = 'center';
    pbbContext.fillText('PBB', 128, 80);

    pbbContext.font = '20px Arial';
    pbbContext.fillText('Pinoy Big Brother', 128, 110);

    pbbContext.font = '16px Arial';
    pbbContext.fillText('Filipino Community', 128, 150);
    pbbContext.fillText('Dynamics', 128, 170);

    const pbbTexture = new THREE.CanvasTexture(pbbCanvas);
    const pbbMaterial = new THREE.MeshLambertMaterial({ map: pbbTexture });
    const pbbGeometry = new THREE.PlaneGeometry(3, 3);
    const pbbSign = new THREE.Mesh(pbbGeometry, pbbMaterial);
    pbbSign.position.set(position.x, position.y + 4, position.z);
    pbbSign.userData = {
        type: 'exhibit',
        name: 'Pinoy Big Brother',
        description: 'PBB showed the world Filipino community dynamics - kapamilya spirit, pakikipagkapwa, and unique humor that made reality TV distinctly Filipino.'
    };
    exhibitGroup.add(pbbSign);

    // Confession room
    const confessionGeometry = new THREE.BoxGeometry(1.5, 2, 1.5);
    const confessionMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const confessionRoom = new THREE.Mesh(confessionGeometry, confessionMaterial);
    confessionRoom.position.set(position.x + 4, position.y + 1, position.z + 2);
    exhibitGroup.add(confessionRoom);

    createExhibitPlaque(
        'Reality TV Filipino Style',
        '2005-2010',
        'We didn\'t just copy Western reality TV - we made it uniquely Filipino',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Cultural Fusion Gallery
function createCulturalFusionExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Fusion wall with different cultural elements
    const fusionElements = [
        { name: 'K-pop + Acoustic', color: 0xe74c3c, description: 'Korean pop songs with Filipino acoustic guitar covers' },
        { name: 'Hollywood + Parody', color: 0x3498db, description: 'American movies with Filipino comedic parodies' },
        { name: 'Anime + Cosplay', color: 0x9b59b6, description: 'Japanese anime with Filipino cosplay creativity' },
        { name: 'Western + Jeepney', color: 0xf39c12, description: 'Western designs with Filipino jeepney art style' }
    ];

    fusionElements.forEach((element, index) => {
        const elementCanvas = document.createElement('canvas');
        elementCanvas.width = 256;
        elementCanvas.height = 256;
        const elementContext = elementCanvas.getContext('2d');

        elementContext.fillStyle = `#${element.color.toString(16).padStart(6, '0')}`;
        elementContext.fillRect(0, 0, 256, 256);

        elementContext.fillStyle = '#ffffff';
        elementContext.font = 'bold 20px Arial';
        elementContext.textAlign = 'center';
        elementContext.fillText(element.name, 128, 80);

        elementContext.font = '14px Arial';
        const words = element.description.split(' ');
        let line = '';
        let y = 120;

        words.forEach(word => {
            const testLine = line + word + ' ';
            const metrics = elementContext.measureText(testLine);
            if (metrics.width > 200 && line !== '') {
                elementContext.fillText(line, 128, y);
                line = word + ' ';
                y += 20;
            } else {
                line = testLine;
            }
        });
        elementContext.fillText(line, 128, y);

        const elementTexture = new THREE.CanvasTexture(elementCanvas);
        const elementMaterial = new THREE.MeshLambertMaterial({ map: elementTexture });
        const elementGeometry = new THREE.PlaneGeometry(2.5, 2.5);
        const elementPanel = new THREE.Mesh(elementGeometry, elementMaterial);
        elementPanel.position.set(
            position.x + (index % 2) * 3 - 1.5,
            position.y + 2 + Math.floor(index / 2) * 3,
            position.z
        );
        elementPanel.userData = {
            type: 'exhibit',
            name: element.name,
            description: element.description + ' - This is how Filipinos made global culture their own.'
        };
        exhibitGroup.add(elementPanel);
    });

    createExhibitPlaque(
        'Cultural Fusion',
        '2000-2010',
        'Taking global trends and making them uniquely Filipino - our cultural superpower',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Global Music Local Heart Exhibit
function createMusicFusionExhibit(position) {
    const exhibitGroup = new THREE.Group();

    // Guitar (representing acoustic covers)
    const guitarGeometry = new THREE.BoxGeometry(0.3, 2, 0.8);
    const guitarMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    const guitar = new THREE.Mesh(guitarGeometry, guitarMaterial);
    guitar.position.copy(position);
    guitar.position.y = 2;
    guitar.userData = {
        type: 'exhibit',
        name: 'Filipino Acoustic Covers',
        description: 'From K-pop to Western hits - Filipinos transformed global songs with acoustic guitars, making them intimate and heartfelt.'
    };
    exhibitGroup.add(guitar);

    // Music notes floating around
    const noteGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const noteMaterials = [
        new THREE.MeshLambertMaterial({ color: 0xe74c3c }), // Korean
        new THREE.MeshLambertMaterial({ color: 0x3498db }), // Western
        new THREE.MeshLambertMaterial({ color: 0xf39c12 })  // Filipino
    ];

    for (let i = 0; i < 6; i++) {
        const note = new THREE.Mesh(noteGeometry, noteMaterials[i % 3]);
        note.position.set(
            position.x + Math.sin(i) * 3,
            position.y + 2 + Math.cos(i) * 1,
            position.z + Math.cos(i) * 2
        );
        exhibitGroup.add(note);
    }

    // Microphone
    const micGeometry = new THREE.CylinderGeometry(0.2, 0.3, 1, 8);
    const micMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const mic = new THREE.Mesh(micGeometry, micMaterial);
    mic.position.set(position.x + 2, position.y + 2, position.z);
    exhibitGroup.add(mic);

    createExhibitPlaque(
        'Global Music, Local Heart',
        '2000-2010',
        'We sang the world\'s songs with Filipino souls - making every melody our own',
        new THREE.Vector3(position.x, position.y - 1, position.z + 4)
    );

    scene.add(exhibitGroup);
}

// Helper function to create movie screens
function createMovieScreen(title, movies, color) {
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 256;
    screenCanvas.height = 384;
    const screenContext = screenCanvas.getContext('2d');

    screenContext.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    screenContext.fillRect(0, 0, 256, 384);

    screenContext.fillStyle = '#ffffff';
    screenContext.font = 'bold 24px Arial';
    screenContext.textAlign = 'center';
    screenContext.fillText(title, 128, 50);

    screenContext.font = '16px Arial';
    movies.forEach((movie, index) => {
        screenContext.fillText(movie, 128, 100 + index * 30);
    });

    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    const screenMaterial = new THREE.MeshLambertMaterial({ map: screenTexture });
    const screenGeometry = new THREE.PlaneGeometry(2, 3);
    return new THREE.Mesh(screenGeometry, screenMaterial);
}

// Create exhibit plaque
function createExhibitPlaque(title, period, description, position) {
    const plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 512;
    plaqueCanvas.height = 256;
    const plaqueContext = plaqueCanvas.getContext('2d');

    plaqueContext.fillStyle = '#f39c12';
    plaqueContext.fillRect(0, 0, 512, 256);

    plaqueContext.strokeStyle = '#ffffff';
    plaqueContext.lineWidth = 4;
    plaqueContext.strokeRect(4, 4, 504, 248);

    plaqueContext.fillStyle = '#ffffff';
    plaqueContext.font = 'bold 24px Arial';
    plaqueContext.textAlign = 'center';
    plaqueContext.fillText(title, 256, 50);

    plaqueContext.fillStyle = '#2c3e50';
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

// Controls and functions (same pattern as other galleries)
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

        camera.position.x = Math.max(-27, Math.min(27, camera.position.x));
        camera.position.z = Math.max(-20, Math.min(20, camera.position.z));
        camera.position.y = Math.max(2, Math.min(17, camera.position.y));
    }

    prevTime = time;
    renderer.render(scene, camera);
}

// Make functions global
window.backToHall = backToHall;

// Initialize when page loads
window.addEventListener('load', init);