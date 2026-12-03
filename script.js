const FIREBASE_URL = "https://smart-notice-board-1b11f-default-rtdb.asia-southeast1.firebasedatabase.app/notice.json";

const noticeInput = document.getElementById("notice");
const display = document.getElementById("display");
const status = document.getElementById("status");
const counter = document.getElementById("counter");
const lastUpdated = document.getElementById("lastUpdated");
const clock = document.getElementById("clock");
const sendButton = document.getElementById("sendButton");
const clearButton = document.getElementById("clearButton");
const firebaseState = document.getElementById("firebaseState");
const sidebarConnection = document.getElementById("sidebarConnection");
const composerFeedback = document.getElementById("composerFeedback");
const activityList = document.getElementById("activityList");

let lastFirebaseNotice = null;
let isSending = false;

function showNotice(message) {
  const text = message || "WAITING FOR MESSAGE...";
  if (display.textContent !== text) {
    display.textContent = text;
    display.style.animation = "none";
    void display.offsetWidth;
    display.style.animation = "";
  }
}

function setConnectionState(online) {
  firebaseState.innerHTML = online ? "<i></i> CONNECTED" : "<i></i> UNAVAILABLE";
  firebaseState.style.color = online ? "#5ee0ae" : "#ff8b8b";
  sidebarConnection.textContent = online ? "Firebase reachable" : "Firebase unavailable";
  sidebarConnection.style.color = online ? "#8deac2" : "#ff9b9b";
}

function addActivity(message, type = "sent") {
  const empty = activityList.querySelector(".empty-activity");
  if (empty) empty.remove();

  const item = document.createElement("div");
  item.className = "activity-item";
  const icon = document.createElement("span");
  icon.className = "activity-icon";
  icon.textContent = type === "clear" ? "⌫" : "↗";
  const copy = document.createElement("div");
  copy.className = "activity-copy";
  const title = document.createElement("strong");
  title.textContent = type === "clear" ? "Display cleared" : message;
  const detail = document.createElement("small");
  detail.textContent = type === "clear" ? "CLEAR COMMAND" : "NOTICE TRANSMITTED";
  const time = document.createElement("span");
  time.className = "activity-time";
  time.textContent = new Date().toLocaleTimeString();
  copy.append(title, detail);
  item.append(icon, copy, time);
  activityList.prepend(item);
  while (activityList.children.length > 5) activityList.lastElementChild.remove();
}

async function writeFirebase(value) {
  const response = await fetch(FIREBASE_URL, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value)
  });
  if (!response.ok) throw new Error("Firebase request failed: " + response.status);
  return response.json();
}

sendButton.addEventListener("click", async () => {
  const message = noticeInput.value.trim();
  if (!message) { alert("Please enter a notice!"); noticeInput.focus(); return; }
  if (isSending) return;

  isSending = true;
  sendButton.disabled = clearButton.disabled = true;
  status.textContent = "Sending notice…";
  composerFeedback.textContent = "Transmitting message to Firebase…";

  try {
    await writeFirebase(message);
    lastFirebaseNotice = message;
    showNotice(message);
    status.textContent = "Notice sent successfully";
    composerFeedback.textContent = "Your notice was saved to Firebase.";
    noticeInput.value = "";
    counter.textContent = "0 / 200";
    lastUpdated.textContent = new Date().toLocaleTimeString();
    addActivity(message);
    setConnectionState(true);
  } catch (error) {
    console.error("Send error:", error);
    status.textContent = "Connection failed";
    composerFeedback.textContent = "Could not send. Check internet or Firebase rules.";
    setConnectionState(false);
    alert("Could not send notice to Firebase.");
  } finally {
    isSending = false;
    sendButton.disabled = clearButton.disabled = false;
  }
});

clearButton.addEventListener("click", async () => {
  if (isSending) return;
  isSending = true;
  sendButton.disabled = clearButton.disabled = true;
  status.textContent = "Clearing display…";
  composerFeedback.textContent = "Sending clear command…";

  try {
    await writeFirebase("");
    lastFirebaseNotice = "";
    showNotice("WAITING FOR MESSAGE...");
    noticeInput.value = "";
    counter.textContent = "0 / 200";
    lastUpdated.textContent = new Date().toLocaleTimeString();
    status.textContent = "Display cleared";
    composerFeedback.textContent = "Clear command saved to Firebase.";
    addActivity("", "clear");
    setConnectionState(true);
  } catch (error) {
    console.error("Clear error:", error);
    status.textContent = "Clear failed";
    composerFeedback.textContent = "Could not clear. Check your connection.";
    setConnectionState(false);
  } finally {
    isSending = false;
    sendButton.disabled = clearButton.disabled = false;
  }
});

noticeInput.addEventListener("input", function () {
  counter.textContent = this.value.length + " / 200";
});

async function listenFirebase() {
  try {
    const response = await fetch(FIREBASE_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("Firebase read failed: " + response.status);
    const notice = await response.json();
    setConnectionState(true);
    if (typeof notice !== "string") return;
    if (notice !== lastFirebaseNotice) {
      lastFirebaseNotice = notice;
      showNotice(notice.trim() ? notice : "WAITING FOR MESSAGE...");
      lastUpdated.textContent = new Date().toLocaleTimeString();
    }
  } catch (error) {
    console.error("Firebase listener error:", error);
    setConnectionState(false);
  }
}

function updateClock() { clock.textContent = new Date().toLocaleTimeString(); }
listenFirebase();
setInterval(listenFirebase, 3000);
updateClock();
setInterval(updateClock, 1000);
