# CommunitySpace | Community Discussion Forum with Real-Time Chat

An industry-grade, full-stack MERN application combining persistent, search-indexed community discussion threads (like Reddit/StackOverflow) with dedicated, instant messaging chat rooms (like Slack/Discord) using WebSockets (Socket.IO).

This project features a premium glassmorphic dark-mode interface, structured discussion boards, JWT authentication, and interactive, real-time feedback systems (active online members counter, dynamic typing notifications, and instant messaging channels).

---

## 🚀 Key Features

- **Double-Sided Topic Boards:** Every discussion topic has two sections:
  1. **Discussion Thread (Forum):** Persistent, chronological replies saved to the database. Perfect for structured Q&A.
  2. **Live Chat Room (Instant Messenger):** Instant WebSockets communication for active members. Ideal for quick, real-time chit-chat.
- **WebSocket Synchronization (Socket.IO):**
  - Instant text transmission with timestamps.
  - Dynamic **typing indicators** ("User is typing...").
  - Live **active member list** and online user counters.
  - Automated system notices (joins, leaves, disconnects).
- **JWT Authentication & Security:** Secure signup and login with token verification, salted password hashing via `bcryptjs`, and protected REST and WebSocket connections.
- **Modern Search & Tags Filter:** Instantly filter topics using search keywords or filter badges (General, Technology, Showcase, Support, Q&A, etc.).
- **Premium Glassmorphic UI:** Built with custom Tailwind CSS v3 dark themes, sleek gradients, responsive grid layouts, custom scrollbars, and fluid hover animations.
- **SEO Best Practices:** Semantic HTML5 structure, custom page title configurations, and descriptions for search index visibility.

---

## 🛠️ Tech Stack

- **Frontend:** React.js (Vite, React Router v7, Lucide Icons, Tailwind CSS v3)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (using Mongoose schemas)
- **Real-Time Engine:** Socket.IO & Socket.IO-Client (WebSocket layer)
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs password hashing

---

## 📐 Project Architecture

```text
                     +---------------------------------------+
                     |             React Frontend            |
                     |  (Vite, Tailwind, Contexts, Routing)  |
                     +-------+-----------------------+-------+
                             |                       |
                  HTTP REST  |                       | WebSockets
                  (Axios)    |                       | (Socket.IO)
                             v                       v
                     +-------+-------+       +-------+-------+
                     | Express API   |       | Socket.IO     |
                     | Server        |       | WS Server     |
                     +-------+-------+       +-------+-------+
                             |                       |
                             +-----------+-----------+
                                         |
                                         v
                                  Mongoose Model
                                         |
                                         v
                                 +---------------+
                                 |  MongoDB      |
                                 |  Database     |
                                 +---------------+
```

---

## 📂 Folder Structure

```text
Community-Discussion-Forum-RealTime-Chat/
│
├── client/                          # React Frontend
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── components/              # Navbar, PrivateRoute
│   │   ├── contexts/                # AuthContext, SocketContext
│   │   ├── pages/                   # Login, Register, Dashboard, CreateDiscussion, DiscussionDetail
│   │   ├── services/                # api.js fetch wrappers
│   │   ├── App.jsx                  # Root router configurations
│   │   ├── index.css                # Global styling (Tailwind + Glassmorphism overrides)
│   │   └── main.jsx                 # Entry point
│   ├── package.json
│   └── tailwind.config.js
│
├── server/                          # Node.js/Express Backend
│   ├── config/                      # db.js (MongoDB Connection)
│   ├── controllers/                 # authController, discussionController, commentController, messageController
│   ├── middleware/                  # authMiddleware (JWT Verification)
│   ├── models/                      # User, Discussion, Comment, Message
│   ├── routes/                      # Route definitions
│   ├── sockets/                     # socketHandler (WebSocket listeners)
│   ├── .env.example                 # Environment settings template
│   ├── server.js                    # Core HTTP & WS entry point
│   └── package.json
│
├── README.md                        # Documentation
└── .gitignore                       # Git ignore mappings
```

---

## 📡 API Endpoints

### 🔑 Authentication Routes (`/api/auth`)
* `POST /register` - Sign up new user. Returns user details & JWT token.
* `POST /login` - Sign in existing user. Returns user details & JWT token.
* `GET /me` - Get current user profile (JWT protected).

### 📝 Discussion Board Routes (`/api/discussions`)
* `GET /` - Retrieve all discussions (sorted by newest first).
* `GET /:id` - Retrieve a single discussion topic by ID.
* `POST /` - Create a new discussion board (JWT protected).
* `DELETE /:id` - Delete a discussion board (JWT protected, Creator only).

### 💬 Forum Comments Routes (`/api/comments`)
* `GET /:discussionId` - Retrieve all comments (replies) for a discussion board.
* `POST /:discussionId` - Post a comment under a discussion board (JWT protected).

### 🚀 Chat History Routes (`/api/messages`)
* `GET /:discussionId` - Fetch the historical live chat records for a room (JWT protected).

---

## ⚡ Socket.IO Events

### Client-to-Server Events
* `join_room` `{ discussionId }`: Requests to enter a discussion room channel.
* `send_message` `{ discussionId, content }`: Sends an instant message.
* `typing` `{ discussionId }`: Broadcasts that the user is actively typing.
* `stop_typing` `{ discussionId }`: Broadcasts that the user has stopped typing.
* `leave_room` `{ discussionId }`: Exits the room channel explicitly.

### Server-to-Client Events
* `room_users` `{ discussionId, users }`: Returns a list of active users online in the room.
* `receive_message` `[Message Object]`: Broadcasts new messages to all room members.
* `system_message` `{ content, createdAt }`: Logs room alerts (e.g. "User joined the chat").
* `user_typing` `{ username }`: Alerts that a specific user is typing.
* `user_stop_typing` `{ username }`: Alerts that a specific user stopped typing.

---

## 💻 Installation & Local Running

### Prerequisites
* [Node.js](https://nodejs.org/en/) installed.
* [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally, or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cloud URI.

### 📦 Backend Setup
1. Open a terminal and navigate to the server folder:
   ```bash
   cd server
   ```
2. Install server dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` directory (Refer to `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/community-forum
   JWT_SECRET=your_jwt_secret_key_here
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```
4. Start the server in development mode (utilizing nodemon):
   ```bash
   npm run dev
   ```

### 🎨 Frontend Setup
1. Open a second terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Boot up the Vite developer server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the localhost page:
   ```text
   http://localhost:5173
   ```

---

## 🧑‍💻 Simulation Walkthrough & Testing

To simulate the real-time websocket capability locally:
1. **Open two browser windows:** One standard window and one private/incognito window side-by-side.
2. **Register two distinct users:** e.g., `User_A` in window 1, and `User_B` in window 2.
3. **Dashboard View:** Both users will land on the Dashboard.
4. **Create a Thread:** Let `User_A` click "Start Topic" and create a discussion titled *"Testing WebSockets"*, category *"Q&A"*, tags *"react, socket.io"*.
5. **Real-time Refresh:** Both users will instantly see the new topic card on their dashboard.
6. **Enter the Room:** Both users click "Join Room & Chat" for the newly created topic.
7. **System Alerts:** The chat feed in both windows will display system messages confirming their entries (e.g., *"User_A has joined the chat"*, *"User_B has joined the chat"*).
8. **Typing Indicators:** Let `User_A` type inside the message field. Notice the typing indicator *"User_A is typing..."* instantly appears at the bottom of `User_B`'s chat frame.
9. **Messaging Exchange:** Send chat messages back and forth. They will appear immediately in both frames with correct avatar bindings and local times.
10. **Leave Comment:** Underneath the chat, let `User_B` post a persistent comment. It will submit and display under the persistent discussion thread. If `User_A` refreshes the page, the comment persists (retrieved from database), while chat logs also restore from the message histories API.

---

## 🎓 Learning Outcomes & Interview Prep

When presenting this project in software engineering interviews, focus on these talking points:

1. **State Management & Sockets Lifecycle:** How you decoupled connection hooks inside `SocketContext` to sync with the login status, ensuring sockets automatically clean up, avoiding memory leaks, multiple triggers, or unauthorized socket queries.
2. **Cascading Deletes in MongoDB:** How deleting a discussion automatically triggers controller-based queries to purge comments and messages, maintaining clean database relationships.
3. **Debounced Socket Emitters:** How you implemented a 2-second timeout buffer to stop typing emits, avoiding network choke points when a user types rapidly.
4. **JWT Security Handshakes:** How the socket connection runs through an authorization middleware during handshake checks, keeping malicious actors from listening to websocket rooms.
