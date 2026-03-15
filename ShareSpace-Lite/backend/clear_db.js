import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Item from './models/Item.js';
import Notification from './models/Notification.js';

dotenv.config();

const clearData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('\n--- MongoDB Connected for Cleanup ---');

    const deletedItems = await Item.deleteMany({});
    console.log(`- Deleted ${deletedItems.deletedCount} items.`);

    const deletedNotifications = await Notification.deleteMany({});
    console.log(`- Deleted ${deletedNotifications.deletedCount} notifications.`);

    // Keep the admin account so you can still log in
    const deletedUsers = await User.deleteMany({ email: { $ne: 'admin@sharespace.com' } });
    console.log(`- Deleted ${deletedUsers.deletedCount} user accounts (kept Admin).`);

    await User.updateMany({ email: 'admin@sharespace.com' }, { 
        $set: { ratings: [], averageRating: 0, numRatings: 0, upiId: '' } 
    });
    console.log('- Reset custom data on Admin account.');

    console.log('--- Database formatting kept intact. Data cleared successfully. ---\n');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

clearData();
