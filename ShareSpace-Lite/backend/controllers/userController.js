import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        ratings: user.ratings,
        averageRating: user.averageRating,
        numRatings: user.numRatings,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      if (req.body.upiId !== undefined) {
        user.upiId = req.body.upiId;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        upiId: updatedUser.upiId,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Rate a user
// @route   POST /api/user/:id/rating
// @access  Private
export const rateUser = async (req, res) => {
  try {
    const { rating, review, itemId } = req.body;
    const targetUserId = req.params.id;
    const reviewerId = req.user._id;

    if (targetUserId === reviewerId.toString()) {
      return res.status(400).json({ message: 'You cannot rate yourself' });
    }

    const user = await User.findById(targetUserId);

    if (user) {
      // Check if already reviewed for this specific item to prevent spam
      const alreadyReviewed = user.ratings.find(
        (r) => r.reviewerId.toString() === reviewerId.toString() && r.itemId.toString() === itemId.toString()
      );

      if (alreadyReviewed) {
        return res.status(400).json({ message: 'You have already rated this user for this transaction' });
      }

      const newRating = {
        rating: Number(rating),
        review,
        reviewerId,
        itemId
      };

      user.ratings.push(newRating);
      user.numRatings = user.ratings.length;
      user.averageRating =
        user.ratings.reduce((acc, item) => item.rating + acc, 0) / user.ratings.length;

      await user.save();

      // Create and emit notification for the seller
      const notification = new Notification({
        userId: targetUserId,
        type: 'review',
        content: `You received a new ${rating}-star rating for an item`,
        relatedItemId: itemId
      });
      await notification.save();

      if (req.io) {
        req.io.to(targetUserId.toString()).emit('receive_notification', notification);
      }

      res.status(201).json({ message: 'Rating added successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
