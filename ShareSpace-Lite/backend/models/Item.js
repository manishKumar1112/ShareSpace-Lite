import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Books', 'Electronics', 'Furniture', 'Clothing', 'Study Materials', 'Sports Equipment', 'Others'],
    },
    image: { type: String },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isAuction: { type: Boolean, default: false },
    auctionEndsAt: { type: Date },
    status: { type: String, enum: ['Available', 'Sold'], default: 'Available' },
    expireAt: { type: Date, expires: 0 },
    sellerPaymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    commission_percentage: { type: Number, default: 0 },
    commission_amount: { type: Number, default: 0 },
    seller_payout_amount: { type: Number, default: 0 },
    itemNumber: { type: String, unique: true, sparse: true }
  },
  { timestamps: true }
);

const Item = mongoose.model('Item', itemSchema);
export default Item;
