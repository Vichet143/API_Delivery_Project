const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");
const auth = require("../middleware/chatMiddleware");

router.post(
  "/conversation",
  auth(["user", "transporter", "admin"]),
  chatController.createConversation
);

router.get(
  "/conversations",
  auth(["user", "transporter", "admin"]),
  chatController.getMyConversations
);

router.get(
  "/conversation/:delivery_id",
  auth(["user", "transporter", "admin"]),
  chatController.getConversationByDeliveryId
);

router.post(
  "/message",
  auth(["user", "transporter", "admin"]),
  chatController.sendMessage
);

router.get(
  "/message/:conversation_id",
  auth(["user", "transporter", "admin"]),
  chatController.getMessages
);

router.get(
  "/conversations/transporter",
  auth(["transporter"]),
  chatController.getTransporterConversations
);

router.get(
  "/conversations/user",
  auth(["user"]), // Only for users
  chatController.getUserConversations
);

module.exports = router;