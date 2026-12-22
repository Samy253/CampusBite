import dns from 'node:dns';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Public DNS servers for MongoDB SRV lookups
dns.setServers(['8.8.8.8', '1.1.1.1']);

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET =
    process.env.JWT_SECRET || 'campusbite-demo-secret-change-me';


// ============================================
// USER SCHEMA
// ============================================

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['student', 'owner', 'delivery', 'admin'],
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});


// ============================================
// RESTAURANT SCHEMA
// ============================================

const restaurantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    cuisine: {
        type: String,
        default: ''
    },

    area: {
        type: String,
        default: ''
    },

    phone: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: ['pending', 'approved', 'declined'],
        default: 'pending'
    },

    items: [
        {
            name: String,
            description: String,
            price: Number,
            emoji: String
        }
    ],

    createdAt: {
        type: Date,
        default: Date.now
    }
});


// ============================================
// ORDER SCHEMA
// ============================================

const orderSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true
    },

    meal: {
        type: String,
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    total: {
        type: Number,
        required: true,
        min: 0
    },

    hostel: {
        type: String,
        required: true
    },

    pickupPoint: {
        type: String,
        required: true
    },

    kind: {
        type: String,
        default: 'regular'
    },

    status: {
        type: String,
        enum: [
            'pending',
            'accepted',
            'declined',
            'preparing',
            'ready',
            'out',
            'delivered'
        ],
        default: 'pending'
    },

    refundStatus: {
        type: String,
        enum: ['none', 'initiated', 'completed'],
        default: 'none'
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});


// ============================================
// DATABASE MODELS
// ============================================

const User = mongoose.model('User', userSchema);
const Restaurant = mongoose.model('Restaurant', restaurantSchema);
const Order = mongoose.model('Order', orderSchema);


// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

const auth = (req, res, next) => {
    try {
        const authorization = req.headers.authorization || '';

        if (!authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }

        const token = authorization.substring(7);

        req.user = jwt.verify(token, JWT_SECRET);

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired authentication token'
        });
    }
};


// ============================================
// ROLE AUTHORIZATION MIDDLEWARE
// ============================================

const allow = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({
            message: 'Not allowed for this role'
        });
    }

    next();
};


// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
    res.json({
        ok: true,
        service: 'CampusBite API'
    });
});


// ============================================
// USER REGISTRATION
// ============================================

app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: 'Name, email, password and role are required'
            });
        }

        // Admin registration is intentionally not public
        if (!['student', 'owner', 'delivery'].includes(role)) {
            return res.status(400).json({
                message: 'Invalid registration role'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role
        });

        res.status(201).json({
            id: user.id,
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        });

    } catch (error) {
        console.error('Registration error:', error);

        res.status(500).json({
            message: 'Registration failed'
        });
    }
});


// ============================================
// USER LOGIN
// ============================================

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (
            !user ||
            !await bcrypt.compare(password, user.password)
        ) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role,
                name: user.name
            },
            JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );

        res.json({
            token,

            user: {
                id: user.id,
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Login failed'
        });
    }
});


// ============================================
// RESTAURANT ROUTES
// ============================================


// Register a new restaurant
// Only restaurant owners can register.
// Every new restaurant starts as pending.

app.post(
    '/api/restaurants',
    auth,
    allow('owner'),
    async (req, res) => {
        try {
            const {
                name,
                cuisine,
                area,
                phone,
                items
            } = req.body;

            if (!name || !name.trim()) {
                return res.status(400).json({
                    message: 'Restaurant name is required'
                });
            }

            const restaurant = await Restaurant.create({
                name: name.trim(),

                cuisine: cuisine || '',
                area: area || '',
                phone: phone || '',

                // Owner is always taken from the logged-in account
                owner: req.user.id,

                // Never allow the frontend to self-approve
                status: 'pending',

                items: Array.isArray(items) ? items : []
            });

            res.status(201).json({
                message: 'Restaurant registered successfully. Waiting for admin approval.',
                restaurant
            });

        } catch (error) {
            console.error('Restaurant registration error:', error);

            res.status(500).json({
                message: 'Could not register restaurant'
            });
        }
    }
);


// Get restaurants according to user role

app.get(
    '/api/restaurants',
    auth,
    async (req, res) => {
        try {
            let restaurants;

            if (req.user.role === 'student') {

                // Students see ONLY approved restaurants
                restaurants = await Restaurant.find({
                    status: 'approved'
                }).populate('owner', 'name email');

            } else if (req.user.role === 'owner') {

                // Owners see ONLY restaurants registered by them
                restaurants = await Restaurant.find({
                    owner: req.user.id
                }).populate('owner', 'name email');

            } else if (
                req.user.role === 'admin' ||
                req.user.role === 'delivery'
            ) {

                // Admin and delivery partners can see all restaurants
                restaurants = await Restaurant.find()
                    .populate('owner', 'name email');

            } else {
                return res.status(403).json({
                    message: 'Access denied'
                });
            }

            res.json(restaurants);

        } catch (error) {
            console.error('Get restaurants error:', error);

            res.status(500).json({
                message: 'Could not fetch restaurants'
            });
        }
    }
);


// Admin approves or declines a restaurant

app.patch(
    '/api/restaurants/:id/approval',
    auth,
    allow('admin'),
    async (req, res) => {
        try {
            const { status } = req.body;

            if (!['approved', 'declined'].includes(status)) {
                return res.status(400).json({
                    message: 'Status must be approved or declined'
                });
            }

            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: 'Invalid restaurant ID'
                });
            }

            const restaurant = await Restaurant.findByIdAndUpdate(
                req.params.id,
                {
                    status
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!restaurant) {
                return res.status(404).json({
                    message: 'Restaurant not found'
                });
            }

            res.json({
                message: `Restaurant ${status} successfully`,
                restaurant
            });

        } catch (error) {
            console.error('Restaurant approval error:', error);

            res.status(500).json({
                message: 'Could not update restaurant approval'
            });
        }
    }
);


// ============================================
// ORDER ROUTES
// ============================================


// Student creates an order

app.post(
    '/api/orders',
    auth,
    allow('student'),
    async (req, res) => {
        try {
            const {
                restaurant,
                meal,
                quantity,
                total,
                hostel,
                pickupPoint,
                kind
            } = req.body;

            if (
                !restaurant ||
                !meal ||
                !quantity ||
                !hostel ||
                !pickupPoint
            ) {
                return res.status(400).json({
                    message: 'Missing required order information'
                });
            }

            if (
                !mongoose.Types.ObjectId.isValid(restaurant) ||
                !Number.isInteger(Number(quantity)) ||
                Number(quantity) < 1 ||
                !Number.isFinite(Number(total)) ||
                Number(total) < 0
            ) {
                return res.status(400).json({
                    message: 'Invalid restaurant, quantity or total'
                });
            }

            // Only approved restaurants can receive orders
            const restaurantExists = await Restaurant.findOne({
                _id: restaurant,
                status: 'approved'
            });

            if (!restaurantExists) {
                return res.status(400).json({
                    message: 'Restaurant is not approved or does not exist'
                });
            }

            const order = await Order.create({
                student: req.user.id,
                restaurant: restaurantExists.id,

                meal,
                quantity: Number(quantity),
                total: Number(total),

                hostel,
                pickupPoint,
                kind: kind || 'regular',

                status: 'pending',
                refundStatus: 'none'
            });

            res.status(201).json({
                message: 'Order placed successfully',
                order
            });

        } catch (error) {
            console.error('Create order error:', error);

            res.status(500).json({
                message: 'Could not place order'
            });
        }
    }
);


// Get orders according to user role

app.get(
    '/api/orders',
    auth,
    async (req, res) => {
        try {
            let query = {};

            if (req.user.role === 'student') {

                // Students see only their own orders
                query.student = req.user.id;

            } else if (req.user.role === 'owner') {

                // Owners see orders for their own restaurants
                const restaurants = await Restaurant.find({
                    owner: req.user.id
                }).select('_id');

                const restaurantIds = restaurants.map(r => r._id);

                query.restaurant = {
                    $in: restaurantIds
                };

            } else if (
                req.user.role === 'admin' ||
                req.user.role === 'delivery'
            ) {

                // Admin and delivery partners can see all orders
                query = {};

            } else {
                return res.status(403).json({
                    message: 'Access denied'
                });
            }

            const orders = await Order.find(query)
                .populate('student', 'name')
                .populate('restaurant', 'name')
                .sort({
                    createdAt: -1
                });

            res.json(orders);

        } catch (error) {
            console.error('Get orders error:', error);

            res.status(500).json({
                message: 'Could not fetch orders'
            });
        }
    }
);


// Update order status

app.patch(
    '/api/orders/:id/status',
    auth,
    async (req, res) => {
        try {
            const allowedStatuses = {
                owner: [
                    'accepted',
                    'declined',
                    'preparing',
                    'ready'
                ],

                delivery: [
                    'out',
                    'delivered'
                ],

                admin: [
                    'accepted',
                    'declined',
                    'preparing',
                    'ready',
                    'out',
                    'delivered'
                ]
            };

            const newStatus = req.body.status;

            if (!allowedStatuses[req.user.role]?.includes(newStatus)) {
                return res.status(403).json({
                    message: 'Role cannot perform this action'
                });
            }

            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: 'Invalid order ID'
                });
            }

            const order = await Order.findById(req.params.id);

            if (!order) {
                return res.status(404).json({
                    message: 'Order not found'
                });
            }

            // Owners can update only their restaurant's orders
            if (req.user.role === 'owner') {
                const restaurant = await Restaurant.findOne({
                    _id: order.restaurant,
                    owner: req.user.id
                });

                if (!restaurant) {
                    return res.status(403).json({
                        message: 'This order does not belong to your restaurant'
                    });
                }
            }

            // Prevent invalid status transitions
            const validTransitions = {
                pending: ['accepted', 'declined'],
                accepted: ['preparing', 'ready'],
                preparing: ['ready'],
                ready: ['out', 'delivered'],
                out: ['delivered'],
                declined: [],
                delivered: []
            };

            // Admin can override the normal transition sequence
            if (
                req.user.role !== 'admin' &&
                !validTransitions[order.status]?.includes(newStatus)
            ) {
                return res.status(400).json({
                    message: `Cannot change order from ${order.status} to ${newStatus}`
                });
            }

            order.status = newStatus;

            // Simulated refund initiation when an order is declined
            if (newStatus === 'declined') {
                order.refundStatus = 'initiated';
            }

            await order.save();

            res.json({
                message: 'Order status updated successfully',
                order
            });

        } catch (error) {
            console.error('Update order error:', error);

            res.status(500).json({
                message: 'Could not update order'
            });
        }
    }
);


// ============================================
// GROUP DELIVERY / BATCH ROUTES
// ============================================

app.get(
    '/api/batches',
    auth,
    allow('owner', 'delivery', 'admin'),
    async (req, res) => {
        try {
            const query = {
                status: {
                    $in: [
                        'accepted',
                        'preparing',
                        'ready',
                        'out'
                    ]
                }
            };

            if (req.query.hostel) {
                query.hostel = req.query.hostel;
            }

            const rows = await Order.find(query)
                .populate('restaurant', 'name')
                .populate('student', 'name')
                .sort({
                    createdAt: 1
                });

            const groups = {};

            // Group orders by hostel and pickup point
            for (const order of rows) {
                const key = `${order.hostel}::${order.pickupPoint}`;

                if (!groups[key]) {
                    groups[key] = [];
                }

                groups[key].push(order);
            }

            const batches = Object.entries(groups).map(
                ([key, orders]) => ({
                    key,

                    hostel: orders[0].hostel,

                    pickupPoint: orders[0].pickupPoint,

                    count: orders.length,

                    orders
                })
            );

            res.json(batches);

        } catch (error) {
            console.error('Get batches error:', error);

            res.status(500).json({
                message: 'Could not fetch delivery batches'
            });
        }
    }
);


// ============================================
// SERVER START
// ============================================

const start = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing from the .env file');
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connected');

        const port = process.env.PORT || 5000;

        app.listen(port, '0.0.0.0', () => {
            console.log(`CampusBite API listening on ${port}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

start();