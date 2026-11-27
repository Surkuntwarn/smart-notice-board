document.getElementById("sendButton").onclick = function() {

    let notice = document.getElementById("notice").value;
    if (notice.trim() === "") {
    alert("Please enter a notice!");
    return;
}

    document.getElementById("display").innerText = notice;
    document.getElementById("status").innerText = "Status: Notice sent";
    document.getElementById("notice").value = "";
    document.getElementById("lastUpdated").innerText =
    "Last Updated: " + new Date().toLocaleTimeString();

};
document.getElementById("clearButton").onclick = function() {

    document.getElementById("notice").value = "";

    document.getElementById("display").innerText =
        "Display Cleared";
        document.getElementById("status").innerText =
    "Status: Display Cleared";

};
document.getElementById("notice").oninput = function() {

    let length = this.value.length;

    document.getElementById("counter").innerText =
        length + " / 100 characters";

};
function updateClock() {

    let time = new Date().toLocaleTimeString();

    document.getElementById("clock").innerText =
        "Time: " + time;
}

setInterval(updateClock, 1000);

updateClock();