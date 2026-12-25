
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

const PORT = process.env.PORT || 3000;
const ROOM = "ab-network-test";
const MAX_MESSAGES = 100;

// Serve frontend
app.use(express.static("public"));

// Temporary in-memory storage
const messages = [];
const users = new Map();

// Basic health check
app.get("/health", (req, res) => {
    res.json({
        service: "AB NETWORK",
        status: "online",
        connectedUsers: users.size
    });
});

// Socket.IO connection
io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    // Assign temporary guest username
    const username = "Guest-" + socket.id.slice(0, 5);

    users.set(socket.id, username);

    // Join shared testing room
    socket.join(ROOM);

    // Send chat history
    socket.emit("chat-history", messages);

    // Broadcast online count
    io.to(ROOM).emit("online-count", users.size);

    console.log(username, "joined AB NETWORK");

    // Receive message
    socket.on("send-message", (text) => {

        if (typeof text !== "string") return;

        const content = text.trim();

        if (!content || content.length > 2000) return;

        const message = {
            id: `${socket.id}-${Date.now()}`,
            senderId: socket.id,
            username: users.get(socket.id),
            text: content,
            time: new Date().toISOString()
        };

        // Store message
        messages.push(message);

        // Keep only latest 100 messages
        if (messages.length > MAX_MESSAGES) {
            messages.shift();
        }

        // Broadcast to shared room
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
    console.log("--------------------------------");
    console.log("       AB NETWORK SERVER");
    console.log("--------------------------------");
    console.log(`Status: RUNNING`);
    console.log(`Port: ${PORT}`);
    console.log("--------------------------------");
});
