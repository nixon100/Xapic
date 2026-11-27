import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { connectMongo, getMongoStatus } from './server/db';
import { ProductModel, OrderModel, ReviewModel, SubscriberModel, UserModel } from './server/models';
import { products as initialProducts } from './src/data/products';
import { checkDeliveryPincode } from './src/data/productEnricher';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Seeded Default User Credentials (Username & Password)
export const DEFAULT_USERS = [
  {
    username: 'admin',
    password: 'xapic@2025',
    name: 'Tiruppur Mill Administrator',
    role: 'admin',
    email: 'admin@xapic.in',
    phoneNumber: '9842188200'
  },
  {
    username: 'customer',
    password: 'xapic123',
    name: 'Arun Kumar',
    role: 'user',
    email: 'arun@xapic.in',
    phoneNumber: '9876543210'
  },
  {
    username: 'priya',
    password: 'xapic123',
    name: 'Priya Sundaram',
    role: 'user',
    email: 'priya@xapic.in',
    phoneNumber: '9840123456'
  }
];

// In-memory fallback stores when MongoDB is not connected
let inMemoryUsers: any[] = [...DEFAULT_USERS];
let inMemoryOrders: any[] = [];
let inMemoryReviews: any[] = [];
let inMemorySubscribers: any[] = [];

app.use(cors());
app.use(express.json());
app.use(express.static(path.resolve(__dirname, 'public')));

// Initialize MongoDB & Seed Initial Tiruppur Catalog and Default Users if needed
async function initializeDatabase() {
  const isConnected = await connectMongo();
  if (isConnected) {
    try {
      // 1. Seed or sync products
      const count = await ProductModel.countDocuments();
      if (count === 0) {
        console.log(`📦 [MongoDB] Seeding ${initialProducts.length} Tiruppur kids products into MongoDB Atlas...`);
        await ProductModel.insertMany(initialProducts);
        console.log('✅ [MongoDB] Initial product catalog seeded successfully.');
      } else {
        console.log(`ℹ️ [MongoDB] Database has ${count} products. Syncing any missing products from initialProducts (${initialProducts.length} total)...`);
        const ops = initialProducts.map((p) => ({
          updateOne: {
            filter: { id: p.id },
            update: { $set: p },
            upsert: true
          }
        }));
        await ProductModel.bulkWrite(ops);
        const finalCount = await ProductModel.countDocuments();
        console.log(`✅ [MongoDB] Product sync complete. Total products in database: ${finalCount}`);
      }

      // 2. Seed default users (admin & customer)
      const userCount = await UserModel.countDocuments();
      if (userCount === 0) {
        console.log('👤 [MongoDB] Seeding default admin & user credentials...');
        await UserModel.insertMany(DEFAULT_USERS);
        console.log('✅ [MongoDB] Default user credentials seeded.');
      }
    } catch (seedErr: any) {
      console.error('⚠️ [MongoDB] Error checking/seeding database:', seedErr?.message);
    }
  }
}

initializeDatabase();

/* ==========================================================================
   REST API ROUTES (/api/*)
   ========================================================================== */

// 1. Health & MongoDB Connection Status
app.get('/api/health', (req, res) => {
  const mongo = getMongoStatus();
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mongo,
    counts: {
      inMemoryOrders: inMemoryOrders.length,
      inMemoryReviews: inMemoryReviews.length,
    }
  });
});

// 2. Products Catalog
app.get('/api/products', async (req, res) => {
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const dbProducts = await ProductModel.find().lean();
      if (dbProducts.length > 0) {
        return res.json({ success: true, source: 'mongodb', data: dbProducts });
      }
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB] Could not fetch products from DB, falling back to static dataset:', err);
  }
  return res.json({ success: true, source: 'static', data: initialProducts });
});

app.get('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const dbProduct = await ProductModel.findOne({ id }).lean();
      if (dbProduct) {
        return res.json({ success: true, source: 'mongodb', data: dbProduct });
      }
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB] Error finding product by id:', err);
  }
  const found = initialProducts.find((p) => p.id === id);
  if (found) {
    return res.json({ success: true, source: 'static', data: found });
  }
  return res.status(404).json({ success: false, message: 'Product not found' });
});

// Upsert product (Vendor / Admin Portal)
app.post('/api/products', async (req, res) => {
  const productData = req.body;
  if (!productData || !productData.id || !productData.title) {
    return res.status(400).json({ success: false, message: 'Product id and title are required' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const updated = await ProductModel.findOneAndUpdate(
        { id: productData.id },
        { $set: productData },
        { upsert: true, new: true }
      );
      return res.json({ success: true, source: 'mongodb', data: updated });
    }
  } catch (err: any) {
    console.error('❌ [MongoDB] Error saving product:', err?.message);
  }

  // Fallback update in initialProducts
  const existingIndex = initialProducts.findIndex((p) => p.id === productData.id);
  if (existingIndex >= 0) {
    initialProducts[existingIndex] = { ...initialProducts[existingIndex], ...productData };
  } else {
    initialProducts.push(productData);
  }
  return res.json({ success: true, source: 'memory', data: productData });
});

// Bulk upsert products (e.g. from Excel / CSV import)
app.post('/api/products/bulk', async (req, res) => {
  const { products: newProducts } = req.body;
  if (!Array.isArray(newProducts) || newProducts.length === 0) {
    return res.status(400).json({ success: false, message: 'Non-empty array of products is required' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const ops = newProducts.map((p: any) => ({
        updateOne: {
          filter: { id: p.id },
          update: { $set: p },
          upsert: true
        }
      }));
      await ProductModel.bulkWrite(ops);
      console.log(`✅ [MongoDB] Bulk imported ${newProducts.length} products to database`);
      return res.json({ success: true, source: 'mongodb', count: newProducts.length });
    }
  } catch (err: any) {
    console.error('❌ [MongoDB] Bulk save error:', err?.message);
  }

  // Memory fallback
  newProducts.forEach((np: any) => {
    const idx = initialProducts.findIndex((p) => p.id === np.id);
    if (idx >= 0) {
      initialProducts[idx] = { ...initialProducts[idx], ...np };
    } else {
      initialProducts.push(np);
    }
  });

  return res.json({ success: true, source: 'memory', count: newProducts.length });
});


// 3. Orders Management
app.get('/api/orders', async (req, res) => {
  const { phone } = req.query;
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const query = phone ? { 'shippingAddress.phone': phone } : {};
      const orders = await OrderModel.find(query).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, source: 'mongodb', data: orders });
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB] Error fetching orders:', err);
  }
  let filtered = inMemoryOrders;
  if (phone) {
    filtered = inMemoryOrders.filter((o) => o.shippingAddress?.phone === phone);
  }
  return res.json({ success: true, source: 'memory', data: filtered });
});

app.post('/api/orders', async (req, res) => {
  const orderData = req.body;
  if (!orderData || !orderData.orderId || !orderData.items) {
    return res.status(400).json({ success: false, message: 'Valid order data required' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const created = await OrderModel.create(orderData);
      console.log(`✅ [MongoDB] Order created: ${orderData.orderId}`);
      return res.status(201).json({ success: true, source: 'mongodb', data: created });
    }
  } catch (err: any) {
    console.error('❌ [MongoDB] Error creating order:', err?.message);
  }

  inMemoryOrders.unshift(orderData);
  return res.status(201).json({ success: true, source: 'memory', data: orderData });
});

// Update order status (Vendor fulfillment)
app.patch('/api/orders/:orderId/status', async (req, res) => {
  const { orderId } = req.params;
  const { status, trackingNumber } = req.body;

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const updated = await OrderModel.findOneAndUpdate(
        { orderId },
        { $set: { status, trackingNumber } },
        { new: true }
      );
      if (updated) {
        return res.json({ success: true, source: 'mongodb', data: updated });
      }
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB] Error updating order status:', err);
  }

  const order = inMemoryOrders.find((o) => o.orderId === orderId);
  if (order) {
    if (status) order.status = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    return res.json({ success: true, source: 'memory', data: order });
  }
  return res.status(404).json({ success: false, message: 'Order not found' });
});

// 4. Product Reviews
app.get('/api/reviews/:productId', async (req, res) => {
  const { productId } = req.params;
  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const reviews = await ReviewModel.find({ productId }).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, source: 'mongodb', data: reviews });
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB] Error fetching reviews:', err);
  }
  const filtered = inMemoryReviews.filter((r) => r.productId === productId);
  return res.json({ success: true, source: 'memory', data: filtered });
});

app.post('/api/reviews', async (req, res) => {
  const reviewData = req.body;
  if (!reviewData || !reviewData.productId || !reviewData.author || !reviewData.rating) {
    return res.status(400).json({ success: false, message: 'Incomplete review data' });
  }

  const newReview = {
    ...reviewData,
    id: reviewData.id || `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    date: reviewData.date || new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
    helpfulCount: reviewData.helpfulCount || 0,
    unhelpfulCount: reviewData.unhelpfulCount || 0
  };

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const created = await ReviewModel.create(newReview);
      
      // Update reviewsCount on product
      await ProductModel.updateOne(
        { id: newReview.productId },
        { $inc: { reviewsCount: 1 } }
      );

      return res.status(201).json({ success: true, source: 'mongodb', data: created });
    }
  } catch (err: any) {
    console.error('❌ [MongoDB] Error adding review:', err?.message);
  }

  inMemoryReviews.unshift(newReview);
  return res.status(201).json({ success: true, source: 'memory', data: newReview });
});

// Vote helpfulness
app.post('/api/reviews/:id/vote', async (req, res) => {
  const { id } = req.params;
  const { direction } = req.body; // 'up' | 'down'

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const inc = direction === 'up' ? { helpfulCount: 1 } : { unhelpfulCount: 1 };
      const updated = await ReviewModel.findOneAndUpdate(
        { id },
        { $inc: inc },
        { new: true }
      );
      if (updated) {
        return res.json({ success: true, source: 'mongodb', data: updated });
      }
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB] Error voting on review:', err);
  }

  const review = inMemoryReviews.find((r) => r.id === id);
  if (review) {
    if (direction === 'up') review.helpfulCount = (review.helpfulCount || 0) + 1;
    else review.unhelpfulCount = (review.unhelpfulCount || 0) + 1;
    return res.json({ success: true, source: 'memory', data: review });
  }
  return res.status(404).json({ success: false, message: 'Review not found' });
});

// 5. XAPIC Club & Phone Subscriptions
app.post('/api/club/join', async (req, res) => {
  const { phoneNumber, name } = req.body;
  if (!phoneNumber) {
    return res.status(400).json({ success: false, message: 'Phone number is required' });
  }

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const subscriber = await SubscriberModel.findOneAndUpdate(
        { phoneNumber },
        { $set: { phoneNumber, name, isClubMember: true, couponGranted: 'DWL40' } },
        { upsert: true, new: true }
      );
      return res.json({ success: true, source: 'mongodb', data: subscriber });
    }
  } catch (err: any) {
    console.error('❌ [MongoDB] Error joining club:', err?.message);
  }

  const existing = inMemorySubscribers.find((s) => s.phoneNumber === phoneNumber);
  if (!existing) {
    inMemorySubscribers.push({ phoneNumber, name, isClubMember: true, joinedAt: new Date() });
  }
  return res.json({ success: true, source: 'memory', data: { phoneNumber, isClubMember: true } });
});

// 6. Pincode Delivery validation
app.get('/api/pincode/:pincode', (req, res) => {
  const result = checkDeliveryPincode(req.params.pincode);
  res.json({ success: true, data: result });
});

// 7. Authentication Endpoints (Username & Password)

// Get Demo Accounts for quick testing
app.get('/api/auth/demo-accounts', (req, res) => {
  res.json({
    success: true,
    accounts: [
      {
        role: 'admin',
        username: 'admin',
        password: 'xapic@2025',
        label: 'Admin Portal (நிர்வாகி)',
        desc: 'Access to Tiruppur Mill Hub, inventory, orders & settlements'
      },
      {
        role: 'user',
        username: 'customer',
        password: 'xapic123',
        label: 'Customer Shopper (வாடிக்கையாளர்)',
        desc: 'Shopping bag, express checkout & orders'
      }
    ]
  });
});

// Login with Username & Password
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  const cleanUsername = String(username).trim().toLowerCase();

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const user = await UserModel.findOne({ username: cleanUsername });
      if (user && user.password === password) {
        return res.json({
          success: true,
          source: 'mongodb',
          user: {
            username: user.username,
            name: user.name || user.username,
            role: user.role,
            email: user.email,
            phoneNumber: user.phoneNumber,
            isLoggedIn: true,
            loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          }
        });
      }
    }
  } catch (err: any) {
    console.warn('⚠️ [MongoDB] Error during user login:', err?.message);
  }

  // Fallback in-memory check
  const memUser = inMemoryUsers.find(
    (u) => u.username.toLowerCase() === cleanUsername && u.password === password
  );

  if (memUser) {
    return res.json({
      success: true,
      source: 'memory',
      user: {
        username: memUser.username,
        name: memUser.name || memUser.username,
        role: memUser.role,
        email: memUser.email,
        phoneNumber: memUser.phoneNumber,
        isLoggedIn: true,
        loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      }
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid username or password. Check credentials or click demo account.'
  });
});

// Register with Username & Password
app.post('/api/auth/register', async (req, res) => {
  const { username, password, name, email } = req.body;

  if (!username || String(username).trim().length < 3) {
    return res.status(400).json({ success: false, message: 'Username must be at least 3 characters' });
  }
  if (!password || String(password).length < 4) {
    return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
  }

  const cleanUsername = String(username).trim().toLowerCase();
  const displayName = name ? String(name).trim() : cleanUsername;
  const userRole = cleanUsername === 'admin' ? 'admin' : 'user';

  const newUserRecord = {
    username: cleanUsername,
    password: String(password),
    name: displayName,
    role: userRole,
    email: email ? String(email).trim().toLowerCase() : `${cleanUsername}@xapic.in`,
    phoneNumber: ''
  };

  try {
    const mongo = getMongoStatus();
    if (mongo.connected) {
      const existing = await UserModel.findOne({ username: cleanUsername });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Username already taken. Please choose another.' });
      }

      const created = await UserModel.create(newUserRecord);
      return res.status(201).json({
        success: true,
        source: 'mongodb',
        user: {
          username: created.username,
          name: created.name,
          role: created.role,
          email: created.email,
          isLoggedIn: true,
          loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        }
      });
    }
  } catch (err: any) {
    console.error('❌ [MongoDB] Error during user registration:', err?.message);
  }

  // Check in-memory store
  const existingMem = inMemoryUsers.find((u) => u.username.toLowerCase() === cleanUsername);
  if (existingMem) {
    return res.status(409).json({ success: false, message: 'Username already taken. Please choose another.' });
  }

  inMemoryUsers.push(newUserRecord);
  return res.status(201).json({
    success: true,
    source: 'memory',
    user: {
      username: newUserRecord.username,
      name: newUserRecord.name,
      role: newUserRecord.role,
      email: newUserRecord.email,
      isLoggedIn: true,
      loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    }
  });
});

/* ==========================================================================
   Vite Middleware (Development) or Static File Serving (Production)
   ========================================================================== */
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 XAPIC Full-Stack Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
