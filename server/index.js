import dns from 'node:dns';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

//public DNS servers for MongoDB SRV lookups
dns.setServers(['8.8.8.8', '1.1.1.1']);

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET =
    process.env.JWT_SECRET || 'campusbite-demo-secret-change-me';



// USER SCHEMA


const userSchema = new mongoose.Schema({
    name: String,

    email: {
        type: String,
        unique: true
    },

    password: String,

    role: {
        type: String,
        enum: ['student', 'owner', 'delivery', 'admin']
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});



// RESTAURANT SCHEMA


const restaurantSchema = new mongoose.Schema({
    name: String,

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    cuisine: String,
    area: String,
    phone: String,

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



// ORDER SCHEMA


const orderSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant'
    },

    meal: String,
    quantity: Number,
    total: Number,
    hostel: String,
    pickupPoint: String,
    kind: String,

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



// DATABASE MODELS


const User = mongoose.model('User', userSchema);

const Restaurant = mongoose.model(
    'Restaurant',
    restaurantSchema
);

const Order = mongoose.model('Order', orderSchema);



// AUTHENTICATION MIDDLEWARE


const auth = (req, res, next) => {
    try {
        const token = (req.headers.authorization || '')
            .replace('Bearer ', '');

        req.user = jwt.verify(token, JWT_SECRET);

        next();

    } catch {
        return res.status(401).json({
            message: 'Authentication required'
        });
    }
};



// ROLE AUTHORIZATION MIDDLEWARE


const allow = (...roles) => (req, res, next) =>
    roles.includes(req.user.role)
        ? next()
        : res.status(403).json({
            message: 'Not allowed for this role'
        });



// HEALTH CHECK ROUTE


app.get('/api/health', (req, res) => res.json({
    ok: true,
    service: 'CampusBite API'
}));



// USER REGISTRATION


app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (
            !name ||
            !email ||
            !password ||
            !['student', 'owner', 'delivery'].includes(role)
        ) {
            return res.status(400).json({
                message: 'Valid name, email, password and role are required'
            });
        }

        if (await User.findOne({ email })) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const user = await User.create({
            name,
            email,
            password: await bcrypt.hash(password, 10),
            role
        });

        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        });

    } catch (e) {
        res.status(500).json({
            message: e.message
        });
    }
});



// USER LOGIN


app.post('/api/auth/login', async (req, res) => {
    const user = await User.findOne({
        email: req.body.email
    });

    if (
        !user ||
        !await bcrypt.compare(req.body.password || '', user.password)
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
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});



// RESTAURANT ROUTES


// Register restaurant

app.post(
    '/api/restaurants',
    auth,
    allow('owner'),
    async (req, res) => {
        const r = await Restaurant.create({
            ...req.body,
            owner: req.user.id,
            status: 'pending'
        });

        res.status(201).json(r);
    }
);


// Get restaurants

app.get('/api/restaurants', auth, async (req, res) => {
    const q =
        req.user.role === 'student'
            ? { status: 'approved' }
            : req.user.role === 'owner'
                ? { owner: req.user.id }
                : {};

    res.json(
        await Restaurant.find(q).populate('owner', 'name email')
    );
});


// Approve or decline restaurant

app.patch(
    '/api/restaurants/:id/approval',
    auth,
    allow('admin'),
    async (req, res) => {
        if (!['approved', 'declined'].includes(req.body.status)) {
            return res.status(400).json({
                message: 'Invalid status'
            });
        }

        res.json(
            await Restaurant.findByIdAndUpdate(
                req.params.id,
                {
                    status: req.body.status
                },
                {
                    new: true
                }
            )
        );
    }
);



// ORDER ROUTES


// Create order

app.post(
    '/api/orders',
    auth,
    allow('student'),
    async (req, res) => {
        const r = await Restaurant.findOne({
            _id: req.body.restaurant,
            status: 'approved'
        });

        if (!r) {
            return res.status(400).json({
                message: 'Restaurant is not approved'
            });
        }

        const order = await Order.create({
            ...req.body,
            student: req.user.id,
            restaurant: r.id,
            status: 'pending'
        });

        res.status(201).json(order);
    }
);


// Get orders

app.get('/api/orders', auth, async (req, res) => {
    let q = {};

    if (req.user.role === 'student') {
        q.student = req.user.id;
    }

    if (req.user.role === 'owner') {
        const ids = (
            await Restaurant.find({
                owner: req.user.id
            }).select('_id')
        ).map(x => x.id);

        q.restaurant = {
            $in: ids
        };
    }

    res.json(
        await Order.find(q)
            .populate('student', 'name')
            .populate('restaurant', 'name')
            .sort({
                createdAt: -1
            })
    );
});


// Update order status

app.patch(
    '/api/orders/:id/status',
    auth,
    async (req, res) => {
        const allowed = {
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

        if (!allowed[req.user.role]?.includes(req.body.status)) {
            return res.status(403).json({
                message: 'Role cannot perform this action'
            });
        }

        const update = {
            status: req.body.status
        };

        if (req.body.status === 'declined') {
            update.refundStatus = 'initiated';
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            update,
            {
                new: true
            }
        );

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.json(order);
    }
);



// GROUP DELIVERY / BATCH ROUTES


app.get(
    '/api/batches',
    auth,
    allow('owner', 'delivery', 'admin'),
    async (req, res) => {
        let q = {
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
            q.hostel = req.query.hostel;
        }

        const rows = await Order.find(q)
            .populate('restaurant', 'name')
            .populate('student', 'name');

        const groups = {};

        for (const o of rows) {
            const k = `${o.hostel}::${o.pickupPoint}`;

            (groups[k] ??= []).push(o);
        }

        res.json(
            Object.entries(groups).map(([key, orders]) => ({
                key,
                hostel: orders[0].hostel,
                pickupPoint: orders[0].pickupPoint,
                count: orders.length,
                orders
            }))
        );
    }
);



// START SERVER AND CONNECT TO MONGODB


const start = async () => {
    try {
        if (process.env.MONGO_URI) {
            await mongoose.connect(process.env.MONGO_URI);

            console.log('MongoDB connected');

        } else {
            console.log(
                'MONGO_URI not set; API will start but database routes need MongoDB.'
            );
        }

        const port = process.env.PORT || 5000;

        app.listen(port, () => {
            console.log(`CampusBite API listening on ${port}`);
        });

    } catch (e) {
        console.error('Database connection failed:', e.message);
        process.exit(1);
    }
};

start();