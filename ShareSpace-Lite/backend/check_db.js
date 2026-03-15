import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import Item from './models/Item.js';
import User from './models/User.js';

mongoose.connect(process.env.MONGO_URI, {}).then(async () => {
    let user = await User.findOne({ email: 'seller@example.com' });
    if (!user) {
        user = await User.findOne(); // just get any user
    }
    
    if (user) {
        // ensure upi is set
        user.upiId = user.upiId || 'test@ybl';
        await user.save();

        const item = new Item({
            title: 'Test Laptop Pro (Dummy)',
            description: 'This is a test item to demonstrate the payout flow.',
            price: 50000,
            category: 'Electronics',
            sellerId: user._id,
            status: 'Sold',
            sellerPaymentStatus: 'Pending',
            commission_percentage: 5,
            commission_amount: 2500,
            seller_payout_amount: 47500
        });
        await item.save();
        console.log('Dummy sold item successfully created! ID:', item._id);
    } else {
        console.log('No users found in database to assign as seller.');
    }
    process.exit(0);
}).catch(e => {
    console.error('Error connecting to DB:', e.message);
    process.exit(1);
});
