
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve frontend files
app.use(express.static("public"));

// Temporary message storage
const messages = [];
const MAX_MESSAGES = 100;

// Connected users
const users = new Map();

// Main test room
const ROOM = "ab-network-test";

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    // Give the connection a temporary username
    const username = "Guest-" + socket.id.slice(0, 5);

    users.set(socket.id, username);

    // Join shared test room
    socket.join(ROOM);

    // Send previous messages to new connection
    socket.emit("chat-history", messages);

    // Notify everyone about online users
    io.to(ROOM).emit("online-count", users.size);

    // Handle incoming messages
    socket.on("send-message", (text) => {
        if (typeof text !== "string") return;

        const content = text.trim();

        if (!content || content.length > 2000) return;

        const message = {
            id: `${socket.id}-${Date.now()}`,
            username: users.get(socket.id),
            text: content,
            time: new Date().toISOString()
        };

        // Store message
        messages.push(message);

        if (messages.length > MAX_MESSAGES) {
            messages.shift();
        }

        // Broadcast to room
        io.to(ROOM).emit("receive-message", message);

        console.log(username + ": " + content);
    });

    // Handle disconnection
    socket.on("disconnect", () => {
        users.delete(socket.id);

        io.to(ROOM).emit("online-count", users.size);

        console.log("Disconnected:", socket.id);
    });
});

// Start server
server.listen(PORT, "0.0.0.0", () => {
    console.log(`AB NETWORK running on port ${PORT}`);
});
