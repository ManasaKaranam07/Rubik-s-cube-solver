// ==========================================
// CUBEMASTER - INTERACTIVE RUBIK'S CUBE
// ==========================================

const container = document.getElementById("cube-container");

if (!container) {
    console.error("Cube container not found!");
} else {

// ==========================================
// HTML ELEMENTS
// ==========================================

const shuffleButton = document.getElementById("shuffle-button");
const undoButton = document.getElementById("undo-button");
const resetButton = document.getElementById("reset-button");
const shuffleStatus = document.getElementById("shuffle-status");

// ==========================================
// SCENE AND CAMERA
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);

let aspect = container.clientWidth / container.clientHeight;
const viewSize = 5.5;

const camera = new THREE.OrthographicCamera(
    -viewSize * aspect / 2,
    viewSize * aspect / 2,
    viewSize / 2,
    -viewSize / 2,
    0.1,
    1000
);

camera.position.set(6, 6, 8);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

container.appendChild(renderer.domElement);

// ==========================================
// CUBE GROUPS
// ==========================================

const viewGroup = new THREE.Group();
scene.add(viewGroup);

const cubeGroup = new THREE.Group();
viewGroup.add(cubeGroup);

// ==========================================
// COLOURS
// ==========================================

const colors = {
    right: 0xff0000,
    left: 0xff6600,
    top: 0xffffff,
    bottom: 0xffff00,
    front: 0x00aa00,
    back: 0x0000ff
};

// ==========================================
// CREATE 27 CUBIES
// ==========================================

const cubies = [];

const geometry = new THREE.BoxGeometry(0.96, 0.96, 0.96);

for (let x = -1; x <= 1; x++) {

    for (let y = -1; y <= 1; y++) {

        for (let z = -1; z <= 1; z++) {

            const materials = [

                new THREE.MeshBasicMaterial({
                    color: x === 1 ? colors.right : 0x111111
                }),

                new THREE.MeshBasicMaterial({
                    color: x === -1 ? colors.left : 0x111111
                }),

                new THREE.MeshBasicMaterial({
                    color: y === 1 ? colors.top : 0x111111
                }),

                new THREE.MeshBasicMaterial({
                    color: y === -1 ? colors.bottom : 0x111111
                }),

                new THREE.MeshBasicMaterial({
                    color: z === 1 ? colors.front : 0x111111
                }),

                new THREE.MeshBasicMaterial({
                    color: z === -1 ? colors.back : 0x111111
                })

            ];

            const cubie = new THREE.Mesh(geometry, materials);

            cubie.position.set(x, y, z);

            cubie.userData.grid = { x, y, z };

            cubie.userData.originalPosition = cubie.position.clone();

            cubie.userData.originalQuaternion = cubie.quaternion.clone();

            cubeGroup.add(cubie);

            cubies.push(cubie);
        }
    }
}

// ==========================================
// MOVE HISTORY
// ==========================================

let moveHistory = [];

// ==========================================
// CAMERA RELATIVE FACE DETECTION
// ==========================================

function getVisibleFaceDirections() {

    camera.updateMatrixWorld(true);
    cubeGroup.updateWorldMatrix(true, false);

    const cameraQuaternion = camera.getWorldQuaternion(
        new THREE.Quaternion()
    );

    const forward = new THREE.Vector3(0, 0, -1)
        .applyQuaternion(cameraQuaternion)
        .negate();

    const right = new THREE.Vector3(1, 0, 0)
        .applyQuaternion(cameraQuaternion);

    const up = new THREE.Vector3(0, 1, 0)
        .applyQuaternion(cameraQuaternion);

    const inverseQuaternion = cubeGroup
        .getWorldQuaternion(new THREE.Quaternion())
        .invert();

    const directions = [
        forward.applyQuaternion(inverseQuaternion).normalize(),
        right.applyQuaternion(inverseQuaternion).normalize(),
        up.applyQuaternion(inverseQuaternion).normalize()
    ];

    const permutations = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0]
    ];

    let bestPermutation = permutations[0];
    let bestScore = -Infinity;

    for (const permutation of permutations) {

        let score = 0;

        for (let i = 0; i < 3; i++) {
            score += Math.abs(
                directions[i].getComponent(permutation[i])
            );
        }

        if (score > bestScore) {
            bestScore = score;
            bestPermutation = permutation;
        }
    }

    const result = {};

    const names = ["F", "R", "U"];

    for (let i = 0; i < 3; i++) {

        const axisIndex = bestPermutation[i];

        const component = directions[i].getComponent(axisIndex);

        result[names[i]] = {
            axis: ["x", "y", "z"][axisIndex],
            layer: component >= 0 ? 1 : -1
        };
    }

    result.B = {
        axis: result.F.axis,
        layer: -result.F.layer
    };

    result.L = {
        axis: result.R.axis,
        layer: -result.R.layer
    };

    result.D = {
        axis: result.U.axis,
        layer: -result.U.layer
    };

    return result;
}

// ==========================================
// MOVE QUEUE
// ==========================================

let moveQueue = [];

let isTurning = false;
let isShuffling = false;


function updateButtons() {

    const busy =
        isTurning ||
        moveQueue.length > 0 ||
        isShuffling;

    if (shuffleButton) {
        shuffleButton.disabled = busy;
    }

    if (resetButton) {
        resetButton.disabled = busy;
    }

    if (undoButton) {
        undoButton.disabled = busy || moveHistory.length === 0;
    }
}


// ==========================================
// VIRTUAL MOVE PROGRESS TRACKING
// ==========================================

function recordVirtualMove() {

    try {

        const currentMoves = Number(
            localStorage.getItem("cubeVirtualMoves") || 0
        );

        localStorage.setItem(
            "cubeVirtualMoves",
            currentMoves + 1
        );

    } catch (error) {

        console.error("Could not save virtual move progress:", error);

    }
}


// ==========================================
// ROTATE FACE
// ==========================================

function rotateFace(move, inverse = false) {

    if (!"RLUDFB".includes(move)) return;

    if (isShuffling) return;

    moveQueue.push({
        move,
        inverse,
        recordHistory: true,
        countForProgress: true
    });

    updateButtons();

    processQueue();
}


// ==========================================
// PROCESS MOVE QUEUE
// ==========================================

function processQueue() {

    if (isTurning) return;

    if (moveQueue.length === 0) {

        if (isShuffling) {

            isShuffling = false;

            if (shuffleStatus) {
                shuffleStatus.textContent =
                    "Shuffle complete! Your cube is ready to solve.";
            }
        }

        updateButtons();

        return;
    }

    isTurning = true;

    const action = moveQueue.shift();

    let axis;
    let layer;
    let direction;

    if (action.axis !== undefined) {

        axis = action.axis;
        layer = action.layer;
        direction = action.direction;

    } else {

        const faceDirections = getVisibleFaceDirections();

        const settings = faceDirections[action.move];

        axis = settings.axis;
        layer = settings.layer;

        direction = -layer * (action.inverse ? -1 : 1);
    }

    const selectedCubies = cubies.filter(cubie =>
        cubie.userData.grid[axis] === layer
    );

    const pivot = new THREE.Group();

    cubeGroup.add(pivot);

    selectedCubies.forEach(cubie => {
        pivot.attach(cubie);
    });

    const duration = 250;

    const startTime = performance.now();

    const totalAngle = direction * Math.PI / 2;

    function animateTurn(now) {

        const progress = Math.min(
            (now - startTime) / duration,
            1
        );

        const eased = 1 - Math.pow(1 - progress, 3);

        pivot.rotation[axis] = totalAngle * eased;

        if (progress < 1) {

            requestAnimationFrame(animateTurn);

        } else {

            pivot.rotation[axis] = totalAngle;

            pivot.updateMatrixWorld(true);

            selectedCubies.forEach(cubie => {

                cubeGroup.attach(cubie);

                cubie.position.x = Math.round(cubie.position.x);

                cubie.position.y = Math.round(cubie.position.y);

                cubie.position.z = Math.round(cubie.position.z);

                const g = cubie.userData.grid;

                if (axis === "x") {

                    const oldY = g.y;
                    const oldZ = g.z;

                    if (direction > 0) {

                        g.y = -oldZ;
                        g.z = oldY;

                    } else {

                        g.y = oldZ;
                        g.z = -oldY;

                    }
                }

                if (axis === "y") {

                    const oldX = g.x;
                    const oldZ = g.z;

                    if (direction > 0) {

                        g.x = oldZ;
                        g.z = -oldX;

                    } else {

                        g.x = -oldZ;
                        g.z = oldX;

                    }
                }

                if (axis === "z") {

                    const oldX = g.x;
                    const oldY = g.y;

                    if (direction > 0) {

                        g.x = -oldY;
                        g.y = oldX;

                    } else {

                        g.x = oldY;
                        g.y = -oldX;

                    }
                }

            });

            cubeGroup.remove(pivot);


            // SAVE MOVE HISTORY

            if (action.recordHistory !== false) {

                moveHistory.push({
                    axis: axis,
                    layer: layer,
                    direction: direction
                });

            }


            // UPDATE DASHBOARD MOVE COUNT

            if (action.countForProgress !== false) {
                recordVirtualMove();
            }


            isTurning = false;

            updateButtons();

            processQueue();
        }
    }

    requestAnimationFrame(animateTurn);
}


// ==========================================
// SHUFFLE FEATURE
// ==========================================

function shuffleCube() {

    if (
        isTurning ||
        moveQueue.length > 0 ||
        isShuffling
    ) {
        return;
    }

    const faces = ["R", "L", "U", "D", "F", "B"];

    const scrambleMoves = [];

    let previousFace = "";

    for (let i = 0; i < 20; i++) {

        let randomFace;

        do {

            randomFace = faces[
                Math.floor(Math.random() * faces.length)
            ];

        } while (randomFace === previousFace);

        previousFace = randomFace;

        const inverse = Math.random() < 0.5;

        scrambleMoves.push({

            move: randomFace,

            inverse: inverse,

            recordHistory: true,

            countForProgress: false

        });
    }

    moveQueue.push(...scrambleMoves);

    isShuffling = true;

    if (shuffleStatus) {
        shuffleStatus.textContent =
            "Shuffling your cube... Please wait!";
    }

    updateButtons();

    processQueue();
}

if (shuffleButton) {
    shuffleButton.addEventListener("click", shuffleCube);
}


// ==========================================
// UNDO FEATURE
// ==========================================

function undoMove() {

    if (
        isTurning ||
        moveQueue.length > 0 ||
        isShuffling
    ) {
        return;
    }

    if (moveHistory.length === 0) {

        if (shuffleStatus) {
            shuffleStatus.textContent =
                "There are no moves to undo!";
        }

        return;
    }

    const lastMove = moveHistory.pop();

    moveQueue.push({

        axis: lastMove.axis,

        layer: lastMove.layer,

        direction: -lastMove.direction,

        recordHistory: false,

        countForProgress: true

    });

    if (shuffleStatus) {
        shuffleStatus.textContent =
            "Reversing your last move...";
    }

    updateButtons();

    processQueue();
}

if (undoButton) {
    undoButton.addEventListener("click", undoMove);
}


// ==========================================
// RESET FEATURE
// ==========================================

function resetCube() {

    if (
        isTurning ||
        moveQueue.length > 0 ||
        isShuffling
    ) {
        return;
    }

    moveHistory = [];

    cubies.forEach(cubie => {

        cubeGroup.attach(cubie);

        cubie.position.copy(
            cubie.userData.originalPosition
        );

        cubie.quaternion.copy(
            cubie.userData.originalQuaternion
        );

        cubie.scale.set(1, 1, 1);

        cubie.userData.grid = {

            x: cubie.userData.originalPosition.x,

            y: cubie.userData.originalPosition.y,

            z: cubie.userData.originalPosition.z

        };

    });

    viewGroup.rotation.set(0, 0, 0);

    viewGroup.position.set(0, 0, 0);

    if (shuffleStatus) {
        shuffleStatus.textContent =
            "Cube reset! Your cube is solved.";
    }

    updateButtons();
}

if (resetButton) {
    resetButton.addEventListener("click", resetCube);
}


// ==========================================
// KEYBOARD CONTROLS
// ==========================================

window.addEventListener("keydown", event => {

    if (event.repeat) return;

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
    ) {
        return;
    }

    if (isShuffling) return;

    const key = event.key.toUpperCase();

    if ("RLUDFB".includes(key)) {

        rotateFace(key, event.shiftKey);

    }

});


// ==========================================
// MOUSE ROTATION AND MOVEMENT
// ==========================================

let dragging = false;

let movingCube = false;

let previousX = 0;
let previousY = 0;


renderer.domElement.addEventListener("pointerdown", event => {

    if (isShuffling) return;

    dragging = true;

    movingCube =
        event.shiftKey ||
        event.button === 2;

    previousX = event.clientX;

    previousY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);
});


renderer.domElement.addEventListener("pointerup", () => {

    dragging = false;

});


renderer.domElement.addEventListener("pointercancel", () => {

    dragging = false;

});


renderer.domElement.addEventListener("pointermove", event => {

    if (!dragging || isShuffling) return;

    const deltaX = event.clientX - previousX;

    const deltaY = event.clientY - previousY;

    if (movingCube) {

        viewGroup.position.x += deltaX * 0.01;

        viewGroup.position.y -= deltaY * 0.01;

    } else {

        viewGroup.rotation.y += deltaX * 0.01;

        viewGroup.rotation.x += deltaY * 0.01;

    }

    previousX = event.clientX;

    previousY = event.clientY;

});


renderer.domElement.addEventListener("contextmenu", event => {

    event.preventDefault();

});


// ==========================================
// ANIMATION
// ==========================================

function animate() {

    requestAnimationFrame(animate);

    renderer.render(scene, camera);

}

animate();


// ==========================================
// RESPONSIVE RESIZING
// ==========================================

window.addEventListener("resize", () => {

    const width = container.clientWidth;

    const height = container.clientHeight;

    if (!width || !height) return;

    aspect = width / height;

    camera.left = -viewSize * aspect / 2;

    camera.right = viewSize * aspect / 2;

    camera.top = viewSize / 2;

    camera.bottom = -viewSize / 2;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

});


// ==========================================
// MOVE PRACTICE CONTROLS
// ==========================================

let practiceHistory = [];

let algorithmMoves = [];

let algorithmPosition = 0;

let algorithmTimer = null;


const moveDescriptions = {

    "R": "Rotate the Right face clockwise.",
    "R'": "Rotate the Right face anticlockwise.",

    "L": "Rotate the Left face clockwise.",
    "L'": "Rotate the Left face anticlockwise.",

    "U": "Rotate the Upper face clockwise.",
    "U'": "Rotate the Upper face anticlockwise.",

    "D": "Rotate the Down face clockwise.",
    "D'": "Rotate the Down face anticlockwise.",

    "F": "Rotate the Front face clockwise.",
    "F'": "Rotate the Front face anticlockwise.",

    "B": "Rotate the Back face clockwise.",
    "B'": "Rotate the Back face anticlockwise."

};


// ==========================================
// BASIC MOVE BUTTONS
// ==========================================

document.querySelectorAll("[data-move]").forEach(button => {

    button.addEventListener("click", () => {

        const move = button.dataset.move;

        const inverse = move.endsWith("'");

        const face = move[0];

        const selectedMove = document.getElementById("selectedMove");

        const moveExplanation = document.getElementById("moveExplanation");

        if (selectedMove) {
            selectedMove.textContent = move;
        }

        if (moveExplanation) {
            moveExplanation.textContent =
                moveDescriptions[move] || "Cube movement.";
        }

        rotateFace(face, inverse);

        practiceHistory.push(move);

        updatePracticeHistory();

    });

});


// ==========================================
// MOVE HISTORY
// ==========================================

function updatePracticeHistory() {

    const history = document.getElementById("history");

    if (!history) return;

    history.textContent = practiceHistory.length
        ? practiceHistory.join(" → ")
        : "No moves performed yet.";

}


// ==========================================
// LOAD ALGORITHM
// ==========================================

const loadSequenceButton = document.getElementById("loadSequence");

if (loadSequenceButton) {

    loadSequenceButton.addEventListener("click", () => {

        const inputElement =
            document.getElementById("algorithmInput");

        const statusElement =
            document.getElementById("sequenceStatus");

        if (!inputElement) return;

        const input = inputElement.value.trim();

        const moves = input.split(/\s+/).filter(Boolean);

        const validMove = /^(R|L|U|D|F|B)(2|'|)$/;

        if (
            !moves.length ||
            !moves.every(move => validMove.test(move))
        ) {

            alert("Invalid algorithm! Use moves like R U R' U'.");

            return;

        }

        if (moves.some(move => move.endsWith("2"))) {

            alert(
                "For now, enter quarter-turn moves only. Replace R2 with R R."
            );

            return;

        }

        clearInterval(algorithmTimer);

        algorithmMoves = moves;

        algorithmPosition = 0;

        if (statusElement) {

            statusElement.textContent =
                "Algorithm loaded: " + moves.join(" ");

        }

    });

}


// ==========================================
// NEXT MOVE
// ==========================================

const nextMoveButton = document.getElementById("nextMove");

if (nextMoveButton) {

    nextMoveButton.addEventListener("click", () => {

        const statusElement =
            document.getElementById("sequenceStatus");

        if (algorithmPosition >= algorithmMoves.length) {

            if (statusElement) {
                statusElement.textContent = "Algorithm completed!";
            }

            return;
        }

        const move = algorithmMoves[algorithmPosition];

        rotateFace(move[0], move.endsWith("'"));

        practiceHistory.push(move);

        updatePracticeHistory();

        algorithmPosition++;

        if (statusElement) {

            statusElement.textContent =
                "Move " + algorithmPosition + " / " +
                algorithmMoves.length + ": " + move;

        }

    });

}


// ==========================================
// PREVIOUS MOVE
// ==========================================

const previousMoveButton = document.getElementById("previousMove");

if (previousMoveButton) {

    previousMoveButton.addEventListener("click", () => {

        clearInterval(algorithmTimer);

        if (algorithmPosition === 0) return;

        undoMove();

        algorithmPosition--;

        practiceHistory.pop();

        updatePracticeHistory();

        const statusElement =
            document.getElementById("sequenceStatus");

        if (statusElement) {

            statusElement.textContent =
                "Returned to move " + algorithmPosition;

        }

    });

}


// ==========================================
// PLAY ALGORITHM
// ==========================================

const playSequenceButton = document.getElementById("playSequence");

if (playSequenceButton) {

    playSequenceButton.addEventListener("click", () => {

        const statusElement =
            document.getElementById("sequenceStatus");

        if (!algorithmMoves.length) {

            alert("Load an algorithm first!");

            return;

        }

        if (algorithmPosition >= algorithmMoves.length) {

            algorithmPosition = 0;

        }

        clearInterval(algorithmTimer);

        algorithmTimer = setInterval(() => {

            if (algorithmPosition >= algorithmMoves.length) {

                clearInterval(algorithmTimer);

                if (statusElement) {
                    statusElement.textContent = "Algorithm completed!";
                }

                return;

            }

            const move = algorithmMoves[algorithmPosition];

            rotateFace(move[0], move.endsWith("'"));

            practiceHistory.push(move);

            updatePracticeHistory();

            algorithmPosition++;

            if (statusElement) {

                statusElement.textContent =
                    "Playing: " + move + " (" +
                    algorithmPosition + "/" +
                    algorithmMoves.length + ")";

            }

        }, 400);

    });

}

} // END CUBE CONTAINER CHECK