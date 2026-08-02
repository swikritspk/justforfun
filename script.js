/* =====================================================
   MASTER SCRIPT.JS
   Shared across all 4 pages. Every function below checks
   whether its elements exist before running, so one file
   works safely everywhere.
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initBubbles();
    initValentineButtons();   // index.html
    initActivitySelection();  // second.html
    initDatePlanning();       // third.html
    initDateSummary();        // forth.html
});


/* =====================================================
   FLOATING BUBBLES
   Reads the page's theme from the <body> class and picks
   a matching bubble color palette, so bubbles always fit
   the background.
   ===================================================== */

function initBubbles() {

    const bubblePalettes = {
        "theme-pink":   ["#ff8fb3", "#ffb6cf", "#ff6f9c", "#ffd3e2"],
        "theme-blue":   ["#7fc4f2", "#a9d9fb", "#5aa9e6", "#d0ecff"],
        "theme-orange": ["#ffb066", "#ffcb8f", "#ff9a3d", "#ffe1bd"],
        "theme-green":  ["#7fdb9f", "#a6ecc0", "#57cf85", "#d3fbe0"]
    };

    const theme = Object.keys(bubblePalettes).find((t) =>
        document.body.classList.contains(t)
    );

    const colors = bubblePalettes[theme] || bubblePalettes["theme-pink"];

    const field = document.createElement("div");
    field.className = "bubble-field";
    document.body.appendChild(field);

    function spawnBubble() {
        // Keep bubble count reasonable
        if (field.children.length > 35) return;

        const bubble = document.createElement("div");
        bubble.className = "bubble";

        const size = Math.random() * 32 + 10; // 10px - 42px
        const left = Math.random() * 100;      // 0% - 100%
        const duration = Math.random() * 8 + 8; // 8s - 16s
        const color = colors[Math.floor(Math.random() * colors.length)];

        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        bubble.style.left = `${left}%`;
        bubble.style.background = color;
        bubble.style.animationDuration = `${duration}s`;

        bubble.addEventListener("animationend", () => bubble.remove());

        field.appendChild(bubble);
    }

    // Start a steady stream of bubbles
    setInterval(spawnBubble, 450);

    // Seed a few immediately so it doesn't look empty on load
    for (let i = 0; i < 8; i++) {
        setTimeout(spawnBubble, i * 150);
    }
}


/* =====================================================
   INDEX.HTML — Yes / No BUTTON LOGIC
   ===================================================== */

function initValentineButtons() {

    const yesBtn = document.getElementById("yesBtn");
    const noBtn = document.getElementById("no-button");
    const responseMessage = document.getElementById("response-message");

    if (!yesBtn || !noBtn || !responseMessage) return;

    let noCount = 0;
    let dodgeActive = false;
    let yesScale = 1;

    const dodgeMessages = [
        "Nice try! 😏",
        "You can't catch me! 💨",
        "Nope, still no! 😭",
        "Just say yes already! 💕",
        "Come on, you know you want to! 🥰"
    ];

    noBtn.addEventListener("click", () => {

        // Once the button is in "dodge mode" a real click should
        // basically never land, but just in case, ignore it.
        if (dodgeActive) return;

        noCount++;

        if (noCount === 1) {
            responseMessage.textContent = "Pleaseee, give me a chance 🥺";
            yesScale = 1.2;
            yesBtn.style.transform = `scale(${yesScale})`;
        }

        else if (noCount === 2) {
            responseMessage.textContent = "Think again, please! 🥺";
            yesScale = 1.45;
            yesBtn.style.transform = `scale(${yesScale})`;
            activateDodge();
        }
    });

    function activateDodge() {
        dodgeActive = true;

        // Lock in the button's current on-screen position BEFORE we
        // touch anything else, using viewport-relative coordinates.
        const rect = noBtn.getBoundingClientRect();

        // IMPORTANT: .card has a CSS animation (transform), and any
        // ancestor with a transform becomes the positioning context
        // for position:fixed children — NOT the real viewport. That
        // was why the button flew off and "disappeared". Moving the
        // button to be a direct child of <body> fixes it for good.
        document.body.appendChild(noBtn);

        noBtn.style.position = "fixed";
        noBtn.style.left = `${rect.left}px`;
        noBtn.style.top = `${rect.top}px`;
        noBtn.style.margin = "0";
        noBtn.style.zIndex = "999";
        noBtn.style.transition = "left 0.25s ease, top 0.25s ease";

        document.addEventListener("mousemove", handleDodge);
        // Mobile: a tap counts as an "approach", so dodge on touch too
        noBtn.addEventListener("touchstart", handleTouchDodge, { passive: false });

        // Keep the button wandering on its own, even if the cursor
        // never gets close — this is what makes it "run around".
        setInterval(wander, 1400);
    }

    function handleDodge(e) {
        moveIfClose(e.clientX, e.clientY);
    }

    function handleTouchDodge(e) {
        e.preventDefault();
        const touch = e.touches[0];
        moveButtonAway();
        if (touch) moveIfClose(touch.clientX, touch.clientY, true);
    }

    function moveIfClose(x, y, forceMove) {
        const rect = noBtn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distance = Math.hypot(x - centerX, y - centerY);

        if (forceMove || distance < 140) {
            moveButtonAway();
        }
    }

    // Random hop, used for both "cursor got close" and "just wandering"
    function moveButtonAway() {
        const padding = 16;
        const width = noBtn.offsetWidth || 90;
        const height = noBtn.offsetHeight || 45;
        const maxX = Math.max(padding, window.innerWidth - width - padding);
        const maxY = Math.max(padding, window.innerHeight - height - padding);

        noBtn.style.left = `${padding + Math.random() * (maxX - padding)}px`;
        noBtn.style.top = `${padding + Math.random() * (maxY - padding)}px`;

        // The "yes" button keeps growing, just a little, every time
        // she tries to say no. Capped so it stays cute, not chaotic.
        yesScale = Math.min(yesScale + 0.06, 2.1);
        yesBtn.style.transform = `scale(${yesScale})`;

        responseMessage.textContent =
            dodgeMessages[Math.floor(Math.random() * dodgeMessages.length)];
    }

    // Gentle random wandering hop, independent of the cursor
    function wander() {
        if (!dodgeActive) return;

        const padding = 16;
        const width = noBtn.offsetWidth || 90;
        const height = noBtn.offsetHeight || 45;
        const maxX = Math.max(padding, window.innerWidth - width - padding);
        const maxY = Math.max(padding, window.innerHeight - height - padding);

        noBtn.style.left = `${padding + Math.random() * (maxX - padding)}px`;
        noBtn.style.top = `${padding + Math.random() * (maxY - padding)}px`;
    }
}


/* =====================================================
   SECOND.HTML — ACTIVITY SELECTION
   ===================================================== */

function initActivitySelection() {

    const activityOptions = document.querySelectorAll(".activity-option");
    const confirmBtn = document.querySelector(".confirm-button");

    if (activityOptions.length === 0 || !confirmBtn) return;

    // Highlight a chip when its checkbox is checked
    activityOptions.forEach((option) => {
        const checkbox = option.querySelector("input[type='checkbox']");
        if (!checkbox) return;

        checkbox.addEventListener("change", () => {
            option.classList.toggle("selected", checkbox.checked);
        });
    });

    confirmBtn.addEventListener("click", () => {
        const chosen = Array.from(
            document.querySelectorAll("input[name='activity']:checked")
        ).map((input) => {
            const label = input.closest(".activity-option");
            const span = label ? label.querySelector("span") : null;
            return span ? span.textContent.trim() : input.value;
        });

        const activityText =
            chosen.length > 0 ? chosen.join(", ") : "Surprise me! 💕";

        localStorage.setItem("activity", activityText);
        // Navigation to third.html happens naturally via the <a> href
    });
}


/* =====================================================
   THIRD.HTML — DATE / TIME / VENUE / MESSAGE
   ===================================================== */

function initDatePlanning() {

    const confirmBtn = document.querySelector(".confirm-button");
    const dateInput = document.getElementById("date");
    const timeInput = document.getElementById("time");

    if (!confirmBtn || !dateInput || !timeInput) return;

    confirmBtn.addEventListener("click", () => {
        const locationInput = document.getElementById("location");
        const extraInput = document.getElementById("extra-activity");
        const messageInput = document.getElementById("message");

        const dateValue = dateInput.value || "Whenever you're free 🥰";
        const timeValue = timeInput.value || "Whenever suits you";
        const venueValue =
            (locationInput && locationInput.value.trim()) || "Anywhere with you 💕";
        const extraValue = (extraInput && extraInput.value.trim()) || "";
        const messageValue =
            (messageInput && messageInput.value.trim()) || "No message, just excitement! ❤️";

        localStorage.setItem("date", dateValue);
        localStorage.setItem("time", timeValue);
        localStorage.setItem("venue", venueValue);
        localStorage.setItem("message", messageValue);
        localStorage.setItem("extraActivity", extraValue);
        // Navigation to forth.html happens naturally via the <a> href
    });
}


/* =====================================================
   FORTH.HTML — FINAL SUMMARY
   ===================================================== */

function initDateSummary() {

    const summarySection = document.getElementById("date-summary");
    if (!summarySection) return;

    setText("activity", localStorage.getItem("activity") || "Not selected yet 🥺");
    setText("venue", localStorage.getItem("venue") || "Not selected yet 🥺");
    setText("date", localStorage.getItem("date") || "Not selected yet 🥺");
    setText("time", localStorage.getItem("time") || "Not selected yet 🥺");
    setText("message", localStorage.getItem("message") || "No message yet");

    const extraActivity = localStorage.getItem("extraActivity");
    const extraEl = document.getElementById("extra");
    if (extraEl) {
        extraEl.textContent = extraActivity ? extraActivity : "Nothing extra 💗";
    }

    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    // "Choose again" buttons
    document.querySelectorAll(".secondary-button[data-href]").forEach((btn) => {
        btn.addEventListener("click", () => {
            window.location.href = btn.dataset.href;
        });
    });

    // Final "See yaa!" button
    const seeYaBtn = document.getElementById("see-ya-button");
    const finalMessage = document.getElementById("final-message");

    if (seeYaBtn && finalMessage) {
        seeYaBtn.addEventListener("click", () => {
            summarySection.style.display = "none";
            finalMessage.style.display = "block";
        });
    }
}