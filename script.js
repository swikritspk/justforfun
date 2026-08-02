let noCount = 0;

const noBtn = document.getElementById("noBtn");
const yesBtn = document.getElementById("yesBtn");
const noMessage = document.getElementById("noMessage");

noBtn.addEventListener("click", function () {

    noCount++;

    if (noCount === 1) {
        noMessage.textContent = "Pleaseee, give me a chance 🥺";
        yesBtn.style.transform = "scale(1.2)";
    }

    else if (noCount === 2) {
        noMessage.textContent = "Are you really sure? 🥹";
        yesBtn.style.transform = "scale(1.5)";
    }

    else if (noCount === 3) {
        noMessage.textContent = "Okay okay... you can't say no anymore 😭💕";
        yesBtn.style.transform = "scale(1.8)";

        noBtn.disabled = true;

        // Your moving-button JS can start here
        // ...
    }
});