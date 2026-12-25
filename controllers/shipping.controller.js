import db from '../models/index.js';

const Shipping = db.shipping;

const getShippingConfig = async (_req, res) => {
  try {
    let config = await Shipping.findOne({});
    if (!config) config = await Shipping.create({});
    return res.json({ success: true, data: config });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to load shipping config.' });
  }
};

const updateShippingConfig = async (req, res) => {
  try {
    let config = await Shipping.findOne({});
    if (!config) {
      config = await Shipping.create(req.body);
    } else {
      Object.assign(config, req.body);
      await config.save();
    }
    return res.json({ success: true, message: 'Shipping configuration updated', data: config });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export default { getShippingConfig, updateShippingConfig };
