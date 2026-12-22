import React, { useEffect, useState } from 'react';

import {
    loginUser,
    registerUser,
    getRestaurants,
    getOrders,
    createRestaurant,
    approveRestaurant,
    createOrder,
    updateOrder
} from './api';

import {
    Utensils,
    MapPin,
    ChevronRight,
    Clock,
    CheckCircle2,
    Package,
    Truck,
    ShieldCheck,
    Store,
    CalendarDays,
    PauseCircle,
    PlayCircle,
    XCircle,
    Plus,
    Minus,
    ArrowRight,
    LogOut,
    Menu,
    Home,
    ClipboardList,
    Layers,
    Moon,
    Zap,
    X
} from 'lucide-react';

/* --------------------------------------------------
   CAMPUS CONFIGURATION
-------------------------------------------------- */

const hostels = [
    'Boys Hostel 1',
    'Boys Hostel 2',
    'Boys Hostel 3',
    'Girls Hostel 1',
    'Girls Hostel 2',
    'Faculty & Staff Quarters'
];

const points = [
    'Main entrance',
    'Hostel gate',
    'Common room',
    'Mess entrance',
    'Academic block'
];

const money = n =>
    '₹' + Number(n || 0).toLocaleString('en-IN');

const statusStyle = s => ({
    pending: 'bg-amber-100 text-amber-800',
    accepted: 'bg-blue-100 text-blue-800',
    preparing: 'bg-orange-100 text-orange-800',
    ready: 'bg-violet-100 text-violet-800',
    out: 'bg-sky-100 text-sky-800',
    delivered: 'bg-emerald-100 text-emerald-800',
    declined: 'bg-rose-100 text-rose-800',
    refunded: 'bg-slate-100 text-slate-700',
    approved: 'bg-emerald-100 text-emerald-800'
}[s] || 'bg-stone-100 text-stone-700');


/* --------------------------------------------------
   DATABASE DATA NORMALISATION

   MongoDB documents use _id.
   These helpers preserve _id and also provide
   consistent fields for the frontend.
-------------------------------------------------- */

const normalizeRestaurant = restaurant => ({
    ...restaurant,

    ownerId:
        restaurant.owner?._id ||
        restaurant.owner ||
        null,

    ownerName:
        restaurant.owner?.name ||
        restaurant.ownerName ||
        'Restaurant owner',

    items: (restaurant.items || []).map(item => ({
        ...item,
        desc: item.description || item.desc || '',
        emoji: item.emoji || '🍽️'
    }))
});

const normalizeOrder = order => ({
    ...order,

    studentId:
        order.student?._id ||
        order.student ||
        null,

    restaurantId:
        order.restaurant?._id ||
        order.restaurant ||
        null,

    studentName:
        order.student?.name ||
        order.studentName ||
        'Student',

    restaurantName:
        order.restaurant?.name ||
        order.restaurantName ||
        'Restaurant',

    point:
        order.pickupPoint ||
        order.point ||
        '',

    qty:
        order.quantity ||
        order.qty ||
        1,

    date: order.createdAt
        ? new Date(order.createdAt).toLocaleString()
        : ''
});


/* --------------------------------------------------
   MAIN APP
-------------------------------------------------- */

function App() {
    const [user, setUser] = useState(
        () => JSON.parse(localStorage.getItem('cb_user') || 'null')
    );

    const [role, setRole] = useState(
        () => JSON.parse(localStorage.getItem('cb_user') || 'null')?.role || 'student'
    );

    const [restaurants, setRestaurants] = useState([]);
    const [orders, setOrders] = useState([]);

    const [dataLoading, setDataLoading] = useState(false);

    const [subscription, setSubscription] = useState(
        () => JSON.parse(localStorage.getItem('cb_subscription') || 'null')
    );

    const [page, setPage] = useState('home');
    const [toast, setToast] = useState('');
    const [mobileOpen, setMobileOpen] = useState(false);

    const notify = message => {
        setToast(message);
        setTimeout(() => setToast(''), 2600);
    };

    /* Load actual database records */

    useEffect(() => {
        if (!user) {
            setRestaurants([]);
            setOrders([]);
            return;
        }

        const loadData = async () => {
            setDataLoading(true);

            try {
                const [restaurantData, orderData] = await Promise.all([
                    getRestaurants(),
                    getOrders()
                ]);

                setRestaurants(
                    (restaurantData || []).map(normalizeRestaurant)
                );

                setOrders(
                    (orderData || []).map(normalizeOrder)
                );
            } catch (error) {
                notify(error.message || 'Could not load data');
            } finally {
                setDataLoading(false);
            }
        };

        loadData();
    }, [user]);

    /* Subscription preferences */

    useEffect(() => {
        if (subscription) {
            localStorage.setItem(
                'cb_subscription',
                JSON.stringify(subscription)
            );
        } else {
            localStorage.removeItem('cb_subscription');
        }
    }, [subscription]);

    /* User session */

    useEffect(() => {
        if (user) {
            localStorage.setItem('cb_user', JSON.stringify(user));
            localStorage.setItem('cb_role', role);
        }
    }, [user, role]);

    const handleLogin = loggedInUser => {
        setUser(loggedInUser);
        setRole(loggedInUser.role);

        setPage(
            loggedInUser.role === 'student'
                ? 'home'
                : 'dashboard'
        );

        setMobileOpen(false);
        notify(`Signed in as ${loggedInUser.role}`);
    };

    const logout = () => {
        setUser(null);
        setRole('student');

        setRestaurants([]);
        setOrders([]);

        localStorage.removeItem('cb_user');
        localStorage.removeItem('cb_role');
        localStorage.removeItem('cb_token');
        localStorage.removeItem('cb_subscription');

        setSubscription(null);
        setPage('home');

        notify('Logged out successfully');
    };

    const approved = restaurants.filter(
        r => r.status === 'approved'
    );

    const navItems = role === 'student'
        ? [
            ['home', 'Home', Home],
            ['subscribe', 'Meal plans', CalendarDays],
            ['subscription', 'My meals', ClipboardList],
            ['night', 'Night mode', Moon],
            ['express', 'Express', Zap]
        ]
        : role === 'owner'
            ? [
                ['dashboard', 'Overview', Home],
                ['orders', 'Orders', ClipboardList],
                ['batches', 'Batch view', Layers],
                ['restaurant', 'My restaurant', Store]
            ]
            : role === 'delivery'
                ? [
                    ['dashboard', 'Overview', Home],
                    ['batches', 'Delivery batches', Layers],
                    ['orders', 'My deliveries', Truck]
                ]
                : [
                    ['dashboard', 'Overview', Home],
                    ['approvals', 'Restaurant approvals', ShieldCheck],
                    ['orders', 'All orders', ClipboardList],
                    ['batches', 'All batches', Layers]
                ];

    const title =
        navItems.find(n => n[0] === page)?.[1] ||
        'CampusBite';

    return (
        <div className="app-shell">

            <header className="mobile-nav">
                <div className="page-wrap px-4 md:px-7 h-[68px] flex items-center justify-between gap-3">

                    <button
                        onClick={() =>
                            setPage(role === 'student' ? 'home' : 'dashboard')
                        }
                        className="flex items-center gap-2 text-left"
                    >
                        <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white grid place-items-center">
                            <Utensils size={21} />
                        </div>

                        <div>
                            <div className="font-black text-lg leading-5 tracking-tight">
                                Campus<span className="text-orange-500">Bite</span>
                            </div>

                            <div className="text-[10px] text-stone-500 tracking-wide">
                                ONE CAMPUS. DAILY MEALS.
                            </div>
                        </div>
                    </button>

                    <div className="hidden md:flex items-center gap-1">
                        {navItems.map(([id, label]) => (
                            <button
                                key={id}
                                onClick={() => setPage(id)}
                                className={`px-3 py-2 rounded-xl text-sm font-semibold ${
                                    page === id
                                        ? 'bg-orange-50 text-orange-600'
                                        : 'text-stone-600 hover:bg-stone-50'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">

                        <div className="hidden sm:block text-right">
                            <div className="text-xs font-bold">
                                {user?.name || 'Guest'}
                            </div>

                            <div className="text-[10px] text-stone-500 capitalize">
                                {role} account
                            </div>
                        </div>

                        <button
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="p-2 rounded-xl border border-stone-200 md:hidden"
                        >
                            <Menu size={19} />
                        </button>

                        {user && (
                            <button
                                onClick={logout}
                                title="Sign out"
                                className="p-2 rounded-xl bg-stone-100 text-stone-600"
                            >
                                <LogOut size={17} />
                            </button>
                        )}
                    </div>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-t bg-white p-3 grid grid-cols-2 gap-2">
                        {navItems.map(([id, label, Icon]) => (
                            <button
                                key={id}
                                onClick={() => {
                                    setPage(id);
                                    setMobileOpen(false);
                                }}
                                className="flex items-center gap-2 rounded-xl p-3 bg-stone-50 text-sm font-semibold"
                            >
                                <Icon size={16} />
                                {label}
                            </button>
                        ))}
                    </div>
                )}
            </header>

            <main className="page-wrap px-4 md:px-7 py-6 md:py-8">

                <div className="flex items-center justify-between gap-3 mb-6">
                    <div>
                        <div className="text-xs font-bold uppercase tracking-[.16em] text-orange-500">
                            NIT Silchar
                        </div>

                        <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-1">
                            {title}
                        </h1>
                    </div>
                </div>

                {!user ? (
                    <Login onLogin={handleLogin} />
                ) : dataLoading ? (
                    <div className="bg-white rounded-2xl border p-10 text-center">
                        <div className="font-bold">
                            Loading your account data...
                        </div>
                    </div>
                ) : (
                    <>
                        {role === 'student' && (
                            <StudentApp
                                user={user}
                                page={page}
                                setPage={setPage}
                                restaurants={approved}
                                subscription={subscription}
                                setSubscription={setSubscription}
                                orders={orders}
                                setOrders={setOrders}
                                notify={notify}
                            />
                        )}

                        {role === 'owner' && (
                            <OwnerApp
                                user={user}
                                page={page}
                                setPage={setPage}
                                restaurants={restaurants}
                                setRestaurants={setRestaurants}
                                orders={orders}
                                setOrders={setOrders}
                                notify={notify}
                            />
                        )}

                        {role === 'delivery' && (
                            <DeliveryApp
                                page={page}
                                orders={orders}
                                setOrders={setOrders}
                                notify={notify}
                            />
                        )}

                        {role === 'admin' && (
                            <AdminApp
                                page={page}
                                setPage={setPage}
                                restaurants={restaurants}
                                setRestaurants={setRestaurants}
                                orders={orders}
                                notify={notify}
                            />
                        )}
                    </>
                )}
            </main>

            <footer className="page-wrap px-4 md:px-7 pb-8 pt-3 text-xs text-stone-400 flex flex-wrap justify-between gap-2">
                <span>CampusBite · NIT Silchar</span>
                <span>Prototype · Payment processing is not enabled</span>
            </footer>

            {toast && (
                <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold">
                    {toast}
                </div>
            )}
        </div>
    );
}


/* --------------------------------------------------
   LOGIN / REGISTRATION
-------------------------------------------------- */

function Login({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false);

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student'
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = e => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async e => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                await registerUser(form);
            }

            const data = await loginUser({
                email: form.email,
                password: form.password
            });

            localStorage.setItem('cb_token', data.token);
            localStorage.setItem('cb_user', JSON.stringify(data.user));

            onLogin(data.user);

        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">

            <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">

                <div className="text-center mb-7">
                    <h1 className="text-3xl font-bold text-orange-600">
                        CampusBite
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Your campus food companion
                    </p>
                </div>

                <div className="flex mb-6 bg-gray-100 rounded-xl p-1">

                    <button
                        type="button"
                        onClick={() => {
                            setIsRegister(false);
                            setError('');
                        }}
                        className={`flex-1 py-2 rounded-lg font-medium ${
                            !isRegister
                                ? 'bg-white shadow text-orange-600'
                                : 'text-gray-500'
                        }`}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setIsRegister(true);
                            setError('');
                        }}
                        className={`flex-1 py-2 rounded-lg font-medium ${
                            isRegister
                                ? 'bg-white shadow text-orange-600'
                                : 'text-gray-500'
                        }`}
                    >
                        Register
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">

                    {isRegister && (
                        <>
                            <input
                                name="name"
                                placeholder="Full name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-xl p-3"
                            />

                            <select
                                name="role"
                                value={form.role}
                                onChange={handleChange}
                                className="w-full border rounded-xl p-3"
                            >
                                <option value="student">Student</option>
                                <option value="owner">Restaurant Owner</option>
                                <option value="delivery">Delivery Partner</option>
                            </select>
                        </>
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email address"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-xl p-3"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength={6}
                        className="w-full border rounded-xl p-3"
                    />

                    {error && (
                        <p className="text-red-600 text-sm">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
                    >
                        {loading
                            ? 'Please wait...'
                            : isRegister
                                ? 'Create Account'
                                : 'Login'
                        }
                    </button>

                </form>
            </div>
        </div>
    );
}


/* --------------------------------------------------
   SHARED COMPONENTS
-------------------------------------------------- */

function SectionHead({ title, sub, action }) {
    return (
        <div className="flex items-end justify-between gap-3 mb-4">
            <div>
                <h2 className="font-extrabold text-xl">
                    {title}
                </h2>

                {sub && (
                    <p className="text-sm text-stone-500 mt-1">
                        {sub}
                    </p>
                )}
            </div>

            {action}
        </div>
    );
}

function Stat({ label, value, sub, icon: Icon }) {
    return (
        <div className="stat-card">

            <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500 font-semibold">
                    {label}
                </span>

                <span className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 grid place-items-center">
                    <Icon size={16} />
                </span>
            </div>

            <div className="text-2xl font-black mt-2">
                {value}
            </div>

            {sub && (
                <div className="text-xs text-stone-500 mt-1">
                    {sub}
                </div>
            )}
        </div>
    );
}

function Feature({ icon: Icon, title, desc, onClick }) {
    return (
        <button
            onClick={onClick}
            className="text-left bg-white border border-stone-200 rounded-2xl p-4 hover:border-orange-300"
        >
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 grid place-items-center">
                <Icon size={18} />
            </div>

            <div className="font-extrabold mt-3">
                {title}
            </div>

            <div className="text-xs text-stone-500 mt-1">
                {desc}
            </div>
        </button>
    );
}

function RestaurantCard({ r, onClick }) {
    return (
        <button
            onClick={onClick}
            className="w-full text-left bg-white border border-stone-200 rounded-2xl p-4 flex gap-3 items-center"
        >
            <div className="w-14 h-14 rounded-xl bg-orange-50 grid place-items-center text-3xl">
                🍽️
            </div>

            <div className="flex-1">
                <div className="font-extrabold">
                    {r.name}
                </div>

                <div className="text-xs text-stone-500 mt-1">
                    {r.cuisine}
                </div>
            </div>

            <ChevronRight size={18} className="text-stone-400" />
        </button>
    );
}

function Empty({ title, desc }) {
    return (
        <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center">
            <div className="text-4xl mb-3">
                🍽️
            </div>

            <div className="font-extrabold">
                {title}
            </div>

            <div className="text-sm text-stone-500 mt-1">
                {desc}
            </div>
        </div>
    );
}


/* --------------------------------------------------
   CHECKOUT
-------------------------------------------------- */

function Checkout({
    chosen,
    qty,
    setQty,
    duration,
    hostel,
    point,
    onClose,
    onConfirm,
    submitting
}) {
    if (!chosen) return null;

    const count = {
        daily: 1,
        weekly: 6,
        monthly: 24
    }[duration] || 1;

    const total = chosen.item.price * qty * (
        chosen.kind === 'subscription' ? count : 1
    );

    return (
        <div className="fixed inset-0 z-40 bg-black/40 p-3 grid place-items-center">

            <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl">

                <div className="flex justify-between">

                    <div>
                        <div className="text-xs uppercase tracking-widest text-orange-500 font-bold">
                            Checkout
                        </div>

                        <h3 className="text-xl font-black mt-1">
                            Confirm your meal
                        </h3>
                    </div>

                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl bg-stone-100"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="flex gap-3 items-center bg-stone-50 rounded-2xl p-3 mt-4">

                    <span className="text-4xl">
                        {chosen.item.emoji || '🍽️'}
                    </span>

                    <div>
                        <div className="font-extrabold">
                            {chosen.item.name}
                        </div>

                        <div className="text-xs text-stone-500">
                            {chosen.restaurant.name}
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center mt-4">

                    <span className="text-sm font-semibold">
                        Quantity per meal
                    </span>

                    <div className="flex items-center gap-3">

                        <button
                            onClick={() => setQty(Math.max(1, qty - 1))}
                            className="p-2 bg-stone-100 rounded-lg"
                        >
                            <Minus size={14} />
                        </button>

                        <b>{qty}</b>

                        <button
                            onClick={() => setQty(qty + 1)}
                            className="p-2 bg-stone-100 rounded-lg"
                        >
                            <Plus size={14} />
                        </button>

                    </div>
                </div>

                {chosen.kind === 'subscription' && (
                    <div className="text-sm text-stone-500 mt-3">
                        Plan: <b className="capitalize text-stone-800">{duration}</b>
                        {' · '}{count} scheduled meals
                    </div>
                )}

                <div className="text-sm text-stone-500 mt-1">
                    Drop: <b className="text-stone-800">{hostel}, {point}</b>
                </div>

                <div className="border-t mt-4 pt-4 flex justify-between font-black">
                    <span>Total</span>
                    <span>{money(total)}</span>
                </div>

                <p className="text-[11px] text-stone-500 mt-2">
                    Payment processing is not enabled. The restaurant must accept your order before it is confirmed.
                </p>

                <button
                    onClick={onConfirm}
                    disabled={submitting}
                    className="btn btn-primary w-full mt-4 disabled:opacity-60"
                >
                    {submitting ? 'Placing order...' : `Place order · ${money(total)}`}
                </button>
            </div>
        </div>
    );
}


/* --------------------------------------------------
   ORDER CARD
-------------------------------------------------- */

function OrderCard({ o, student = false }) {
    return (
        <div className="bg-white border border-stone-200 rounded-2xl p-4">

            <div className="flex justify-between gap-3">

                <div>
                    <div className="font-extrabold">
                        {o.meal}
                    </div>

                    <div className="text-xs text-stone-500 mt-1">
                        {o._id} · {o.restaurantName}
                    </div>
                </div>

                <span className={`pill h-fit ${statusStyle(o.status)}`}>
                    {o.status}
                </span>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500 mt-3">

                <span>
                    <MapPin size={12} className="inline mr-1" />
                    {o.hostel} · {o.point}
                </span>

                <span>{money(o.total)}</span>

                <span>{o.date}</span>
            </div>

            {o.status === 'declined' && (
                <div className="text-xs text-emerald-700 mt-3 font-semibold">
                    Refund initiated
                </div>
            )}

            {o.status === 'pending' && student && (
                <div className="text-xs text-amber-700 mt-3">
                    Waiting for the restaurant to accept your order.
                </div>
            )}

            {o.status === 'out' && student && (
                <div className="text-xs text-sky-700 mt-3">
                    Your delivery partner is on the way.
                </div>
            )}
        </div>
    );
}


/* --------------------------------------------------
   STUDENT DASHBOARD
-------------------------------------------------- */

function StudentApp({
    user,
    page,
    setPage,
    restaurants,
    subscription,
    setSubscription,
    orders,
    setOrders,
    notify
}) {
    const [hostel, setHostel] = useState(
        subscription?.hostel || hostels[0]
    );

    const [point, setPoint] = useState(
        subscription?.point || points[0]
    );

    const [duration, setDuration] = useState('weekly');
    const [meal, setMeal] = useState('lunch');

    const [chosen, setChosen] = useState(null);
    const [qty, setQty] = useState(1);
    const [showCheckout, setShowCheckout] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState('');

    const prices = {
        daily: 1,
        weekly: 6,
        monthly: 24
    };

    const myOrders = orders.filter(o =>
        String(o.studentId) === String(user._id)
    );

    const startOrder = (item, restaurant, kind = 'subscription') => {
        setChosen({
            item,
            restaurant,
            kind
        });

        setQty(1);
        setShowCheckout(true);
    };

    /* Create actual database order */

    const confirm = async () => {
        if (!chosen || submitting) return;

        setSubmitting(true);

        try {
            const orderData = {
                restaurant: chosen.restaurant._id,
                meal: chosen.item.name,
                quantity: qty,
                total: chosen.item.price * qty * (
                    chosen.kind === 'subscription'
                        ? prices[duration]
                        : 1
                ),
                hostel,
                pickupPoint: point,
                kind: chosen.kind
            };

            const result = await createOrder(orderData);

            const newOrder = normalizeOrder(
                result.order || result
            );

            setOrders(previous => [
                newOrder,
                ...previous
            ]);

            if (chosen.kind === 'subscription') {
                setSubscription({
                    active: true,
                    plan: duration,
                    meal: chosen.item.name,
                    hostel,
                    point,
                    paused: false
                });
            }

            setShowCheckout(false);
            setPage('subscription');

            notify('Order sent to restaurant for confirmation');

        } catch (error) {
            notify(error.message || 'Could not place order');
        } finally {
            setSubmitting(false);
        }
    };

    const plans = [
        {
            id: 'daily',
            name: 'Daily',
            desc: 'Try a meal, one day at a time',
            price: 'No commitment'
        },
        {
            id: 'weekly',
            name: 'Weekly',
            desc: 'A full week of planned meals',
            price: 'Save 8%'
        },
        {
            id: 'monthly',
            name: 'Monthly',
            desc: 'Best value for everyday routines',
            price: 'Save 15%'
        }
    ];

    /* HOME */

    if (page === 'home') {
        return (
            <>
                <div className="food-gradient rounded-[26px] p-6 md:p-8 border border-orange-100 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">

                    <div className="max-w-xl">

                        <div className="pill bg-white text-orange-600">
                            Made for campus life
                        </div>

                        <h2 className="text-3xl md:text-4xl font-black mt-3 leading-tight">
                            Your everyday meals,<br />
                            sorted.
                        </h2>

                        <p className="text-stone-600 mt-3">
                            Choose your meals, set your hostel pickup point and let CampusBite take care of the rest.
                        </p>

                        <button
                            onClick={() => setPage('subscribe')}
                            className="btn btn-primary mt-5 inline-flex items-center gap-2"
                        >
                            Explore meal plans <ArrowRight size={16} />
                        </button>
                    </div>

                    <div className="text-7xl md:text-8xl bg-white/70 rounded-3xl p-7">
                        🍱
                    </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 mt-5">

                    <Feature
                        icon={CalendarDays}
                        title="Meal plans"
                        desc="Plan your meals."
                        onClick={() => setPage('subscribe')}
                    />

                    <Feature
                        icon={Moon}
                        title="Night mode"
                        desc="Late-night food orders."
                        onClick={() => setPage('night')}
                    />

                    <Feature
                        icon={Zap}
                        title="Campus Express"
                        desc="Quick orders without a subscription."
                        onClick={() => setPage('express')}
                    />
                </div>

                <div className="grid md:grid-cols-2 gap-5 mt-7">

                    <div>
                        <SectionHead
                            title="Available restaurants"
                            sub="Approved food providers"
                        />

                        <div className="space-y-3">

                            {restaurants.length ? (
                                restaurants.slice(0, 2).map(r => (
                                    <RestaurantCard
                                        key={r._id}
                                        r={r}
                                        onClick={() => setPage('subscribe')}
                                    />
                                ))
                            ) : (
                                <Empty
                                    title="No restaurants available"
                                    desc="Approved restaurants will appear here."
                                />
                            )}

                        </div>
                    </div>

                    <div>
                        <SectionHead
                            title="Your pickup details"
                            sub="Choose where your meals should reach"
                        />

                        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3">

                            <label className="text-xs font-bold text-stone-500">
                                HOSTEL / RESIDENCE
                            </label>

                            <select
                                className="field"
                                value={hostel}
                                onChange={e => setHostel(e.target.value)}
                            >
                                {hostels.map(h => (
                                    <option key={h}>{h}</option>
                                ))}
                            </select>

                            <label className="text-xs font-bold text-stone-500">
                                PICKUP POINT
                            </label>

                            <select
                                className="field"
                                value={point}
                                onChange={e => setPoint(e.target.value)}
                            >
                                {points.map(p => (
                                    <option key={p}>{p}</option>
                                ))}
                            </select>

                            <p className="text-xs text-stone-500">
                                Your selected location is shared with the restaurant and delivery partner.
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    /* SUBSCRIBE */

    if (page === 'subscribe') {
        return (
            <>
                <div className="grid md:grid-cols-[1fr_300px] gap-5">

                    <div>

                        <SectionHead
                            title="Build your meal plan"
                            sub="Choose a meal and a plan that fits your routine."
                        />

                        <div className="grid grid-cols-3 gap-2 mb-5">

                            {plans.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => setDuration(p.id)}
                                    className={`rounded-2xl border p-3 text-left ${
                                        duration === p.id
                                            ? 'border-orange-400 bg-orange-50'
                                            : 'border-stone-200 bg-white'
                                    }`}
                                >
                                    <div className="font-extrabold">
                                        {p.name}
                                    </div>

                                    <div className="text-[11px] text-stone-500 mt-1">
                                        {p.desc}
                                    </div>

                                    <div className="text-xs font-bold text-orange-600 mt-2">
                                        {p.price}
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">

                            {[
                                ['breakfast', 'Breakfast'],
                                ['lunch', 'Lunch'],
                                ['dinner', 'Dinner']
                            ].map(([v, l]) => (
                                <button
                                    key={v}
                                    onClick={() => setMeal(v)}
                                    className={`btn text-sm ${
                                        meal === v
                                            ? 'btn-primary'
                                            : 'btn-muted'
                                    }`}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>

                        <input
                            className="field mb-4"
                            placeholder="Search restaurants or cuisine"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <div className="space-y-3">

                            {restaurants
                                .filter(r =>
                                    r.name.toLowerCase().includes(search.toLowerCase()) ||
                                    (r.cuisine || '').toLowerCase().includes(search.toLowerCase())
                                )
                                .map(r => (
                                    <div
                                        key={r._id}
                                        className="bg-white rounded-2xl border border-stone-200 p-4"
                                    >

                                        <div className="flex justify-between gap-3">

                                            <div>
                                                <div className="font-extrabold">
                                                    {r.name}
                                                </div>

                                                <div className="text-xs text-stone-500 mt-1">
                                                    {r.cuisine} · {r.area}
                                                </div>
                                            </div>

                                            <span className="pill bg-emerald-50 text-emerald-700 h-fit">
                                                Approved
                                            </span>
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-2 mt-4">

                                            {r.items?.map(item => (
                                                <div
                                                    key={item._id}
                                                    className="rounded-xl bg-stone-50 p-3 flex items-center gap-3"
                                                >

                                                    <span className="text-3xl">
                                                        {item.emoji || '🍽️'}
                                                    </span>

                                                    <div className="min-w-0 flex-1">

                                                        <div className="text-sm font-bold">
                                                            {item.name}
                                                        </div>

                                                        <div className="text-[11px] text-stone-500 line-clamp-2">
                                                            {item.desc}
                                                        </div>

                                                        <div className="font-extrabold text-sm mt-1">
                                                            {money(item.price)}
                                                            <span className="text-[10px] font-normal text-stone-400">
                                                                {' '}/ meal
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={() => startOrder(item, r)}
                                                        className="btn btn-primary !px-3 !py-2 text-xs"
                                                    >
                                                        Select
                                                    </button>
                                                </div>
                                            ))}

                                        </div>

                                        {!r.items?.length && (
                                            <p className="text-xs text-stone-500 mt-3">
                                                Menu items have not been added by this restaurant yet.
                                            </p>
                                        )}
                                    </div>
                                ))}

                        </div>
                    </div>

                    <aside className="bg-white border border-stone-200 rounded-2xl p-4 h-fit">

                        <h3 className="font-extrabold">
                            Delivery details
                        </h3>

                        <label className="block text-xs font-bold text-stone-500 mt-4 mb-1">
                            HOSTEL
                        </label>

                        <select
                            className="field"
                            value={hostel}
                            onChange={e => setHostel(e.target.value)}
                        >
                            {hostels.map(h => (
                                <option key={h}>{h}</option>
                            ))}
                        </select>

                        <label className="block text-xs font-bold text-stone-500 mt-3 mb-1">
                            PICKUP POINT
                        </label>

                        <select
                            className="field"
                            value={point}
                            onChange={e => setPoint(e.target.value)}
                        >
                            {points.map(p => (
                                <option key={p}>{p}</option>
                            ))}
                        </select>

                        <div className="mt-4 rounded-xl bg-orange-50 p-3 text-xs text-orange-800">
                            Your order is confirmed only after the restaurant accepts it.
                        </div>
                    </aside>
                </div>

                {showCheckout && (
                    <Checkout
                        chosen={chosen}
                        qty={qty}
                        setQty={setQty}
                        duration={duration}
                        hostel={hostel}
                        point={point}
                        onClose={() => setShowCheckout(false)}
                        onConfirm={confirm}
                        submitting={submitting}
                    />
                )}
            </>
        );
    }

    /* MY MEALS */

    if (page === 'subscription') {
        return (
            <>
                <div className="grid sm:grid-cols-3 gap-3">

                    <Stat
                        label="Active plan"
                        value={subscription?.active ? subscription.plan : '—'}
                        sub={subscription?.active ? 'Meal subscription' : 'No active plan'}
                        icon={CalendarDays}
                    />

                    <Stat
                        label="Orders placed"
                        value={myOrders.length}
                        sub="Your orders"
                        icon={Package}
                    />

                    <Stat
                        label="Pending confirmation"
                        value={myOrders.filter(o => o.status === 'pending').length}
                        sub="Waiting for restaurant"
                        icon={Clock}
                    />
                </div>

                <div className="mt-6">

                    <SectionHead
                        title="Your meal activity"
                        sub="Order status and subscription controls"
                        action={
                            <button
                                onClick={() => setPage('subscribe')}
                                className="btn btn-primary text-sm"
                            >
                                New order
                            </button>
                        }
                    />

                    {subscription?.active && (
                        <div className="bg-white border border-stone-200 rounded-2xl p-4 mb-4">

                            <div className="flex justify-between items-start gap-3">

                                <div>
                                    <div className="font-extrabold capitalize">
                                        {subscription.plan} meal subscription
                                    </div>

                                    <div className="text-sm text-stone-500 mt-1">
                                        {subscription.meal} · {subscription.hostel}
                                    </div>
                                </div>

                                <span
                                    className={`pill ${
                                        subscription.paused
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-emerald-100 text-emerald-800'
                                    }`}
                                >
                                    {subscription.paused ? 'Paused' : 'Active'}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-2 mt-4">

                                <button
                                    onClick={() => {
                                        setSubscription({
                                            ...subscription,
                                            paused: !subscription.paused
                                        });

                                        notify(
                                            subscription.paused
                                                ? 'Subscription resumed'
                                                : 'Subscription paused'
                                        );
                                    }}
                                    className="btn btn-muted text-sm"
                                >
                                    {subscription.paused
                                        ? <PlayCircle size={15} />
                                        : <PauseCircle size={15} />
                                    }

                                    {subscription.paused ? 'Resume' : 'Pause'} plan
                                </button>

                                <button
                                    onClick={() => {
                                        setSubscription(null);
                                        notify('Subscription cancelled');
                                    }}
                                    className="btn btn-outline text-sm"
                                >
                                    Cancel plan
                                </button>
                            </div>
                        </div>
                    )}

                    {myOrders.length ? (
                        <div className="space-y-3">
                            {myOrders.map(o => (
                                <OrderCard
                                    key={o._id}
                                    o={o}
                                    student
                                />
                            ))}
                        </div>
                    ) : (
                        <Empty
                            title="No meals ordered yet"
                            desc="Choose a meal plan to get started."
                        />
                    )}
                </div>
            </>
        );
    }

    /* NIGHT MODE AND EXPRESS */

    if (page === 'night' || page === 'express') {
        const night = page === 'night';

        // No hardcoded menu IDs.
        // Display actual menu items from approved restaurants.
        const items = restaurants.flatMap(r =>
            (r.items || []).map(item => ({
                item,
                restaurant: r
            }))
        );

        return (
            <>
                <div className="food-gradient rounded-3xl p-5 md:p-7 border border-orange-100 mb-5">

                    <div className="text-4xl">
                        {night ? '🌙' : '⚡'}
                    </div>

                    <h2 className="font-black text-2xl mt-2">
                        {night ? 'Late-night cravings?' : 'Need it quick?'}
                    </h2>

                    <p className="text-sm text-stone-600 mt-1">
                        {night
                            ? 'Browse available restaurant menu items.'
                            : 'Order from available campus food providers.'
                        }
                    </p>
                </div>

                {items.length ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">

                        {items.map(({ item, restaurant }) => (
                            <div
                                key={`${restaurant._id}-${item._id}`}
                                className="bg-white border border-stone-200 rounded-2xl p-4"
                            >

                                <div className="h-28 rounded-xl bg-orange-50 grid place-items-center text-6xl">
                                    {item.emoji || '🍽️'}
                                </div>

                                <div className="font-extrabold mt-3">
                                    {item.name}
                                </div>

                                <div className="text-xs text-stone-500 mt-1">
                                    {restaurant.name}
                                </div>

                                <div className="flex items-center justify-between mt-3">

                                    <b>{money(item.price)}</b>

                                    <button
                                        onClick={() =>
                                            startOrder(
                                                item,
                                                restaurant,
                                                night ? 'night' : 'express'
                                            )
                                        }
                                        className="btn btn-primary text-xs"
                                    >
                                        Order now
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <Empty
                        title="No menu items available"
                        desc="Approved restaurants need to add menu items before they appear here."
                    />
                )}

                {showCheckout && (
                    <Checkout
                        chosen={chosen}
                        qty={qty}
                        setQty={setQty}
                        duration="daily"
                        hostel={hostel}
                        point={point}
                        onClose={() => setShowCheckout(false)}
                        onConfirm={confirm}
                        submitting={submitting}
                    />
                )}
            </>
        );
    }

    return (
        <Empty
            title="Page not found"
            desc="Choose another section from the navigation."
        />
    );
}


/* --------------------------------------------------
   RESTAURANT OWNER DASHBOARD
-------------------------------------------------- */

function OwnerApp({
    user,
    page,
    setPage,
    restaurants,
    setRestaurants,
    orders,
    setOrders,
    notify
}) {
    // Find restaurant using the actual MongoDB owner ID.
    const mine = restaurants.find(r =>
        String(r.ownerId) === String(user._id)
    ) || null;

    const incoming = mine
        ? orders.filter(o =>
            String(o.restaurantId) === String(mine._id)
        )
        : [];

    const [form, setForm] = useState({
        name: '',
        cuisine: '',
        area: 'NIT Silchar',
        phone: ''
    });

    const [submitting, setSubmitting] = useState(false);

    const [hostel, setHostel] = useState('All hostels');
    const [point, setPoint] = useState('All pickup points');

    const submitRestaurant = async () => {
        if (!form.name.trim() || !form.cuisine.trim()) {
            notify('Enter restaurant name and cuisine');
            return;
        }

        setSubmitting(true);

        try {
            const result = await createRestaurant({
                ...form,
                items: []
            });

            const restaurant = normalizeRestaurant(
                result.restaurant || result
            );

            setRestaurants(previous => [
                ...previous,
                restaurant
            ]);

            notify('Restaurant submitted for admin approval');

        } catch (error) {
            notify(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const update = async (id, status) => {
        try {
            const result = await updateOrder(id, status);

            const updated = normalizeOrder(
                result.order || result
            );

            setOrders(previous =>
                previous.map(order =>
                    String(order._id) === String(id)
                        ? { ...order, ...updated }
                        : order
                )
            );

            notify(
                status === 'declined'
                    ? 'Order declined · refund initiated'
                    : `Order ${status}`
            );

        } catch (error) {
            notify(error.message);
        }
    };

    /* NO REGISTERED RESTAURANT */

    if (!mine) {
        return (
            <div className="max-w-2xl mx-auto bg-white border border-stone-200 rounded-2xl p-6 md:p-8">

                <div className="text-5xl mb-4">
                    🏪
                </div>

                <h2 className="font-black text-2xl">
                    Register your restaurant
                </h2>

                <p className="text-sm text-stone-500 mt-2 mb-6">
                    Welcome, {user.name}. Register your restaurant to start receiving orders after admin approval.
                </p>

                <div className="space-y-4">

                    <div>
                        <label className="text-sm font-bold">
                            Restaurant name
                        </label>

                        <input
                            className="field mt-1"
                            placeholder="Enter restaurant name"
                            value={form.name}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    name: e.target.value
                                })
                            }
                        />
                    </div>

                    <div>
                        <label className="text-sm font-bold">
                            Cuisine / food category
                        </label>

                        <input
                            className="field mt-1"
                            placeholder="e.g. Indian, Chinese, Snacks"
                            value={form.cuisine}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    cuisine: e.target.value
                                })
                            }
                        />
                    </div>

                    <div>
                        <label className="text-sm font-bold">
                            Location
                        </label>

                        <input
                            className="field mt-1"
                            value={form.area}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    area: e.target.value
                                })
                            }
                        />
                    </div>

                    <div>
                        <label className="text-sm font-bold">
                            Contact number
                        </label>

                        <input
                            className="field mt-1"
                            type="tel"
                            placeholder="Restaurant contact number"
                            value={form.phone}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    phone: e.target.value
                                })
                            }
                        />
                    </div>

                    <button
                        onClick={submitRestaurant}
                        disabled={submitting}
                        className="btn btn-primary w-full disabled:opacity-60"
                    >
                        {submitting ? 'Submitting...' : 'Register restaurant'}
                    </button>

                </div>
            </div>
        );
    }

    /* PENDING APPROVAL */

    if (mine.status === 'pending') {
        return (
            <div className="max-w-xl mx-auto bg-white border border-stone-200 rounded-2xl p-8 text-center">

                <div className="text-5xl mb-4">
                    ⏳
                </div>

                <h2 className="font-black text-2xl">
                    Approval pending
                </h2>

                <p className="text-stone-500 text-sm mt-2">
                    Your restaurant registration has been submitted. The administrator will review your application.
                </p>

                <div className="bg-stone-50 rounded-xl p-4 mt-6 text-left">

                    <div className="font-extrabold text-lg">
                        {mine.name}
                    </div>

                    <div className="text-sm text-stone-500 mt-1">
                        {mine.cuisine} · {mine.area}
                    </div>

                    <span className={`pill inline-block mt-3 ${statusStyle(mine.status)}`}>
                        {mine.status}
                    </span>
                </div>
            </div>
        );
    }

    /* DECLINED */

    if (mine.status === 'declined') {
        return (
            <div className="max-w-xl mx-auto bg-white border border-stone-200 rounded-2xl p-8 text-center">

                <div className="text-5xl mb-4">
                    ❌
                </div>

                <h2 className="font-black text-2xl">
                    Registration declined
                </h2>

                <p className="text-sm text-stone-500 mt-2">
                    Your restaurant application was not approved. Please contact the administrator.
                </p>
            </div>
        );
    }

    /* RESTAURANT PROFILE */

    if (page === 'restaurant') {
        return (
            <div className="bg-white border border-stone-200 rounded-2xl p-5">

                <SectionHead
                    title="Restaurant profile"
                    sub="Your registered restaurant"
                />

                <div className="text-4xl">
                    🍲
                </div>

                <h3 className="font-black text-xl mt-3">
                    {mine.name}
                </h3>

                <p className="text-sm text-stone-500 mt-1">
                    {mine.cuisine} · {mine.area}
                </p>

                <span className={`pill inline-block mt-3 ${statusStyle(mine.status)}`}>
                    {mine.status}
                </span>

                <div className="mt-4 text-sm text-stone-500">
                    Registered by {user.name}
                </div>
            </div>
        );
    }

    /* ORDERS */

    if (page === 'orders') {
        return (
            <>
                <SectionHead
                    title="Incoming orders"
                    sub="Orders placed at your restaurant."
                />

                <div className="space-y-3">

                    {incoming.length ? incoming.map(o => (
                        <div
                            key={o._id}
                            className="bg-white border border-stone-200 rounded-2xl p-4"
                        >

                            <OrderCard o={o} />

                            {o.status === 'pending' && (
                                <div className="flex gap-2 mt-3">

                                    <button
                                        onClick={() => update(o._id, 'accepted')}
                                        className="btn btn-primary text-sm"
                                    >
                                        Accept order
                                    </button>

                                    <button
                                        onClick={() => update(o._id, 'declined')}
                                        className="btn btn-outline text-sm"
                                    >
                                        Decline
                                    </button>
                                </div>
                            )}

                            {o.status === 'accepted' && (
                                <button
                                    onClick={() => update(o._id, 'preparing')}
                                    className="btn btn-muted text-sm mt-3"
                                >
                                    Mark preparing
                                </button>
                            )}

                            {o.status === 'preparing' && (
                                <button
                                    onClick={() => update(o._id, 'ready')}
                                    className="btn btn-primary text-sm mt-3"
                                >
                                    Mark ready
                                </button>
                            )}
                        </div>
                    )) : (
                        <Empty
                            title="No incoming orders"
                            desc="Orders placed at your restaurant will appear here."
                        />
                    )}
                </div>
            </>
        );
    }

    /* RESTAURANT BATCHES */

    if (page === 'batches') {
        return (
            <BatchBoard
                orders={incoming}
                title="Restaurant batch view"
                subtitle="Consolidated meal demand by hostel and pickup point."
                hostel={hostel}
                setHostel={setHostel}
                point={point}
                setPoint={setPoint}
                owner
            />
        );
    }

    /* OWNER DASHBOARD */

    return (
        <>
            <div className="grid sm:grid-cols-3 gap-3">

                <Stat
                    label="Orders received"
                    value={incoming.length}
                    sub="Your restaurant"
                    icon={ClipboardList}
                />

                <Stat
                    label="Awaiting response"
                    value={incoming.filter(o => o.status === 'pending').length}
                    icon={Clock}
                />

                <Stat
                    label="Ready for pickup"
                    value={incoming.filter(o => o.status === 'ready').length}
                    icon={Package}
                />
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-5">

                <button
                    onClick={() => setPage('orders')}
                    className="text-left bg-white border border-stone-200 rounded-2xl p-5"
                >
                    <ClipboardList />

                    <h3 className="font-extrabold mt-3">
                        Manage orders
                    </h3>

                    <p className="text-sm text-stone-500 mt-1">
                        Accept, decline and prepare meals.
                    </p>
                </button>

                <button
                    onClick={() => setPage('batches')}
                    className="text-left bg-white border border-stone-200 rounded-2xl p-5"
                >
                    <Layers />

                    <h3 className="font-extrabold mt-3">
                        View group demand
                    </h3>

                    <p className="text-sm text-stone-500 mt-1">
                        View consolidated hostel-wise orders.
                    </p>
                </button>
            </div>

            <div className="mt-5 bg-white border border-stone-200 rounded-2xl p-5">

                <SectionHead title="Your restaurant" />

                <div className="flex justify-between items-center">

                    <div>
                        <b>{mine.name}</b>

                        <div className="text-xs text-stone-500">
                            {mine.cuisine}
                        </div>
                    </div>

                    <span className={`pill ${statusStyle(mine.status)}`}>
                        {mine.status}
                    </span>
                </div>
            </div>
        </>
    );
}


/* --------------------------------------------------
   DELIVERY PARTNER DASHBOARD
-------------------------------------------------- */

function DeliveryApp({
    page,
    orders,
    setOrders,
    notify
}) {
    const [hostel, setHostel] = useState('All hostels');
    const [point, setPoint] = useState('All pickup points');

    const available = orders.filter(o =>
        ['accepted', 'preparing', 'ready', 'out'].includes(o.status)
    );

    const filtered = available.filter(o =>
        (hostel === 'All hostels' || o.hostel === hostel) &&
        (point === 'All pickup points' || o.point === point)
    );

    const update = async (id, status) => {
        try {
            const result = await updateOrder(id, status);

            const updated = normalizeOrder(
                result.order || result
            );

            setOrders(previous =>
                previous.map(o =>
                    String(o._id) === String(id)
                        ? { ...o, ...updated }
                        : o
                )
            );

            notify(
                status === 'delivered'
                    ? 'Delivery completed'
                    : 'Delivery status updated'
            );

        } catch (error) {
            notify(error.message);
        }
    };

    if (page === 'orders') {
        return (
            <>
                <SectionHead
                    title="My deliveries"
                    sub="Available orders for delivery."
                />

                <div className="space-y-3">

                    {filtered.map(o => (
                        <div
                            key={o._id}
                            className="bg-white border border-stone-200 rounded-2xl p-4"
                        >

                            <OrderCard o={o} />

                            {o.status === 'ready' && (
                                <button
                                    onClick={() => update(o._id, 'out')}
                                    className="btn btn-primary text-sm mt-3"
                                >
                                    Pick up & start delivery
                                </button>
                            )}

                            {o.status === 'out' && (
                                <button
                                    onClick={() => update(o._id, 'delivered')}
                                    className="btn btn-primary text-sm mt-3"
                                >
                                    Mark delivered
                                </button>
                            )}
                        </div>
                    ))}

                    {!filtered.length && (
                        <Empty
                            title="No available deliveries"
                            desc="Orders ready for delivery will appear here."
                        />
                    )}
                </div>
            </>
        );
    }

    if (page === 'batches') {
        return (
            <BatchBoard
                orders={filtered}
                title="Delivery batches"
                subtitle="Inspect grouped orders by hostel and pickup point."
                hostel={hostel}
                setHostel={setHostel}
                point={point}
                setPoint={setPoint}
                delivery
                onUpdate={update}
            />
        );
    }

    return (
        <>
            <div className="grid sm:grid-cols-3 gap-3">

                <Stat
                    label="Available orders"
                    value={available.length}
                    sub="Accepted and ready for fulfilment"
                    icon={Package}
                />

                <Stat
                    label="In transit"
                    value={orders.filter(o => o.status === 'out').length}
                    sub="Currently on delivery"
                    icon={Truck}
                />

                <Stat
                    label="Delivered"
                    value={orders.filter(o => o.status === 'delivered').length}
                    sub="Completed deliveries"
                    icon={CheckCircle2}
                />
            </div>

            <div className="mt-5">
                <BatchBoard
                    orders={filtered}
                    title="Delivery overview"
                    subtitle="Grouped by hostel and pickup point."
                    hostel={hostel}
                    setHostel={setHostel}
                    point={point}
                    setPoint={setPoint}
                    delivery
                    onUpdate={update}
                />
            </div>
        </>
    );
}


/* --------------------------------------------------
   GROUP DELIVERY BATCH BOARD
-------------------------------------------------- */

function BatchBoard({
    orders,
    title,
    subtitle,
    hostel,
    setHostel,
    point,
    setPoint,
    delivery = false,
    owner = false,
    onUpdate
}) {
    const visibleOrders = orders.filter(o =>
        (hostel === 'All hostels' || o.hostel === hostel) &&
        (!point || point === 'All pickup points' || o.point === point)
    );

    const grouped = visibleOrders.reduce((groups, order) => {
        const key = `${order.hostel}|${order.point}`;

        if (!groups[key]) {
            groups[key] = [];
        }

        groups[key].push(order);

        return groups;
    }, {});

    const keys = Object.keys(grouped);

    return (
        <>
            <SectionHead
                title={title}
                sub={subtitle}
            />

            <div className="bg-white border border-stone-200 rounded-2xl p-4 mb-4 grid sm:grid-cols-2 gap-3">

                <div>
                    <label className="block text-xs font-bold text-stone-500 mb-1">
                        HOSTEL / DELIVERY AREA
                    </label>

                    <select
                        className="field"
                        value={hostel}
                        onChange={e => setHostel(e.target.value)}
                    >
                        <option>All hostels</option>

                        {hostels.map(h => (
                            <option key={h}>{h}</option>
                        ))}
                    </select>
                </div>

                {(delivery || owner) && (
                    <div>
                        <label className="block text-xs font-bold text-stone-500 mb-1">
                            PICKUP POINT
                        </label>

                        <select
                            className="field"
                            value={point || 'All pickup points'}
                            onChange={e => setPoint(e.target.value)}
                        >
                            <option>All pickup points</option>

                            {points.map(p => (
                                <option key={p}>{p}</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div className="grid sm:grid-cols-3 gap-3 mb-4">

                <Stat
                    label="Orders in view"
                    value={visibleOrders.length}
                    icon={Package}
                />

                <Stat
                    label="Delivery groups"
                    value={keys.length}
                    sub="Hostel + pickup point"
                    icon={Layers}
                />

                <Stat
                    label="Meals to fulfil"
                    value={visibleOrders.reduce(
                        (n, o) => n + Number(o.qty || 1),
                        0
                    )}
                    icon={Utensils}
                />
            </div>

            {keys.length === 0 ? (
                <Empty
                    title="No batches for this selection"
                    desc="Orders will be grouped here when available."
                />
            ) : (
                <div className="space-y-3">

                    {keys.map((key, i) => {
                        const [h, p] = key.split('|');
                        const group = grouped[key];

                        return (
                            <div
                                key={key}
                                className="bg-white border border-stone-200 rounded-2xl p-4"
                            >

                                <div className="flex flex-wrap justify-between gap-2">

                                    <div>
                                        <div className="font-extrabold">
                                            {h}
                                        </div>

                                        <div className="text-xs text-stone-500 mt-1">
                                            <MapPin size={12} className="inline mr-1" />
                                            {p}
                                        </div>
                                    </div>

                                    <span className="pill bg-orange-100 text-orange-700">
                                        {group.length} orders · {' '}
                                        {group.reduce(
                                            (n, o) => n + Number(o.qty || 1),
                                            0
                                        )} meals
                                    </span>
                                </div>

                                <div className="mt-3 divide-y divide-stone-100">

                                    {group.map(o => (
                                        <div
                                            key={o._id}
                                            className="py-2 flex flex-wrap items-center justify-between gap-2 text-sm"
                                        >

                                            <div>
                                                <b>{o.meal}</b>

                                                <div className="text-xs text-stone-500">
                                                    {o.restaurantName} · {o.studentName} · {o._id}
                                                </div>
                                            </div>

                                            <span className={`pill ${statusStyle(o.status)}`}>
                                                {o.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {delivery && (
                                    <div className="mt-3 flex flex-wrap gap-2">

                                        <button
                                            onClick={() =>
                                                group
                                                    .filter(o => o.status === 'ready')
                                                    .forEach(o => onUpdate(o._id, 'out'))
                                            }
                                            className="btn btn-primary text-xs"
                                        >
                                            Dispatch ready meals
                                        </button>

                                        <button
                                            onClick={() =>
                                                group
                                                    .filter(o => o.status === 'out')
                                                    .forEach(o => onUpdate(o._id, 'delivered'))
                                            }
                                            className="btn btn-muted text-xs"
                                        >
                                            Complete delivered batch
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="mt-4 rounded-xl bg-blue-50 text-blue-800 p-3 text-xs leading-5">
                Orders are grouped by their actual hostel and pickup-point values. Delivery assignment and route optimisation are not currently implemented.
            </div>
        </>
    );
}


/* --------------------------------------------------
   ADMIN DASHBOARD
-------------------------------------------------- */

function AdminApp({
    page,
    setPage,
    restaurants,
    setRestaurants,
    orders,
    notify
}) {
    const [filter, setFilter] = useState('pending');
    const [hostel, setHostel] = useState('All hostels');

    const pending = restaurants.filter(
        r => r.status === 'pending'
    );

    const decide = async (id, status) => {
        try {
            await approveRestaurant(id, status);

            setRestaurants(previous =>
                previous.map(r =>
                    String(r._id) === String(id)
                        ? { ...r, status }
                        : r
                )
            );

            notify(
                status === 'approved'
                    ? 'Restaurant approved'
                    : 'Restaurant declined'
            );

        } catch (error) {
            notify(error.message);
        }
    };

    /* RESTAURANT APPROVALS */

    if (page === 'approvals') {
        return (
            <>
                <SectionHead
                    title="Restaurant approvals"
                    sub="Review registrations before they become visible to students."
                    action={
                        <span className="pill bg-amber-100 text-amber-800">
                            {pending.length} pending
                        </span>
                    }
                />

                <div className="space-y-3">

                    {restaurants.length ? restaurants.map(r => (
                        <div
                            key={r._id}
                            className="bg-white border border-stone-200 rounded-2xl p-4"
                        >

                            <div className="flex justify-between gap-3">

                                <div>
                                    <div className="font-extrabold">
                                        {r.name}
                                    </div>

                                    <div className="text-xs text-stone-500 mt-1">
                                        {r.cuisine} · {r.area}
                                    </div>

                                    <div className="text-xs text-stone-500 mt-1">
                                        Applicant: {r.ownerName}
                                    </div>
                                </div>

                                <span className={`pill h-fit ${statusStyle(r.status)}`}>
                                    {r.status}
                                </span>
                            </div>

                            {r.status === 'pending' && (
                                <div className="flex gap-2 mt-4">

                                    <button
                                        onClick={() => decide(r._id, 'approved')}
                                        className="btn btn-primary text-sm"
                                    >
                                        Approve restaurant
                                    </button>

                                    <button
                                        onClick={() => decide(r._id, 'declined')}
                                        className="btn btn-outline text-sm"
                                    >
                                        Decline
                                    </button>
                                </div>
                            )}
                        </div>
                    )) : (
                        <Empty
                            title="No restaurant registrations"
                            desc="New restaurant applications will appear here."
                        />
                    )}
                </div>
            </>
        );
    }

    /* ORDER MONITORING */

    if (page === 'orders') {
        const filteredOrders = orders.filter(
            o => filter === 'all' || o.status === 'pending'
        );

        return (
            <>
                <SectionHead
                    title="Order monitoring"
                    sub="Orders across participating restaurants."
                />

                <div className="flex gap-2 mb-4">

                    {['pending', 'all'].map(f => (
                        <button
                            onClick={() => setFilter(f)}
                            className={`btn text-sm ${
                                filter === f
                                    ? 'btn-primary'
                                    : 'btn-muted'
                            }`}
                            key={f}
                        >
                            {f === 'all' ? 'All orders' : 'Pending'}
                        </button>
                    ))}
                </div>

                <div className="space-y-3">

                    {filteredOrders.length ? (
                        filteredOrders.map(o => (
                            <OrderCard
                                key={o._id}
                                o={o}
                            />
                        ))
                    ) : (
                        <Empty
                            title="No orders found"
                            desc="Orders will appear here when students place them."
                        />
                    )}
                </div>
            </>
        );
    }

    /* CAMPUS BATCHES */

    if (page === 'batches') {
        return (
            <BatchBoard
                orders={orders}
                title="Campus-wide group delivery"
                subtitle="Operational overview of hostel-wise pooled demand."
                hostel={hostel}
                setHostel={setHostel}
            />
        );
    }

    /* ADMIN OVERVIEW */

    return (
        <>
            <div className="grid sm:grid-cols-4 gap-3">

                <Stat
                    label="Restaurants"
                    value={restaurants.length}
                    sub="Registered outlets"
                    icon={Store}
                />

                <Stat
                    label="Awaiting approval"
                    value={pending.length}
                    sub="Need admin review"
                    icon={Clock}
                />

                <Stat
                    label="Total orders"
                    value={orders.length}
                    sub="Database orders"
                    icon={Package}
                />

                <Stat
                    label="Delivery batches"
                    value={new Set(
                        orders.map(o => `${o.hostel}|${o.point}`)
                    ).size}
                    sub="Hostel + pickup point"
                    icon={Layers}
                />
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-5">

                <button
                    onClick={() => setPage('approvals')}
                    className="text-left bg-white border border-stone-200 rounded-2xl p-5"
                >
                    <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl grid place-items-center">
                        <ShieldCheck />
                    </div>

                    <h3 className="font-extrabold mt-3">
                        Review restaurants
                    </h3>

                    <p className="text-sm text-stone-500 mt-1">
                        Approve or decline new food provider applications.
                    </p>
                </button>

                <button
                    onClick={() => setPage('batches')}
                    className="text-left bg-white border border-stone-200 rounded-2xl p-5"
                >
                    <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl grid place-items-center">
                        <Layers />
                    </div>

                    <h3 className="font-extrabold mt-3">
                        Monitor group delivery
                    </h3>

                    <p className="text-sm text-stone-500 mt-1">
                        Inspect consolidated campus demand by hostel.
                    </p>
                </button>
            </div>

            <div className="mt-5">

                <SectionHead title="Restaurant directory" />

                <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">

                    {restaurants.length ? restaurants.map(r => (
                        <div
                            key={r._id}
                            className="p-4 border-b last:border-0 flex justify-between gap-3"
                        >

                            <div>
                                <div className="font-bold text-sm">
                                    {r.name}
                                </div>

                                <div className="text-xs text-stone-500">
                                    {r.cuisine} · {r.area}
                                </div>
                            </div>

                            <span className={`pill h-fit ${statusStyle(r.status)}`}>
                                {r.status}
                            </span>
                        </div>
                    )) : (
                        <div className="p-5 text-sm text-stone-500">
                            No restaurants registered yet.
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default App;