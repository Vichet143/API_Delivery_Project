const express = require("express")
const bodyParser = require("body-parser");
const cors = require("cors");
require('dotenv').config();

const authRoutes = require("./routes/authRouters")
const userRoutes = require("./routes/userRoutes")
const createDeliveryRoutes = require("./routes/createDeliveryroute")
const ratingRoutes = require("./routes/ratingRouter");
const paymentRoutes = require("./routes/paymentRoutes");
const chatuserRoutes = require("./routes/chatuserRoutes");
const transporterRoutes = require("./routes/transporterRoutes");
const transporterDeliveryRoutes = require("./routes/transporterDeliveryRoutes")
const chatRoutes = require("./routes/chatRoutes")
const { Server } = require('socket.io');
const http = require('http');
const router = express.Router();

const app = express()
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
  : ["http://localhost:5173"];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    if (corsOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: corsOrigins,
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('a user connected');
  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});


app.use("/auth", authRoutes)
app.use("/transporter", transporterRoutes);
app.use("/user", userRoutes)
app.use("", ratingRoutes)
app.use("", createDeliveryRoutes)
app.use("", paymentRoutes)
app.use("", chatuserRoutes)
app.use("/transporter", transporterDeliveryRoutes)
app.use("", chatRoutes)

// import("./routes/ratingRouter.js").then((ratingRoutes) => {
//   app.use("", ratingRoutes.default);
// });
router.put("/test/:id", (req, res) => {
  res.json({ message: "PATCH works", id: req.params.id });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});



const port = process.env.PORT || 3000;
const host = process.env.HOST || "0.0.0.0";

server.listen(port, host, () => {
  console.log(`Server running on ${host}:${port}`);
});
