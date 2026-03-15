import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const updateUPIs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for update...');

    const users = await User.find({ email: { $ne: 'admin@sharespace.com' } });
    
    let count = 0;
    for (const user of users) {
      if (!user.upiId) {
        user.upiId = `${user.name.split(' ')[0].toLowerCase()}@oksbi`;
        await user.save();
        count++;
        console.log(`Assigned dummy UPI ${user.upiId} to user ${user.email}`);
      }
    }

    console.log(`Updated ${count} users with dummy UPI IDs.`);
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

updateUPIs();
