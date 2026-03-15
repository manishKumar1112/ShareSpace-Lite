import Item from '../models/Item.js';
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';

// In-memory store for Admin OTPs (for simplicity instead of DB)
const adminOtpStore = {
  activeOtp: null,
  expiresAt: null,
};

// @desc    Get all pending seller payouts
// @route   GET /api/admin/payouts
// @access  Public (adminPin protected in real apps, simplified here)
export const getPendingPayouts = async (req, res) => {
  try {
    const { adminPin } = req.query;
    
    // Simple PIN check for Admin
    if (adminPin !== '2552005') {
      return res.status(401).json({ message: 'Not authorized as admin. Wrong PIN.' });
    }

    // Find all sold items where the seller has not been paid yet
    const pendingItems = await Item.find({ 
      status: 'Sold', 
      sellerPaymentStatus: 'Pending' 
    }).populate('sellerId', 'name email phone upiId');

    res.json(pendingItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark seller as paid
// @route   PUT /api/admin/payouts/:id
// @access  Public
export const markSellerPaid = async (req, res) => {
  try {
    const { adminPin } = req.body;
    
    // Simple PIN check for Admin
    if (adminPin !== '2552005') {
      return res.status(401).json({ message: 'Not authorized as admin. Wrong PIN.' });
    }

    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.status !== 'Sold') {
      return res.status(400).json({ message: 'Item is not yet sold' });
    }

    item.sellerPaymentStatus = 'Paid';
    // When marking as paid, we might want to extend or clear expireAt if admin needs to keep records,
    // but the TTL index will still delete it. Let's let the TTL index handle it.
    
    const updatedItem = await item.save();
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send Admin OTP
// @route   POST /api/admin/send-otp
// @access  Public
export const sendAdminOtp = async (req, res) => {
  try {
    const { password } = req.body;
    
    // First line of defense
    if (password !== 'Nimesh@2552005') {
       return res.status(401).json({ message: 'Invalid password' });
    }

    // Generate random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Hash it for security (even in memory)
    adminOtpStore.activeOtp = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');
      
    adminOtpStore.expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins

    // Send email specifically to kirti99788@gmail.com
    const message = `Looks like someone is trying to access the Admin Dashboard.\n\nYour Admin Access OTP is: ${otp}\n\nThis code expires in 5 minutes.`;

    await sendEmail({
      email: 'kirti99788@gmail.com',
      subject: 'ShareSpace Admin Verification Code',
      message,
    });

    res.status(200).json({ success: true, message: 'OTP sent to designated email' });
  } catch (error) {
    console.error(error);
    adminOtpStore.activeOtp = null;
    adminOtpStore.expiresAt = null;
    res.status(500).json({ message: 'Email could not be sent' });
  }
};

// @desc    Verify Admin OTP
// @route   POST /api/admin/verify-otp
// @access  Public
export const verifyAdminOtp = async (req, res) => {
  try {
     const { otp } = req.body;

     if (!adminOtpStore.activeOtp || adminOtpStore.expiresAt < Date.now()) {
         return res.status(401).json({ message: 'OTP is missing or has expired' });
     }

     const hashedInputOtp = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

     if (hashedInputOtp !== adminOtpStore.activeOtp) {
          return res.status(401).json({ message: 'Invalid OTP' });
     }

     // Success - clear OTP
     adminOtpStore.activeOtp = null;
     adminOtpStore.expiresAt = null;

     res.status(200).json({ success: true, message: 'Admin verified successfully' });
  } catch (error) {
      res.status(500).json({ message: error.message });
  }
};
