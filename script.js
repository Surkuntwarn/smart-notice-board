
const FIREBASE_URL =
"https://smart-notice-board-1b11f-default-rtdb.asia-southeast1.firebasedatabase.app/notice.json";

// HTML ELEMENTS
const noticeInput = document.getElementById("notice");
const display = document.getElementById("display");
const status = document.getElementById("status");
const counter = document.getElementById("counter");
const lastUpdated = document.getElementById("lastUpdated");
const clock = document.getElementById("clock");

let lastFirebaseNotice = null;
let isSending = false;

// DISPLAY MESSAGE
function showNotice(message) {

    const newMessage = message || "WAITING FOR MESSAGE...";

    // Avoid unnecessary display updates
    if (display.innerText === newMessage) {
        return;
    }

    display.innerText = newMessage;
}

// SEND NOTICE TO FIREBASE
document.getElementById("sendButton").onclick = async function() {

    const notice = noticeInput.value.trim();

    if (notice === "") {
        alert("Please enter a notice!");
        return;
    }

    if (isSending) return;

    isSending = true;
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

        console.error("Send error:", error);

        status.innerText = "Status: Connection failed";

        alert("Could not send notice to Firebase.");

    } finally {
        isSending = false;
    }
};

// CLEAR NOTICE
document.getElementById("clearButton").onclick = async function() {

    if (isSending) return;

    isSending = true;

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
            throw new Error("Firebase clear failed");
        }

        lastFirebaseNotice = "";

        showNotice("WAITING FOR MESSAGE...");

        status.innerText = "Status: Display Cleared";

        lastUpdated.innerText = new Date().toLocaleTimeString();

    } catch (error) {

        console.error("Clear error:", error);

        status.innerText = "Status: Clear failed";

    } finally {
        isSending = false;
    }
};

// CHARACTER COUNTER
noticeInput.addEventListener("input", function() {

    counter.innerText = this.value.length + " / 200";

});

// FETCH LATEST FIREBASE MESSAGE
async function listenFirebase() {

    try {

        const response = await fetch(FIREBASE_URL, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Firebase read failed");
        }

        const notice = await response.json();

        if (typeof notice !== "string") {
            return;
        }

        // Update only when message changes
        if (notice !== lastFirebaseNotice) {

            lastFirebaseNotice = notice;

            if (notice.trim() === "") {
                showNotice("WAITING FOR MESSAGE...");
            } else {
                showNotice(notice);
            }

            lastUpdated.innerText = new Date().toLocaleTimeString();
        }

    } catch (error) {

        console.error("Firebase listener error:", error);

    }
}

// INITIAL FIREBASE CONNECTION
listenFirebase();

// CHECK FOR NEW MESSAGES EVERY 3 SECONDS
setInterval(listenFirebase, 3000);

// LIVE CLOCK
function updateClock() {

    clock.innerText = new Date().toLocaleTimeString();

}

updateClock();

setInterval(updateClock, 1000);
