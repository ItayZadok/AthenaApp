// Values supplied by the server in editor.html.
const {
    team: TEAM,
    maxBlocks: MAX_BLOCKS,
    minSeconds: MIN_SECONDS,
    maxSeconds: MAX_SECONDS
} = window.ATHENA;

const i18n = createI18n({
    en: {
        editorTitle: "Project Athena - " + TEAM,
        availableBlocks: "Available Blocks",
        drive: "Drive",
        turn: "Turn",
        startBlock: "When program starts",
        submitCode: "Submit Code",
        forward: "Forward",
        backward: "Backward",
        left: "Left",
        right: "Right",
        for: "for",
        seconds: "seconds",
        removeBlock: "Remove block",
        submitting: "Submitting...",
        submitted: "Code submitted successfully!",
        submissionFailed: "Submission failed",
        maxBlocksReached: "Maximum of {max} blocks reached"
    },
    he: {
        editorTitle: "פרויקט אתנה - " + TEAM,
        availableBlocks: "בלוקים זמינים",
        drive: "נסיעה",
        turn: "סיבוב",
        startBlock: "כאשר התוכנית מתחילה",
        submitCode: "שלח קוד",
        forward: "קדימה",
        backward: "אחורה",
        left: "שמאלה",
        right: "ימינה",
        for: "במשך",
        seconds: "שניות",
        removeBlock: "הסר בלוק",
        submitting: "שולח...",
        submitted: "הקוד נשלח בהצלחה!",
        submissionFailed: "שליחת הקוד נכשלה",
        maxBlocksReached: "הגעת למקסימום של {max} בלוקים"
    }
}, () => {
    document.title = t("editorTitle");
    renderBlocks();
});

const t = i18n.t;

let blocks = [];
let nextId = 0;
let dragged = null;


// -------------------------
// BLOCK CREATION
// -------------------------

function createBlock(type) {
    return {
        id: nextId++,
        type: type,
        seconds: 2,
        direction: type === "drive" ? "FORWARD" : "LEFT"
    };
}


function addBlock(type) {
    if (blocks.length >= MAX_BLOCKS) {
        showLimitMessage();
        return;
    }

    blocks.push(createBlock(type));
    renderBlocks();
}


// -------------------------
// LIMITS
// -------------------------

function limitMessage() {
    return t("maxBlocksReached").replace("{max}", MAX_BLOCKS);
}


function showLimitMessage() {
    const status = document.getElementById("status");

    status.dataset.kind = "limit";
    status.textContent = limitMessage();
    status.style.color = "red";
}


function updateLimitMessage() {
    const status = document.getElementById("status");

    if (status.dataset.kind !== "limit") {
        return;
    }

    if (blocks.length >= MAX_BLOCKS) {
        status.textContent = limitMessage();
    } else {
        status.dataset.kind = "";
        status.textContent = "";
    }
}


function clampSeconds(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return MIN_SECONDS;
    }

    const rounded = Math.round(number * 100) / 100;

    return Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, rounded));
}


// -------------------------
// LIST HELPERS
// -------------------------

function removeBlock(id) {
    const index = blocks.findIndex(block => block.id === id);

    if (index === -1) {
        return null;
    }

    return blocks.splice(index, 1)[0];
}


function getNextBlockId(blockId) {
    const index = blocks.findIndex(block => block.id === blockId);

    if (index === -1 || index + 1 >= blocks.length) {
        return null;
    }

    return blocks[index + 1].id;
}


// -------------------------
// DRAG AND DROP
// -------------------------

function clearDropHighlights() {
    document.querySelectorAll(".drag-over").forEach(zone => {
        zone.classList.remove("drag-over");
    });
}


function handleDrop(beforeId) {
    if (!dragged) {
        return;
    }

    // Create a new block from the palette.
    if (dragged.type === "new") {
        if (blocks.length >= MAX_BLOCKS) {
            showLimitMessage();
            return;
        }

        const newBlock = createBlock(dragged.blockType);

        const index = beforeId === null
            ? blocks.length
            : blocks.findIndex(block => block.id === beforeId);

        blocks.splice(index === -1 ? blocks.length : index, 0, newBlock);

        renderBlocks();
        return;
    }

    // Move an existing block.
    if (dragged.type === "existing") {
        // Do not drop a block directly before itself.
        if (beforeId === dragged.id) {
            return;
        }

        const removed = removeBlock(dragged.id);

        if (!removed) {
            return;
        }

        const index = beforeId === null
            ? blocks.length
            : blocks.findIndex(block => block.id === beforeId);

        blocks.splice(index === -1 ? blocks.length : index, 0, removed);

        renderBlocks();
    }
}


function createDropZone(beforeId) {
    const zone = document.createElement("div");

    zone.className = "drop-zone";

    zone.addEventListener("dragover", event => {
        if (!dragged) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        // Do not allow a block to be dropped directly before itself.
        if (dragged.type === "existing" && beforeId === dragged.id) {
            zone.classList.remove("drag-over");
            return;
        }

        clearDropHighlights();
        zone.classList.add("drag-over");

        event.dataTransfer.dropEffect =
            dragged.type === "new" ? "copy" : "move";
    });

    zone.addEventListener("dragleave", () => {
        zone.classList.remove("drag-over");
    });

    zone.addEventListener("drop", event => {
        event.preventDefault();
        event.stopPropagation();

        if (dragged && dragged.type === "existing" && beforeId === dragged.id) {
            clearDropHighlights();
            return;
        }

        clearDropHighlights();
        handleDrop(beforeId);
    });

    return zone;
}


// -------------------------
// CREATE PROGRAM BLOCK
// -------------------------

function createSecondsInput(block) {
    const seconds = document.createElement("input");

    seconds.type = "number";
    seconds.min = String(MIN_SECONDS);
    seconds.max = String(MAX_SECONDS);
    seconds.step = "0.1";
    seconds.value = block.seconds;

    seconds.addEventListener("input", () => {
        block.seconds = clampSeconds(seconds.value);
    });

    // Snap the field back into range once the user is done typing.
    seconds.addEventListener("change", () => {
        block.seconds = clampSeconds(seconds.value);
        seconds.value = block.seconds;
    });

    return seconds;
}


function createDirectionSelect(block, options) {
    const direction = document.createElement("select");

    direction.innerHTML = options
        .map(option => `<option value="${option.value}">${t(option.label)}</option>`)
        .join("");

    direction.value = block.direction;

    direction.addEventListener("change", () => {
        block.direction = direction.value;
    });

    return direction;
}


function createBlockElement(block, number) {
    const wrapper = document.createElement("div");
    wrapper.className = "program-item";

    const element = document.createElement("div");

    element.className = "program-block " + block.type;
    element.draggable = true;

    // Line number
    const lineNumber = document.createElement("span");
    lineNumber.className = "line-number";
    lineNumber.textContent = number;

    element.appendChild(lineNumber);

    // Block label, direction, and duration
    element.appendChild(document.createTextNode(t(block.type)));

    element.appendChild(
        createDirectionSelect(
            block,
            block.type === "drive"
                ? [
                    { value: "FORWARD", label: "forward" },
                    { value: "BACKWARD", label: "backward" }
                ]
                : [
                    { value: "LEFT", label: "left" },
                    { value: "RIGHT", label: "right" }
                ]
        )
    );

    element.appendChild(document.createTextNode(t("for")));
    element.appendChild(createSecondsInput(block));
    element.appendChild(document.createTextNode(t("seconds")));

    // Remove button
    const removeButton = document.createElement("button");

    removeButton.textContent = "✕";
    removeButton.title = t("removeBlock");

    removeButton.addEventListener("click", event => {
        event.stopPropagation();

        removeBlock(block.id);
        renderBlocks();
    });

    element.appendChild(removeButton);

    // Drag start / end
    element.addEventListener("dragstart", event => {
        dragged = { type: "existing", id: block.id };

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(block.id));

        element.classList.add("dragging");
    });

    element.addEventListener("dragend", () => {
        dragged = null;
        element.classList.remove("dragging");
        clearDropHighlights();
    });

    // Snap to nearest position
    element.addEventListener("dragover", event => {
        if (!dragged) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const rect = element.getBoundingClientRect();
        const isUpperHalf = event.clientY < rect.top + rect.height / 2;

        const beforeId = isUpperHalf ? block.id : getNextBlockId(block.id);

        // Never highlight the position directly before itself.
        if (dragged.type === "existing" && beforeId === dragged.id) {
            clearDropHighlights();
            return;
        }

        const targetZone = isUpperHalf
            ? wrapper.previousElementSibling
            : wrapper.nextElementSibling;

        clearDropHighlights();

        if (targetZone && targetZone.classList.contains("drop-zone")) {
            targetZone.classList.add("drag-over");
        }

        event.dataTransfer.dropEffect =
            dragged.type === "new" ? "copy" : "move";
    });

    element.addEventListener("drop", event => {
        if (!dragged) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const rect = element.getBoundingClientRect();
        const isUpperHalf = event.clientY < rect.top + rect.height / 2;

        const beforeId = isUpperHalf ? block.id : getNextBlockId(block.id);

        clearDropHighlights();

        if (dragged.type === "existing" && beforeId === dragged.id) {
            return;
        }

        handleDrop(beforeId);
    });

    wrapper.appendChild(element);

    return wrapper;
}


// -------------------------
// RENDER PROGRAM
// -------------------------

function renderBlocks() {
    const program = document.getElementById("program");

    program.innerHTML = "";

    blocks.forEach((block, index) => {
        program.appendChild(createDropZone(block.id));
        program.appendChild(createBlockElement(block, index + 1));
    });

    // Drop zone at the end of the list.
    program.appendChild(createDropZone(null));

    updateLimitMessage();
}


// -------------------------
// PALETTE (click to add, drag to place)
// -------------------------

document.querySelectorAll(".palette-block").forEach(paletteBlock => {
    paletteBlock.addEventListener("click", () => {
        addBlock(paletteBlock.dataset.type);
    });

    paletteBlock.addEventListener("dragstart", event => {
        dragged = { type: "new", blockType: paletteBlock.dataset.type };

        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("text/plain", paletteBlock.dataset.type);
    });

    paletteBlock.addEventListener("dragend", () => {
        dragged = null;
        clearDropHighlights();
    });
});


// -------------------------
// GENERATE JAVA
// -------------------------

function generateJava() {
    const lines = [];

    for (const block of blocks) {
        let method;

        if (block.type === "drive") {
            method = block.direction === "FORWARD"
                ? "driveForwardInSeconds"
                : "driveBackwardsInSeconds";
        } else if (block.type === "turn") {
            method = block.direction === "LEFT"
                ? "turnLeftInSeconds"
                : "turnRightInSeconds";
        } else {
            continue;
        }

        lines.push(method + "(" + block.seconds + ");");
    }

    return lines.join("\n");
}


// -------------------------
// SUBMIT CODE
// -------------------------

async function submitCode() {
    const status = document.getElementById("status");
    const code = generateJava();

    status.dataset.kind = "";
    status.textContent = t("submitting");

    try {
        const response = await fetch("/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ team: TEAM, code: code })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || t("submissionFailed"));
        }

        status.textContent = t("submitted");
        status.style.color = "green";

    } catch (error) {
        status.textContent = "Error: " + error.message;
        status.style.color = "red";
    }
}

document.getElementById("submit-button").addEventListener("click", submitCode);


// Apply saved language and render the editor.
i18n.apply();
