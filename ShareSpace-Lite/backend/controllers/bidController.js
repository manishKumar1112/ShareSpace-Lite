import Bid from '../models/Bid.js';
import Item from '../models/Item.js';

// @desc    Get bids for an item
// @route   GET /api/bids/:itemId
// @access  Public
export const getItemBids = async (req, res) => {
  try {
    const bids = await Bid.find({ itemId: req.params.itemId })
      .populate('bidderId', 'name')
      .sort({ amount: -1 });

    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
