import mongoose from 'mongoose';
mongoose.Promise = global.Promise;

import User from './user.model.js';
import Category from './category.model.js';
import Collection from './collection.model.js';
import Product from './product.model.js';
import Order from './order.model.js';
import InventoryMovement from './inventoryMovement.model.js';
import HomepageSection from './homepageSection.model.js';
import BrandNote from './brandNote.model.js';
import Policy from './policy.model.js';
import Review from './review.model.js';
import Video from './video.model.js';
import Banner from './banner.model.js';
import Newsletter from './newsletter.model.js';
import NotificationLog from './notificationLog.model.js';
import Shipping from './shipping.model.js';
import Setting from './setting.model.js';

const db = {
  mongoose,
  user: User,
  category: Category,
  collection: Collection,
  product: Product,
  order: Order,
  inventoryMovement: InventoryMovement,
  homepageSection: HomepageSection,
  brandNote: BrandNote,
  policy: Policy,
  review: Review,
  video: Video,
  banner: Banner,
  newsletter: Newsletter,
  notificationLog: NotificationLog,
  shipping: Shipping,
  setting: Setting,
};

export default db;
