const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');

// In-memory mapping to keep track of active room users
// Key: discussionId, Value: Set of usernames
const roomUsers = new Map();

// Map of socket.id -> { username, discussionId } to clean up on disconnect
const activeConnections = new Map();

const registerSocketHandler = (io) => {
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;

      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_for_dev_only');
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      // Attach user info to socket
      socket.user = user;
      next();
    } catch (err) {
      console.error('Socket authentication failed:', err.message);
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (User: ${socket.user.username})`);

    // Event: Join a discussion room
    socket.on('join_room', ({ discussionId }) => {
      socket.join(discussionId);
      console.log(`User ${socket.user.username} joined room: ${discussionId}`);

      // Track active user in room
      if (!roomUsers.has(discussionId)) {
        roomUsers.set(discussionId, new Set());
      }
      roomUsers.get(discussionId).add(socket.user.username);
      activeConnections.set(socket.id, { username: socket.user.username, discussionId });

      // Broadcast updated user list to the room
      io.to(discussionId).emit('room_users', {
        discussionId,
        users: Array.from(roomUsers.get(discussionId)),
      });

      // Send a system message alert to other room members
      socket.to(discussionId).emit('system_message', {
        content: `${socket.user.username} has joined the chat.`,
        createdAt: new Date(),
      });
    });

    // Event: Send a chat message
    socket.on('send_message', async ({ discussionId, content }) => {
      try {
        if (!content || !content.trim()) return;

        // Save message to MongoDB
        let message = await Message.create({
          content: content.trim(),
          sender: socket.user._id,
          discussion: discussionId,
        });

        // Populate sender info
        message = await message.populate('sender', 'username avatar');

        // Broadcast message to all users in the room
        io.to(discussionId).emit('receive_message', message);
      } catch (err) {
        console.error('Error saving socket message:', err.message);
        socket.emit('error_message', 'Could not send message');
      }
    });

    // Event: User starts typing
    socket.on('typing', ({ discussionId }) => {
      socket.to(discussionId).emit('user_typing', {
        username: socket.user.username,
      });
    });

    // Event: User stops typing
    socket.on('stop_typing', ({ discussionId }) => {
      socket.to(discussionId).emit('user_stop_typing', {
        username: socket.user.username,
      });
    });

    // Event: Leave a room explicitly
    socket.on('leave_room', ({ discussionId }) => {
      socket.leave(discussionId);
      console.log(`User ${socket.user.username} left room: ${discussionId}`);

      // Remove from room list
      if (roomUsers.has(discussionId)) {
        roomUsers.get(discussionId).delete(socket.user.username);
        // Broadcast update
        io.to(discussionId).emit('room_users', {
          discussionId,
          users: Array.from(roomUsers.get(discussionId)),
        });

        // Send a system message alert
        socket.to(discussionId).emit('system_message', {
          content: `${socket.user.username} has left the chat.`,
          createdAt: new Date(),
        });
      }
    });

    // Event: Socket disconnection
    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      const userDetails = activeConnections.get(socket.id);
      
      if (userDetails) {
        const { username, discussionId } = userDetails;
        activeConnections.delete(socket.id);

        if (roomUsers.has(discussionId)) {
          roomUsers.get(discussionId).delete(username);
          
          // Broadcast update
          io.to(discussionId).emit('room_users', {
            discussionId,
            users: Array.from(roomUsers.get(discussionId)),
          });

          // Send system alert
          socket.to(discussionId).emit('system_message', {
            content: `${username} has disconnected.`,
            createdAt: new Date(),
          });
        }
      }
    });
  });
};

module.exports = registerSocketHandler;
