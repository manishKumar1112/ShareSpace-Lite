import Message from '../models/Message.js';

// @desc    Get messages between two users for a specific item
// @route   GET /api/messages/:itemId/:otherUserId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      itemId: req.params.itemId,
      $or: [
        { senderId: req.user._id, receiverId: req.params.otherUserId },
        { senderId: req.params.otherUserId, receiverId: req.user._id },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all conversations for a user
// @route   GET /api/messages/conversations
// @access  Private
export const getUserConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    // Find all messages where user is either sender or receiver
    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
    })
      .populate('senderId', 'name profileImage')
      .populate('receiverId', 'name profileImage')
      .populate('itemId', 'title image')
      .sort({ createdAt: -1 });

    // Deduplicate to get unique conversations (based on itemId + otherUserId)
    const conversationsMap = new Map();

    messages.forEach((msg) => {
      const otherUser = msg.senderId._id.toString() === userId.toString() ? msg.receiverId : msg.senderId;
      const key = `${msg.itemId?._id}_${otherUser._id}`;
      
      if (!conversationsMap.has(key) && msg.itemId) {
        conversationsMap.set(key, {
          item: msg.itemId,
          otherUser,
          lastMessage: msg.content,
          timestamp: msg.createdAt,
        });
      }
    });

    res.json(Array.from(conversationsMap.values()));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
