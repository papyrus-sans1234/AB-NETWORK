
const socket = io();

const messages = document.getElementById("messages");
const form = document.getElementById("messageForm");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");

const statusDot = document.getElementById("statusDot");
const connectionStatus = document.getElementById("connectionStatus");
const onlineCount = document.getElementById("onlineCount");
const lastPreview = document.getElementById("lastPreview");

let firstMessageReceived = false;

function clearWelcome() {
    const welcome = messages.querySelector(".welcome");

    if (welcome) {
        welcome.remove();
    }
}

function displayMessage(message) {
    clearWelcome();

    const bubble = document.createElement("div");

    bubble.className = "message";

    if (message.senderId === socket.id) {
        bubble.classList.add("own");
    }

    const username = document.createElement("div");
    username.className = "message-user";
    username.textContent = message.username;

    const text = document.createElement("div");
    text.className = "message-text";
    text.textContent = message.text;

    const time = document.createElement("div");
    time.className = "message-time";

    time.textContent = new Date(message.time).toLocaleTimeString(
        [],
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );

    bubble.appendChild(username);
    bubble.appendChild(text);
    bubble.appendChild(time);

    messages.appendChild(bubble);

    messages.scrollTop = messages.scrollHeight;

    lastPreview.textContent = message.text;
}

socket.on("connect", () => {
    statusDot.classList.add("connected");
    connectionStatus.textContent = "Connected";
    sendButton.disabled = false;
});

socket.on("disconnect", () => {
    statusDot.classList.remove("connected");
    connectionStatus.textContent = "Disconnected";
    sendButton.disabled = true;
});

socket.on("chat-history", (history) => {
    if (!Array.isArray(history)) return;

    history.forEach(displayMessage);
});

socket.on("receive-message", (message) => {
    if (!message || typeof message.text !== "string") return;

    displayMessage(message);
});

socket.on("online-count", (count) => {
    onlineCount.textContent = count + " online";
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();

    if (!text || !socket.connected) return;

    socket.emit("send-message", text);

    input.value = "";
    input.focus();
});
