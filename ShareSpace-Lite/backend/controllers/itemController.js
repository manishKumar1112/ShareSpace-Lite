import Item from '../models/Item.js';
import Config from '../models/Config.js';

// @desc    Create an item
// @route   POST /api/items
// @access  Private
export const createItem = async (req, res) => {
  try {
    const { title, description, price, category, image, isAuction, auctionEndsAt } = req.body;

    const item = new Item({
      title,
      description,
      price,
      category,
      image,
      isAuction,
      auctionEndsAt,
      sellerId: req.user._id,
    });

    // Auto-generate itemNumber: ITM-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    item.itemNumber = `ITM-${dateStr}-${randomNum}`;

    const createdItem = await item.save();
    res.status(201).json(createdItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all items
// @route   GET /api/items
// @access  Public
export const getItems = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? {
          title: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    const category = req.query.category ? { category: req.query.category } : {};

    const items = await Item.find({ ...keyword, ...category }).populate('sellerId', 'name email averageRating numRatings');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get item by ID
// @route   GET /api/items/:id
// @access  Public
export const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('sellerId', 'name email phone averageRating numRatings');

    if (item) {
      res.json(item);
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Buy an item (mark as Sold)
// @route   PUT /api/items/:id/buy
// @access  Private
export const buyItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('sellerId', 'name email phone averageRating numRatings');

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.sellerId._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot buy your own item' });
    }

    if (item.status === 'Sold') {
      return res.status(400).json({ message: 'Item is already sold' });
    }

    item.status = 'Sold';
    // Remove the item automatically after 24 hours
    item.expireAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Calculate commission
    let commissionPercentage = 5; // default
    const config = await Config.findOne({ key: 'admin_commission' });
    if (config && !isNaN(Number(config.value))) {
      commissionPercentage = Number(config.value);
    }

    const commAmount = (item.price * commissionPercentage) / 100;
    const payoutAmount = Math.max(0, item.price - commAmount);

    item.commission_percentage = commissionPercentage;
    item.commission_amount = commAmount;
    item.seller_payout_amount = payoutAmount;

    await item.save();

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an item
// @route   PUT /api/items/:id
// @access  Private
export const updateItem = async (req, res) => {
  try {
    const { title, description, price, category, image, status } = req.body;

    const item = await Item.findById(req.params.id);

    if (item) {
      if (item.sellerId.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized to update this item' });
      }

      item.title = title || item.title;
      item.description = description || item.description;
      item.price = price || item.price;
      item.category = category || item.category;
      item.image = image || item.image;
      
      if (status && status !== item.status) {
        if (status === 'Sold') {
          item.expireAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        } else {
          item.expireAt = undefined;
        }
      }
      item.status = status || item.status;

      const updatedItem = await item.save();
      res.json(updatedItem);
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an item
// @route   DELETE /api/items/:id
// @access  Private
export const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (item) {
      if (item.sellerId.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized to delete this item' });
      }

      await item.deleteOne();
      res.json({ message: 'Item removed' });
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
