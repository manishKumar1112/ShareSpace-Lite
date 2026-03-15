import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import Item from './models/Item.js';

mongoose.connect(process.env.MONGO_URI, {}).then(async () => {
    const items = await Item.find({ itemNumber: { $exists: false } });
    console.log(`Found ${items.length} items without an itemNumber. Generating...`);
    
    for (const item of items) {
        const dateStr = new mongoose.Types.ObjectId(item._id).getTimestamp().toISOString().slice(0, 10).replace(/-/g, '');
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        item.itemNumber = `ITM-${dateStr}-${randomNum}`;
        await item.save();
    }
    
    console.log('Finished updating items!');
    process.exit(0);
}).catch(e => {
    console.error('Error connecting to DB:', e.message);
    process.exit(1);
});
