import crypto from 'crypto';
import db from '../models/index.js';
import { escapeRegex } from '../utils/helpers.js';

const { user: User, order: Order } = db;

const buildAddressList = (body, existingAddresses = []) => {
  if (Array.isArray(body.addresses)) return body.addresses;
  const hasFlatAddress = ['address', 'landmark', 'city', 'state', 'postalCode', 'country'].some(
    (k) => body[k] !== undefined
  );
  if (!hasFlatAddress) return existingAddresses;

  const first = existingAddresses[0] ? { ...existingAddresses[0] } : {};
  return [
    {
      ...first,
      line1: body.address !== undefined ? body.address : first.line1 || first.street || '',
      street: body.address !== undefined ? body.address : first.street || first.line1 || '',
      landmark: body.landmark !== undefined ? body.landmark : first.landmark || '',
      city: body.city !== undefined ? body.city : first.city || '',
      state: body.state !== undefined ? body.state : first.state || '',
      postalCode: body.postalCode !== undefined ? body.postalCode : first.postalCode || '',
      country: body.country !== undefined ? body.country : first.country || 'India',
      isDefault: true,
    },
    ...existingAddresses.slice(1),
  ];
};

const formatProductsPurchased = (orders) => {
  const counts = new Map();
  orders.forEach((ord) => {
    (ord.orderItems || []).forEach((item) => {
      const label = item.name || 'Product';
      counts.set(label, (counts.get(label) || 0) + (Number(item.quantity) || 1));
    });
  });
  return Array.from(counts.entries()).map(([name, qty]) => (qty > 1 ? `${name} × ${qty}` : name));
};

const getCustomers = async (req, res) => {
  try {
    const searchRaw = String(req.query.search || '').trim();
    const userFilter = { role: 'user' };
    if (searchRaw) {
      const safe = escapeRegex(searchRaw);
      userFilter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
        { phone: { $regex: safe, $options: 'i' } },
      ];
    }

    const [users, allOrders] = await Promise.all([
      User.find(userFilter).select('-password').sort({ createdAt: -1 }).limit(250).lean(),
      Order.find({}).sort({ createdAt: -1 }).limit(1000).lean(),
    ]);

    const ordersByUserId = new Map();
    const ordersByEmail = new Map();
    allOrders.forEach((ord) => {
      if (ord.user) {
        const key = String(ord.user);
        if (!ordersByUserId.has(key)) ordersByUserId.set(key, []);
        ordersByUserId.get(key).push(ord);
      }
      const mail = String(ord.shippingAddress?.email || '').toLowerCase().trim();
      if (mail) {
        if (!ordersByEmail.has(mail)) ordersByEmail.set(mail, []);
        ordersByEmail.get(mail).push(ord);
      }
    });

    const knownEmails = new Set();
    const enrichedUsers = users.map((u) => {
      const emailLower = String(u.email || '').toLowerCase().trim();
      if (emailLower) knownEmails.add(emailLower);

      const userOrdersMap = new Map();
      (ordersByUserId.get(String(u._id)) || []).forEach((o) => userOrdersMap.set(String(o._id), o));
      (ordersByEmail.get(emailLower) || []).forEach((o) => userOrdersMap.set(String(o._id), o));
      const custOrders = Array.from(userOrdersMap.values()).sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      const latestOrder = custOrders[0];
      const latestAddr = latestOrder?.shippingAddress || {};
      const savedAddr = u.addresses?.[0] || {};
      const productsPurchased = formatProductsPurchased(custOrders);

      return {
        ...u,
        phone: u.phone || latestAddr.phone || '',
        address: savedAddr.line1 || savedAddr.street || latestAddr.address || '',
        landmark: savedAddr.landmark || latestAddr.landmark || '',
        city: savedAddr.city || latestAddr.city || '',
        state: savedAddr.state || latestAddr.state || '',
        postalCode: savedAddr.postalCode || latestAddr.postalCode || '',
        country: savedAddr.country || latestAddr.country || 'India',
        productsPurchased,
        orderCount: custOrders.length,
        lastOrderDate: latestOrder?.createdAt || null,
        lastOrderNumber: latestOrder?.orderNumber || '',
        lastOrderStatus: latestOrder?.status || '',
        isGuest: false,
      };
    });

    // Include guest checkout customers from Orders who don't have a User record
    const guestGroups = new Map();
    allOrders.forEach((ord) => {
      const addr = ord.shippingAddress || {};
      const mail = String(addr.email || '').toLowerCase().trim();
      const key = mail || String(addr.phone || ord._id);
      if (mail && knownEmails.has(mail)) return;
      if (!guestGroups.has(key)) guestGroups.set(key, []);
      guestGroups.get(key).push(ord);
    });

    const guestCustomers = [];
    for (const [key, guestOrders] of guestGroups.entries()) {
      const latestOrder = guestOrders[0];
      const addr = latestOrder?.shippingAddress || {};
      const entry = {
        _id: `guest:${latestOrder._id}`,
        name: addr.name || 'Guest Customer',
        email: addr.email || '',
        phone: addr.phone || '',
        address: addr.address || '',
        landmark: addr.landmark || '',
        city: addr.city || '',
        state: addr.state || '',
        postalCode: addr.postalCode || '',
        country: addr.country || 'India',
        productsPurchased: formatProductsPurchased(guestOrders),
        orderCount: guestOrders.length,
        lastOrderDate: latestOrder?.createdAt || null,
        lastOrderNumber: latestOrder?.orderNumber || '',
        lastOrderStatus: latestOrder?.status || '',
        updatedAt: latestOrder?.updatedAt || latestOrder?.createdAt,
        createdAt: latestOrder?.createdAt,
        isActive: true,
        isGuest: true,
      };

      if (
        !searchRaw ||
        [entry.name, entry.email, entry.phone, entry.address, entry.landmark, entry.state, entry.postalCode]
          .join(' ')
          .toLowerCase()
          .includes(searchRaw.toLowerCase())
      ) {
        guestCustomers.push(entry);
      }
      void key;
    }

    const combined = [...enrichedUsers, ...guestCustomers].sort((a, b) => {
      const da = new Date(a.lastOrderDate || a.createdAt || 0).getTime();
      const dbTime = new Date(b.lastOrderDate || b.createdAt || 0).getTime();
      return dbTime - da;
    });

    return res.json({ success: true, data: combined });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch customers.' });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'user' }).select('-password').lean();
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });
    const orders = await Order.find({
      $or: [{ user: user._id }, { 'shippingAddress.email': user.email }],
    }).sort({ createdAt: -1 });
    return res.json({ success: true, data: { ...user, orders } });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch customer.' });
  }
};

const createCustomer = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: 'Customer email already exists.' });

    const tempPassword = req.body.password || crypto.randomBytes(12).toString('hex');
    const addresses = buildAddressList(req.body, []);
    const created = await User.create({
      name: req.body.name,
      email,
      phone: req.body.phone || '',
      addresses,
      password: tempPassword,
      role: 'user',
    });

    const out = created.toObject();
    delete out.password;
    return res.status(201).json({ success: true, message: 'Customer created', data: out });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const existing = await User.findOne({ _id: req.params.id, role: 'user' }).lean();
    if (!existing) return res.status(404).json({ success: false, message: 'Customer not found.' });

    const update = {};
    for (const k of ['name', 'email', 'phone', 'isActive']) {
      if (req.body[k] !== undefined) update[k] = req.body[k];
    }
    const nextAddresses = buildAddressList(req.body, existing.addresses || []);
    if (nextAddresses !== existing.addresses) {
      update.addresses = nextAddresses;
    }

    const updated = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'user' },
      { $set: update },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updated) return res.status(404).json({ success: false, message: 'Customer not found.' });
    return res.json({ success: true, message: 'Customer updated', data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const removed = await User.findOneAndDelete({ _id: req.params.id, role: 'user' });
    if (!removed) return res.status(404).json({ success: false, message: 'Customer not found.' });
    return res.json({ success: true, message: 'Customer removed' });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete customer.' });
  }
};

export default { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer };
