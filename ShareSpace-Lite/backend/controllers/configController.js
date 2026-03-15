import Config from '../models/Config.js';

// @desc    Get frontend configuration setting by key
// @route   GET /api/config/:key
// @access  Public
export const getConfigByKey = async (req, res) => {
  try {
    const config = await Config.findOne({ key: req.params.key });
    if (config) {
      res.json(config);
    } else {
      res.status(404).json({ message: 'Config not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update frontend configuration setting by key
// @route   PUT /api/config/:key
// @access  Public (for demo purposes we keep it simple, normally needs Admin auth)
export const updateConfigByKey = async (req, res) => {
  try {
    const { value, adminPin } = req.body;
    
    // Simple PIN check for Lite version to prevent unauthorized changes
    if (adminPin !== '1234') {
      return res.status(401).json({ message: 'Not authorized as admin. Wrong PIN.' });
    }

    const config = await Config.findOne({ key: req.params.key });

    if (config) {
      config.value = value;
      const updatedConfig = await config.save();
      res.json(updatedConfig);
    } else { // Create it if doesn't exist
      const newConfig = new Config({
        key: req.params.key,
        value
      });
      const createdConfig = await newConfig.save();
      res.status(201).json(createdConfig);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
