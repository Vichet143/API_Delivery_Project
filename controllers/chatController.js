const Conversation = require("../modals/conversationModel");
const Message = require("../modals/messageModel");

// CREATE CONVERSATION
exports.createConversation = async (req, res) => {
  const { delivery_id, transporter_id } = req.body;
  const user_id = req.user.id;

  const { data, error } = await Conversation.createConversation({
    delivery_id,
    user_id,
    transporter_id
  });

  if (error) return res.status(400).json({ error });

  res.json(data);
};

exports.getConversationByDeliveryId = async (req, res) => {
  const { delivery_id } = req.params;

  const { data, error } = await Conversation.getByDeliveryId(delivery_id);

  if (error) {
    return res.status(404).json({
      message: "Conversation not found",
      error
    });
  }

  res.json(data);
};

// SEND MESSAGE
exports.sendMessage = async (req, res) => {
  const { conversation_id, message } = req.body;
  const sender_id = req.user?.id || req.transporter?.transporter_id;
  const sender_role = req.user?.role?.toLowerCase() || req.transporter?.role;

  console.log("Sender ID:", sender_id);
  console.log("Sender Role:", sender_role);

  if (!sender_id || !sender_role) {
    return res.status(400).json({ error: "Invalid sender_id or sender_role" });
  }

  if (!conversation_id || !message) {
    return res.status(400).json({ error: "conversation_id and message are required" });
  }


  console.log("=== DEBUG SEND MESSAGE ===");
  console.log("User from token:", req.user);
  console.log("Sender ID:", sender_id);
  console.log("Sender Role:", sender_role);
  console.log("Conversation ID:", conversation_id);
  console.log("Message:", message);
  console.log("==========================");

  if (!sender_id) {
    return res.status(400).json({ error: "Invalid sender_id" });
  }


  if (!conversation_id || !message) {
    return res.status(400).json({ error: "conversation_id and message are required" });
  }

  try {
    const { data, error } = await Message.createMessage({
      conversation_id,
      sender_id,
      sender_role,
      message
    });

    if (error) return res.status(400).json({ error });

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};



// GET CHAT MESSAGES
exports.getMessages = async (req, res) => {
  const { conversation_id } = req.params;

  const { data, error } = await Message.getMessagesByConversation(conversation_id);

  if (error) return res.status(400).json({ error });

  res.json(data);
};

// In chatController.js
exports.getMyConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let conversations;

    if (userRole === 'user') {
      conversations = await Conversation.findAll({
        where: { user_id: userId },
        include: [
          { model: User, as: 'user' },
          { model: User, as: 'transporter' },
          { model: Delivery, as: 'delivery' }
        ],
        order: [['updated_at', 'DESC']]
      });
    } else if (userRole === 'transporter') {
      conversations = await Conversation.findAll({
        where: { transporter_id: userId },
        include: [
          { model: User, as: 'user' },
          { model: User, as: 'transporter' },
          { model: Delivery, as: 'delivery' }
        ],
        order: [['updated_at', 'DESC']]
      });
    } else if (userRole === 'admin') {
      conversations = await Conversation.findAll({
        include: [
          { model: User, as: 'user' },
          { model: User, as: 'transporter' },
          { model: Delivery, as: 'delivery' }
        ],
        order: [['updated_at', 'DESC']]
      });
    }

    res.json(conversations);
  } catch (error) {
    console.error("Error getting conversations:", error);
    res.status(500).json({ error: "Failed to get conversations" });
  }
};

// Get transporter's conversations
exports.getTransporterConversations = async (req, res) => {
  try {
    const transporterId = req.user.id;

    const conversations = await Conversation.findAll({
      where: { transporter_id: transporterId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstname', 'lastname', 'email']
        },
        {
          model: Delivery,
          as: 'delivery',
          attributes: ['id', 'delivery_number', 'status', 'pickup_address', 'delivery_address']
        }
      ],
      order: [['updated_at', 'DESC']]
    });

    res.json(conversations);
  } catch (error) {
    console.error("Error getting transporter conversations:", error);
    res.status(500).json({ error: "Failed to get conversations" });
  }
};

// Get user's conversations
exports.getUserConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.findAll({
      where: { user_id: userId },
      include: [
        {
          model: User,
          as: 'transporter',
          attributes: ['id', 'firstname', 'lastname', 'email']
        },
        {
          model: Delivery,
          as: 'delivery',
          attributes: ['id', 'delivery_number', 'status', 'pickup_address', 'delivery_address']
        }
      ],
      order: [['updated_at', 'DESC']]
    });

    res.json(conversations);
  } catch (error) {
    console.error("Error getting user conversations:", error);
    res.status(500).json({ error: "Failed to get conversations" });
  }
};

// Get all conversations for current user (general endpoint)
exports.getMyConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let whereClause = {};

    if (userRole === 'user') {
      whereClause.user_id = userId;
    } else if (userRole === 'transporter') {
      whereClause.transporter_id = userId;
    }
    // Admin: no where clause = get all conversations

    const conversations = await Conversation.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstname', 'lastname', 'email']
        },
        {
          model: User,
          as: 'transporter',
          attributes: ['id', 'firstname', 'lastname', 'email']
        },
        {
          model: Delivery,
          as: 'delivery',
          attributes: ['id', 'delivery_number', 'status', 'pickup_address', 'delivery_address']
        }
      ],
      order: [['updated_at', 'DESC']]
    });

    // Format response with proper names
    const formattedConversations = conversations.map(conv => ({
      id: conv.id,
      user_id: conv.user_id,
      transporter_id: conv.transporter_id,
      delivery_id: conv.delivery_id,
      last_message_at: conv.last_message_at,
      created_at: conv.created_at,
      updated_at: conv.updated_at,
      user_name: conv.user ? `${conv.user.firstname} ${conv.user.lastname}` : 'Unknown User',
      transporter_name: conv.transporter ? `${conv.transporter.firstname} ${conv.transporter.lastname}` : 'Unknown Transporter',
      delivery_info: conv.delivery
    }));

    res.json(formattedConversations);
  } catch (error) {
    console.error("Error getting conversations:", error);
    res.status(500).json({ error: "Failed to get conversations" });
  }
};
