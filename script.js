
const FIREBASE_URL =
"https://smart-notice-board-1b11f-default-rtdb.asia-southeast1.firebasedatabase.app/notice.json";

const noticeInput = document.getElementById("notice");
const display = document.getElementById("display");
const status = document.getElementById("status");
const counter = document.getElementById("counter");
const lastUpdated = document.getElementById("lastUpdated");

let currentNotice = "";
let lastFirebaseNotice = null;

// SCROLLING DISPLAY
function showNotice(message) {
    currentNotice = message || "WAITING FOR MESSAGE...";

    // Restart animation whenever a new message arrives
    display.style.animation = "none";
    display.innerText = currentNotice;

    void display.offsetWidth;

    display.style.animation = "ledScroll 12s linear infinite";
}

// SEND NOTICE
document.getElementById("sendButton").onclick = async function() {

    const notice = noticeInput.value.trim();

    if (!notice) {
        alert("Please enter a notice!");
        return;
    }

    status.innerText = "Status: Sending...";

    try {
        const response = await fetch(FIREBASE_URL, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(notice)
        });

        if (!response.ok) {
            throw new Error("Firebase connection failed");
        }

        lastFirebaseNotice = notice;
        showNotice(notice);

        status.innerText = "Status: Notice sent successfully";
        noticeInput.value = "";
        counter.innerText = "0 / 200";

        lastUpdated.innerText = new Date().toLocaleTimeString();

    } catch (error) {
        console.error(error);
        status.innerText = "Status: Connection failed";
        alert("Could not send notice to Firebase.");
    }
};

// CLEAR DISPLAY
document.getElementById("clearButton").onclick = async function() {

    noticeInput.value = "";
    counter.innerText = "0 / 200";
    status.innerText = "Status: Clearing...";

    try {
        const response = await fetch(FIREBASE_URL, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify("")
        });

        if (!response.ok) {
            throw new Error("Clear failed");
        }

        lastFirebaseNotice = "";
        showNotice("DISPLAY CLEARED");

        status.innerText = "Status: Display Cleared";
        lastUpdated.innerText = new Date().toLocaleTimeString();

    } catch (error) {
        console.error(error);
        status.innerText = "Status: Clear failed";
    }
};

// CHARACTER COUNTER
noticeInput.addEventListener("input", function() {
    counter.innerText = this.value.length + " / 200";
});

// LIVE FIREBASE LISTENER
async function listenFirebase() {

    try {
        const response = await fetch(FIREBASE_URL);

        if (!response.ok) {
            throw new Error("Firebase read failed");
        }

        const notice = await response.json();

        if (typeof notice === "string" && notice !== lastFirebaseNotice) {

            lastFirebaseNotice = notice;

            if (notice !== "") {
                showNotice(notice);
            } else {
                showNotice("WAITING FOR MESSAGE...");
            }

            lastUpdated.innerText = new Date().toLocaleTimeString();
        }

    } catch (error) {
        console.error("Firebase listener:", error);
    }
}

// Check Firebase periodically
listenFirebase();
setInterval(listenFirebase, 2000);

// CLOCK
function updateClock() {
    document.getElementById("clock").innerText =
        new Date().toLocaleTimeString();
}

setInterval(updateClock, 1000);
updateClock();
