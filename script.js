
const FIREBASE_URL =
"https://smart-notice-board-1b11f-default-rtdb.asia-southeast1.firebasedatabase.app/notice.json";

// SEND NOTICE
document.getElementById("sendButton").onclick = async function() {
    let notice = document.getElementById("notice").value;

    if (notice.trim() === "") {
        alert("Please enter a notice!");
        return;
    }

    document.getElementById("status").innerText = "Status: Sending...";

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

        document.getElementById("display").innerText = notice;
        document.getElementById("status").innerText =
            "Status: Notice sent successfully";

        document.getElementById("notice").value = "";

        document.getElementById("lastUpdated").innerText =
            "Last Updated: " + new Date().toLocaleTimeString();

    } catch (error) {
        document.getElementById("status").innerText =
            "Status: Connection failed";

        alert("Could not send notice to Firebase.");
    }
};

// CLEAR DISPLAY
document.getElementById("clearButton").onclick = async function() {
    document.getElementById("notice").value = "";
    document.getElementById("display").innerText = "Display Cleared";
    document.getElementById("status").innerText = "Status: Clearing...";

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

        document.getElementById("status").innerText =
            "Status: Display Cleared";

        document.getElementById("lastUpdated").innerText =
            "Last Updated: " + new Date().toLocaleTimeString();

    } catch (error) {
        document.getElementById("status").innerText =
            "Status: Clear failed";
    }
};

// CHARACTER COUNTER
document.getElementById("notice").oninput = function() {
    let length = this.value.length;

    document.getElementById("counter").innerText =
        length + " / 1000 characters";
};

// CLOCK
function updateClock() {
    let time = new Date().toLocaleTimeString();

    document.getElementById("clock").innerText =
        "Time: " + time;
}

setInterval(updateClock, 1000);
updateClock();
