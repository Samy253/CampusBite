import React, { useEffect, useMemo, useState } from 'react';
import { loginUser, registerUser } from './api';

import {
    Utensils,
    MapPin,
    ChevronDown,
    ChevronRight,
    Clock,
    CheckCircle2,
    Package,
    Truck,
    ShieldCheck,
    Store,
    Users,
    Wallet,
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
    Search,
    Check,
    AlertCircle,
    Leaf,
    Moon,
    Zap,
    Settings,
    RefreshCw,
    X
} from 'lucide-react';

const seedRestaurants = [
    {
        id: 'r1',
        name: 'The Campus Kitchen',
        owner: 'Ananya Das',
        cuisine: 'North Indian · Thali',
        area: 'NIT Silchar Market',
        status: 'approved',
        rating: 4.6,
        eta: '20–25 min',
        items: [
            {
                id: 'm1',
                name: 'Everyday Veg Thali',
                desc: 'Dal, seasonal sabzi, rice, 4 rotis and salad',
                price: 79,
                tag: 'Student favourite',
                emoji: '🍛'
            },
            {
                id: 'm2',
                name: 'Egg Curry Meal',
                desc: 'Egg curry, rice, dal and salad',
                price: 99,
                emoji: '🥚'
            },
            {
                id: 'm3',
                name: 'Paneer Meal',
                desc: 'Paneer masala, rice, dal and 3 rotis',
                price: 119,
                emoji: '🥘'
            }
        ]
    },
    {
        id: 'r2',
        name: 'Bamboo Bites',
        owner: 'Rahul Sharma',
        cuisine: 'Chinese · Snacks',
        area: 'Silchar Town',
        status: 'approved',
        rating: 4.4,
        eta: '25–30 min',
        items: [
            {
                id: 'm4',
                name: 'Veg Fried Rice',
                desc: 'Wok-tossed rice with vegetables',
                price: 89,
                emoji: '🍚'
            },
            {
                id: 'm5',
                name: 'Chicken Noodles',
                desc: 'Hakka noodles with chicken',
                price: 129,
                emoji: '🍜'
            },
            {
                id: 'm6',
                name: 'Chilli Potato',
                desc: 'Crispy potato tossed in chilli sauce',
                price: 79,
                emoji: '🥔'
            }
        ]
    },
    {
        id: 'r3',
        name: 'Morning Tiffin Co.',
        owner: 'Priya Paul',
        cuisine: 'Breakfast · South Indian',
        area: 'NIT Silchar Gate',
        status: 'pending',
        rating: 4.5,
        eta: '15–20 min',
        items: [
            {
                id: 'm7',
                name: 'Idli Sambar',
                desc: 'Four soft idlis with sambar and chutney',
                price: 55,
                emoji: '🥣'
            },
            {
                id: 'm8',
                name: 'Masala Dosa',
                desc: 'Crispy dosa with potato filling',
                price: 75,
                emoji: '🥞'
            }
        ]
    }
];

const initialOrders = [
    {
        id: 'CB2401',
        student: 'Aarav S.',
        hostel: 'Boys Hostel 1',
        point: 'Main entrance',
        restaurant: 'The Campus Kitchen',
        meal: 'Everyday Veg Thali',
        qty: 1,
        total: 79,
        status: 'accepted',
        kind: 'subscription',
        date: 'Today, 12:30 PM'
    },
    {
        id: 'CB2402',
        student: 'Diya R.',
        hostel: 'Boys Hostel 1',
        point: 'Main entrance',
        restaurant: 'The Campus Kitchen',
        meal: 'Egg Curry Meal',
        qty: 1,
        total: 99,
        status: 'accepted',
        kind: 'subscription',
        date: 'Today, 12:30 PM'
    },
    {
        id: 'CB2403',
        student: 'Ishita M.',
        hostel: 'Boys Hostel 2',
        point: 'Hostel gate',
        restaurant: 'The Campus Kitchen',
        meal: 'Everyday Veg Thali',
        qty: 1,
        total: 79,
        status: 'preparing',
        kind: 'subscription',
        date: 'Today, 12:30 PM'
    },
    {
        id: 'CB2404',
        student: 'Rohan K.',
        hostel: 'Boys Hostel 1',
        point: 'Main entrance',
        restaurant: 'The Campus Kitchen',
        meal: 'Paneer Meal',
        qty: 1,
        total: 119,
        status: 'accepted',
        kind: 'subscription',
        date: 'Today, 12:30 PM'
    },
    {
        id: 'CB2405',
        student: 'Meera D.',
        hostel: 'Girls Hostel 1',
        point: 'Common room',
        restaurant: 'Bamboo Bites',
        meal: 'Veg Fried Rice',
        qty: 1,
        total: 89,
        status: 'pending',
        kind: 'night',
        date: 'Today, 10:15 PM'
    }
];

// const demoUsers = {
//     student: {
//         name: 'Aarav Sharma',
//         email: 'aarav@student.nits.ac.in'
//     },
//     owner: {
//         name: 'Ananya Das',
//         email: 'ananya@campusbite.demo'
//     },
//     delivery: {
//         name: 'Rohit Kumar',
//         email: 'rohit@campusbite.demo'
//     },
//     admin: {
//         name: 'Campus Admin',
//         email: 'admin@campusbite.demo'
//     }
// };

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

const money = n => '₹' + Number(n).toLocaleString('en-IN');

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


function App() {
    const [user, setUser] = useState(
        () => JSON.parse(localStorage.getItem('cb_user') || 'null')
    );

    const [role, setRole] = useState(
        () => JSON.parse(localStorage.getItem('cb_user') || 'null')?.role || 'student'
    );

    const [restaurants, setRestaurants] = useState(
        () => JSON.parse(localStorage.getItem('cb_restaurants') || 'null') || seedRestaurants
    );

    const [orders, setOrders] = useState(
        () => JSON.parse(localStorage.getItem('cb_orders') || 'null') || initialOrders
    );

    const [subscription, setSubscription] = useState(
        () => JSON.parse(localStorage.getItem('cb_subscription') || 'null')
    );

    const [page, setPage] = useState('home');
    const [toast, setToast] = useState('');
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('cb_restaurants', JSON.stringify(restaurants));
    }, [restaurants]);

    useEffect(() => {
        localStorage.setItem('cb_orders', JSON.stringify(orders));
    }, [orders]);

    useEffect(() => {
        localStorage.setItem('cb_subscription', JSON.stringify(subscription));
    }, [subscription]);

    useEffect(() => {
        if (user) {
            localStorage.setItem('cb_user', JSON.stringify(user));
            localStorage.setItem('cb_role', role);
        }
    }, [user, role]);

    const notify = m => {
        setToast(m);
        setTimeout(() => setToast(''), 2600);
    };

    const handleLogin = loggedInUser => {
        setUser(loggedInUser);
        setRole(loggedInUser.role);
        setPage(loggedInUser.role === 'student' ? 'home' : 'dashboard');
        setMobileOpen(false);
        notify(`Signed in as ${loggedInUser.role}`);
    };

    const logout = () => {
        setUser(null);
        setRole('student');

        localStorage.removeItem('cb_user');
        localStorage.removeItem('cb_role');
        localStorage.removeItem('cb_token');

        setPage('home');
        notify('Logged out successfully');
    };

    const approved = restaurants.filter(r => r.status === 'approved');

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

    const title = navItems.find(n => n[0] === page)?.[1] || 'CampusBite';

    return (
        <div className="app-shell">
            <header className="mobile-nav">
                <div className="page-wrap px-4 md:px-7 h-[68px] flex items-center justify-between gap-3">
                    <button
                        onClick={() => setPage(role === 'student' ? 'home' : 'dashboard')}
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
                        {navItems.map(([id, label, Icon]) => (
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

                        <button
                            onClick={logout}
                            title="Sign out"
                            className="p-2 rounded-xl bg-stone-100 text-stone-600"
                        >
                            <LogOut size={17} />
                        </button>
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
                            NIT Silchar · Demo campus
                        </div>
                        <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-1">
                            {title}
                        </h1>
                    </div>

                    
                </div>

                {!user ? (
                    <Login onLogin={handleLogin} />
                ) : (
                    <>
                        {role === 'student' && (
                            <StudentApp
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
                                setPage={setPage}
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
                                setOrders={setOrders}
                                notify={notify}
                            />
                        )}
                    </>
                )}
            </main>

            <footer className="page-wrap px-4 md:px-7 pb-8 pt-3 text-xs text-stone-400 flex flex-wrap justify-between gap-2">
                <span>CampusBite · Hackathon prototype for NIT Silchar</span>
                <span>Demo data · No real payments or Swiggy operations</span>
            </footer>

            {toast && (
                <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold">
                    {toast}
                </div>
            )}
        </div>
    );
}





function Login({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                await registerUser(form);
            }

            const data = await loginUser({
                email: form.email,
                password: form.password,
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
                        <p className="text-red-600 text-sm">{error}</p>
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
                            : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}


function SectionHead({ title, sub, action }) {
    return (
        <div className="flex items-end justify-between gap-3 mb-4">
            <div>
                <h2 className="font-extrabold text-xl">{title}</h2>
                {sub && (
                    <p className="text-sm text-stone-500 mt-1">{sub}</p>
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

            <div className="text-2xl font-black mt-2">{value}</div>

            {sub && (
                <div className="text-xs text-stone-500 mt-1">{sub}</div>
            )}
        </div>
    );
}


/* --------------------------------------------------
   STUDENT DASHBOARD
-------------------------------------------------- */

function StudentApp({
    page,
    setPage,
    restaurants,
    subscription,
    setSubscription,
    orders,
    setOrders,
    notify
}) {
    const [hostel, setHostel] = useState(subscription?.hostel || hostels[0]);
    const [point, setPoint] = useState(subscription?.point || points[0]);
    const [duration, setDuration] = useState('weekly');
    const [meal, setMeal] = useState('lunch');
    const [chosen, setChosen] = useState(null);
    const [qty, setQty] = useState(1);
    const [showCheckout, setShowCheckout] = useState(false);
    const [search, setSearch] = useState('');

    const prices = {
        daily: 1,
        weekly: 6,
        monthly: 24
    };

    const myOrders = orders.filter(o => o.student === 'Aarav S.');

    const startOrder = (item, restaurant, kind = 'subscription') => {
        setChosen({ item, restaurant, kind });
        setQty(1);
        setShowCheckout(true);
    };

    const confirm = () => {
        if (!chosen) return;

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

        const o = {
            id: 'CB' + Math.floor(1000 + Math.random() * 8999),
            student: 'Aarav S.',
            hostel,
            point,
            restaurant: chosen.restaurant.name,
            meal: chosen.item.name,
            qty,
            total: chosen.item.price * qty * (
                { daily: 1, weekly: 6, monthly: 24 }[duration] || 1
            ),
            status: 'pending',
            kind: chosen.kind,
            date: 'Today, ' + (
                chosen.kind === 'night' ? '10:30 PM' : '12:30 PM'
            )
        };

        setOrders(p => [o, ...p]);
        setShowCheckout(false);
        setPage('subscription');
        notify('Order sent to restaurant for confirmation');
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
                            Skip the daily scramble. Choose your meals, set your hostel pickup point and let CampusBite take care of the rest.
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
                        title="Daily subscriptions"
                        desc="Plan breakfast, lunch or dinner."
                        onClick={() => setPage('subscribe')}
                    />

                    <Feature
                        icon={Moon}
                        title="Night mode"
                        desc="Late-night snacks, when you need them."
                        onClick={() => setPage('night')}
                    />

                    <Feature
                        icon={Zap}
                        title="Campus Express"
                        desc="Quick bites without a subscription."
                        onClick={() => setPage('express')}
                    />
                </div>

                <div className="grid md:grid-cols-2 gap-5 mt-7">
                    <div>
                        <SectionHead
                            title="Popular on campus"
                            sub="A few student favourites"
                        />

                        <div className="space-y-3">
                            {restaurants.slice(0, 2).map(r => (
                                <RestaurantCard
                                    key={r.id}
                                    r={r}
                                    onClick={() => setPage('subscribe')}
                                />
                            ))}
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
                                Your selected location is shared with the restaurant and delivery partner for fulfilment.
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    }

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
                                    <div className="font-extrabold">{p.name}</div>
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
                                        meal === v ? 'btn-primary' : 'btn-muted'
                                    }`}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-3">
                            {restaurants
                                .filter(r =>
                                    r.name.toLowerCase().includes(search.toLowerCase()) ||
                                    r.cuisine.toLowerCase().includes(search.toLowerCase())
                                )
                                .map(r => (
                                    <div
                                        key={r.id}
                                        className="bg-white rounded-2xl border border-stone-200 p-4"
                                    >
                                        <div className="flex justify-between gap-3">
                                            <div>
                                                <div className="font-extrabold">
                                                    {r.name}
                                                </div>
                                                <div className="text-xs text-stone-500 mt-1">
                                                    {r.cuisine} · ★ {r.rating} · {r.eta}
                                                </div>
                                            </div>

                                            <span className="pill bg-emerald-50 text-emerald-700 h-fit">
                                                Open for plans
                                            </span>
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-2 mt-4">
                                            {r.items.map(item => (
                                                <div
                                                    key={item.id}
                                                    className="rounded-xl bg-stone-50 p-3 flex items-center gap-3"
                                                >
                                                    <span className="text-3xl">
                                                        {item.emoji}
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="text-sm font-bold">
                                                            {item.name}
                                                        </div>
                                                        <div className="text-[11px] text-stone-500 line-clamp-2">
                                                            {item.desc}
                                                        </div>
                                                        <div className="font-extrabold text-sm mt-1">
                                                            {money(item.price)}{' '}
                                                            <span className="text-[10px] font-normal text-stone-400">
                                                                / meal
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
                                    </div>
                                ))}
                        </div>
                    </div>

                    <aside className="bg-white border border-stone-200 rounded-2xl p-4 h-fit">
                        <h3 className="font-extrabold">Delivery details</h3>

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
                            Your order is confirmed only after the restaurant accepts it. If declined, the demo payment is automatically marked as refunded.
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
                    />
                )}
            </>
        );
    }

    if (page === 'subscription') {
        return (
            <>
                <div className="grid sm:grid-cols-3 gap-3">
                    <Stat
                        label="Active plan"
                        value={subscription?.active ? 'Weekly' : '—'}
                        sub={subscription?.active ? 'Meal subscription' : 'No active plan yet'}
                        icon={CalendarDays}
                    />

                    <Stat
                        label="Orders placed"
                        value={myOrders.length}
                        sub="Across your demo account"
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
                                    <div className="font-extrabold">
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
                                        notify('Subscription cancelled. No future meals will be scheduled.');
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
                                <OrderCard key={o.id} o={o} student />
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

    if (page === 'night' || page === 'express') {
        const night = page === 'night';

        const items = restaurants
            .flatMap(r => r.items.map(i => ({ item: i, restaurant: r })))
            .filter(x =>
                night
                    ? ['m4', 'm5', 'm6', 'm2'].includes(x.item.id)
                    : ['m1', 'm3', 'm7', 'm8'].includes(x.item.id)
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
                            ? 'A small menu from participating campus outlets.'
                            : 'Ready-to-serve favourites with a quick campus handoff.'
                        }
                    </p>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {items.map(({ item, restaurant }) => (
                        <div
                            key={item.id}
                            className="bg-white border border-stone-200 rounded-2xl p-4"
                        >
                            <div className="h-28 rounded-xl bg-orange-50 grid place-items-center text-6xl">
                                {item.emoji}
                            </div>

                            <div className="font-extrabold mt-3">
                                {item.name}
                            </div>

                            <div className="text-xs text-stone-500 mt-1">
                                {restaurant.name} · {restaurant.eta}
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


function Feature({ icon: Icon, title, desc, onClick }) {
    return (
        <button
            onClick={onClick}
            className="text-left bg-white border border-stone-200 rounded-2xl p-4 hover:border-orange-300"
        >
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 grid place-items-center">
                <Icon size={18} />
            </div>

            <div className="font-extrabold mt-3">{title}</div>

            <div className="text-xs text-stone-500 mt-1">{desc}</div>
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
                <div className="font-extrabold">{r.name}</div>
                <div className="text-xs text-stone-500 mt-1">
                    {r.cuisine} · ★ {r.rating}
                </div>
            </div>

            <ChevronRight size={18} className="text-stone-400" />
        </button>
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
    onConfirm
}) {
    if (!chosen) return null;

    const count = {
        daily: 1,
        weekly: 6,
        monthly: 24
    }[duration] || 1;

    const total = chosen.item.price * qty * count;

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
                        {chosen.item.emoji}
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

                <div className="text-sm text-stone-500 mt-3">
                    Plan: <b className="capitalize text-stone-800">{duration}</b>
                    {' · '}{count} scheduled meals
                </div>

                <div className="text-sm text-stone-500 mt-1">
                    Drop: <b className="text-stone-800">{hostel}, {point}</b>
                </div>

                <div className="border-t mt-4 pt-4 flex justify-between font-black">
                    <span>Demo total</span>
                    <span>{money(total)}</span>
                </div>

                <p className="text-[11px] text-stone-500 mt-2">
                    Payment is simulated. The restaurant must accept your order before it is confirmed.
                </p>

                <button
                    onClick={onConfirm}
                    className="btn btn-primary w-full mt-4"
                >
                    Place order · {money(total)}
                </button>
            </div>
        </div>
    );
}


function OrderCard({ o, student = false }) {
    return (
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
            <div className="flex justify-between gap-3">
                <div>
                    <div className="font-extrabold">{o.meal}</div>

                    <div className="text-xs text-stone-500 mt-1">
                        {o.id} · {o.restaurant}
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
                    Refund initiated · Demo payment reversed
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


function Empty({ title, desc }) {
    return (
        <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center">
            <div className="text-4xl mb-3">🍽️</div>
            <div className="font-extrabold">{title}</div>
            <div className="text-sm text-stone-500 mt-1">{desc}</div>
        </div>
    );
}


/* --------------------------------------------------
   RESTAURANT OWNER DASHBOARD
-------------------------------------------------- */

function OwnerApp({
    page,
    setPage,
    restaurants,
    setRestaurants,
    orders,
    setOrders,
    notify
}) {
    const mine = restaurants.find(r => r.owner === 'Ananya Das') || restaurants[0];

    const incoming = orders.filter(o => o.restaurant === mine.name);

    const [form, setForm] = useState({
        name: '',
        cuisine: '',
        area: 'NIT Silchar',
        phone: ''
    });

    const [menuName, setMenuName] = useState('');
    const [menuPrice, setMenuPrice] = useState('');
    const [hostel, setHostel] = useState('All hostels');
    const [point, setPoint] = useState('All pickup points');

    const update = (id, status) => {
        setOrders(p =>
            p.map(o => o.id === id ? { ...o, status } : o)
        );

        notify(
            status === 'declined'
                ? 'Order declined · demo refund initiated'
                : `Order ${status}`
        );
    };

    if (page === 'restaurant') {
        return (
            <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-white border border-stone-200 rounded-2xl p-5">
                    <SectionHead
                        title="Restaurant profile"
                        sub="Your current demo restaurant"
                    />

                    <div className="text-4xl">🍲</div>

                    <h3 className="font-black text-xl mt-3">
                        {mine.name}
                    </h3>

                    <p className="text-sm text-stone-500 mt-1">
                        {mine.cuisine} · {mine.area}
                    </p>

                    <span className={`pill inline-block mt-3 ${statusStyle(mine.status)}`}>
                        {mine.status}
                    </span>

                    <div className="mt-4 text-xs text-stone-500">
                        Restaurant profile is visible to students only after admin approval.
                    </div>
                </div>

                <div className="bg-white border border-stone-200 rounded-2xl p-5">
                    <SectionHead
                        title="Register another outlet"
                        sub="New registrations require admin approval."
                    />

                    <div className="space-y-3">
                        <input
                            className="field"
                            placeholder="Restaurant name"
                            value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })}
                        />

                        <input
                            className="field"
                            placeholder="Cuisine / food category"
                            value={form.cuisine}
                            onChange={e => setForm({ ...form, cuisine: e.target.value })}
                        />

                        <input
                            className="field"
                            placeholder="Location / area"
                            value={form.area}
                            onChange={e => setForm({ ...form, area: e.target.value })}
                        />

                        <input
                            className="field"
                            placeholder="Contact number"
                            value={form.phone}
                            onChange={e => setForm({ ...form, phone: e.target.value })}
                        />

                        <button
                            className="btn btn-primary w-full"
                            onClick={() => {
                                if (!form.name || !form.cuisine) {
                                    notify('Enter restaurant name and cuisine');
                                    return;
                                }

                                setRestaurants(p => [
                                    ...p,
                                    {
                                        id: 'r' + Date.now(),
                                        name: form.name,
                                        owner: 'Ananya Das',
                                        cuisine: form.cuisine,
                                        area: form.area,
                                        status: 'pending',
                                        rating: 0,
                                        eta: '20–30 min',
                                        items: []
                                    }
                                ]);

                                setForm({
                                    name: '',
                                    cuisine: '',
                                    area: 'NIT Silchar',
                                    phone: ''
                                });

                                notify('Registration submitted for admin approval');
                            }}
                        >
                            Submit for approval
                        </button>
                    </div>
                </div>

                <div className="md:col-span-2 bg-white border border-stone-200 rounded-2xl p-5">
                    <SectionHead
                        title="Menu management"
                        sub="Add an item to your current restaurant."
                    />

                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            className="field"
                            placeholder="Meal / item name"
                            value={menuName}
                            onChange={e => setMenuName(e.target.value)}
                        />

                        <input
                            className="field sm:max-w-32"
                            placeholder="Price ₹"
                            type="number"
                            value={menuPrice}
                            onChange={e => setMenuPrice(e.target.value)}
                        />

                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                if (!menuName || !menuPrice) return;

                                setRestaurants(p =>
                                    p.map(r =>
                                        r.id === mine.id
                                            ? {
                                                ...r,
                                                items: [
                                                    ...r.items,
                                                    {
                                                        id: 'm' + Date.now(),
                                                        name: menuName,
                                                        desc: 'Freshly prepared · demo menu item',
                                                        price: Number(menuPrice),
                                                        emoji: '🍱'
                                                    }
                                                ]
                                            }
                                            : r
                                    )
                                );

                                setMenuName('');
                                setMenuPrice('');
                                notify('Menu item added');
                            }}
                        >
                            Add item
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (page === 'orders') {
        return (
            <>
                <SectionHead
                    title="Incoming orders"
                    sub="Accept or decline each student order. Declines trigger a simulated refund."
                />

                <div className="space-y-3">
                    {incoming.length ? (
                        incoming.map(o => (
                            <div
                                key={o.id}
                                className="bg-white border border-stone-200 rounded-2xl p-4"
                            >
                                <OrderCard o={o} />

                                {o.status === 'pending' && (
                                    <div className="flex gap-2 mt-3">
                                        <button
                                            onClick={() => update(o.id, 'accepted')}
                                            className="btn btn-primary text-sm"
                                        >
                                            Accept order
                                        </button>

                                        <button
                                            onClick={() => update(o.id, 'declined')}
                                            className="btn btn-outline text-sm"
                                        >
                                            Decline & refund
                                        </button>
                                    </div>
                                )}

                                {o.status === 'accepted' && (
                                    <button
                                        onClick={() => update(o.id, 'preparing')}
                                        className="btn btn-muted text-sm mt-3"
                                    >
                                        Mark preparing
                                    </button>
                                )}

                                {o.status === 'preparing' && (
                                    <button
                                        onClick={() => update(o.id, 'ready')}
                                        className="btn btn-primary text-sm mt-3"
                                    >
                                        Mark ready for pickup
                                    </button>
                                )}
                            </div>
                        ))
                    ) : (
                        <Empty
                            title="No incoming orders"
                            desc="New student orders will appear here."
                        />
                    )}
                </div>
            </>
        );
    }

    if (page === 'batches') {
        return (
            <BatchBoard
                orders={incoming}
                title="Restaurant batch view"
                subtitle="Choose a hostel or pickup point to see consolidated meal demand."
                hostel={hostel}
                setHostel={setHostel}
                point={point}
                setPoint={setPoint}
                owner
            />
        );
    }

    const pending = restaurants.filter(
        r => r.owner === 'Ananya Das' && r.status === 'pending'
    ).length;

    return (
        <>
            <div className="grid sm:grid-cols-3 gap-3">
                <Stat
                    label="Orders received"
                    value={incoming.length}
                    sub="Across your outlet"
                    icon={ClipboardList}
                />

                <Stat
                    label="Awaiting response"
                    value={incoming.filter(o => o.status === 'pending').length}
                    sub="Need your confirmation"
                    icon={Clock}
                />

                <Stat
                    label="Ready for pickup"
                    value={incoming.filter(o => o.status === 'ready').length}
                    sub="Can be grouped for delivery"
                    icon={Package}
                />
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-5">
                <button
                    onClick={() => setPage('orders')}
                    className="text-left bg-white border border-stone-200 rounded-2xl p-5"
                >
                    <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl grid place-items-center">
                        <ClipboardList />
                    </div>

                    <h3 className="font-extrabold mt-3">Manage orders</h3>

                    <p className="text-sm text-stone-500 mt-1">
                        Accept, decline, prepare and mark meals ready.
                    </p>
                </button>

                <button
                    onClick={() => setPage('batches')}
                    className="text-left bg-white border border-stone-200 rounded-2xl p-5"
                >
                    <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl grid place-items-center">
                        <Layers />
                    </div>

                    <h3 className="font-extrabold mt-3">View group demand</h3>

                    <p className="text-sm text-stone-500 mt-1">
                        See consolidated orders by hostel and pickup point.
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

                {pending > 0 && (
                    <p className="text-xs text-amber-700 mt-3">
                        You have a restaurant registration awaiting admin review.
                    </p>
                )}
            </div>
        </>
    );
}


/* --------------------------------------------------
   DELIVERY PARTNER DASHBOARD
-------------------------------------------------- */

function DeliveryApp({ page, setPage, orders, setOrders, notify }) {
    const [hostel, setHostel] = useState('All hostels');
    const [point, setPoint] = useState('All pickup points');

    const available = orders.filter(o =>
        ['accepted', 'preparing', 'ready', 'out'].includes(o.status)
    );

    const filtered = available.filter(o =>
        (hostel === 'All hostels' || o.hostel === hostel) &&
        (point === 'All pickup points' || o.point === point)
    );

    const update = (id, status) => {
        setOrders(p =>
            p.map(o => o.id === id ? { ...o, status } : o)
        );

        notify(
            status === 'delivered'
                ? 'Delivery completed'
                : 'Batch status updated'
        );
    };

    if (page === 'orders') {
        return (
            <>
                <SectionHead
                    title="My deliveries"
                    sub="Orders assigned to your demo delivery route."
                />

                <div className="space-y-3">
                    {filtered.map(o => (
                        <div
                            key={o.id}
                            className="bg-white border border-stone-200 rounded-2xl p-4"
                        >
                            <OrderCard o={o} />

                            {o.status === 'ready' && (
                                <button
                                    onClick={() => update(o.id, 'out')}
                                    className="btn btn-primary text-sm mt-3"
                                >
                                    Pick up & start delivery
                                </button>
                            )}

                            {o.status === 'out' && (
                                <button
                                    onClick={() => update(o.id, 'delivered')}
                                    className="btn btn-primary text-sm mt-3"
                                >
                                    Mark delivered
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </>
        );
    }

    if (page === 'batches') {
        return (
            <BatchBoard
                orders={filtered}
                title="Delivery batches"
                subtitle="Select a hostel or pickup point to inspect grouped orders."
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
                    sub="Completed demo deliveries"
                    icon={CheckCircle2}
                />
            </div>

            <div className="mt-5">
                <BatchBoard
                    orders={filtered}
                    title="Today's delivery overview"
                    subtitle="Grouped by hostel for fewer, more efficient trips."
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

    const grouped = visibleOrders.reduce((a, o) => {
        const k = o.hostel + '|' + o.point;
        (a[k] ??= []).push(o);
        return a;
    }, {});

    const keys = Object.keys(grouped);

    return (
        <>
            <SectionHead title={title} sub={subtitle} />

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
                    value={visibleOrders.reduce((n, o) => n + o.qty, 0)}
                    icon={Utensils}
                />
            </div>

            {keys.length === 0 ? (
                <Empty
                    title="No batches for this selection"
                    desc="Try another hostel or pickup point."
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
                                        <div className="font-extrabold">{h}</div>

                                        <div className="text-xs text-stone-500 mt-1">
                                            <MapPin size={12} className="inline mr-1" />
                                            {p} · Batch {String(i + 1).padStart(2, '0')}
                                        </div>
                                    </div>

                                    <span className="pill bg-orange-100 text-orange-700">
                                        {group.length} orders · {group.reduce((n, o) => n + o.qty, 0)} meals
                                    </span>
                                </div>

                                <div className="mt-3 divide-y divide-stone-100">
                                    {group.map(o => (
                                        <div
                                            key={o.id}
                                            className="py-2 flex flex-wrap items-center justify-between gap-2 text-sm"
                                        >
                                            <div>
                                                <b>{o.meal}</b>

                                                <div className="text-xs text-stone-500">
                                                    {o.restaurant} · {o.student} · {o.id}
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
                                                    .forEach(o => onUpdate(o.id, 'out'))
                                            }
                                            className="btn btn-primary text-xs"
                                        >
                                            Dispatch ready meals
                                        </button>

                                        <button
                                            onClick={() =>
                                                group
                                                    .filter(o => o.status === 'out')
                                                    .forEach(o => onUpdate(o.id, 'delivered'))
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
                <b>Prototype simulation:</b> Batch grouping is calculated from demo orders by hostel and pickup point. Delivery partner assignment and route optimisation are illustrative, not live Swiggy operations.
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
    setOrders,
    notify
}) {
    const [filter, setFilter] = useState('pending');
    const [hostel, setHostel] = useState('All hostels');

    const pending = restaurants.filter(r => r.status === 'pending');

    const decide = (id, status) => {
        setRestaurants(p =>
            p.map(r => r.id === id ? { ...r, status } : r)
        );

        notify(
            status === 'approved'
                ? 'Restaurant approved and listed for students'
                : 'Restaurant registration declined'
        );
    };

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
                    {restaurants.map(r => (
                        <div
                            key={r.id}
                            className="bg-white border border-stone-200 rounded-2xl p-4"
                        >
                            <div className="flex justify-between gap-3">
                                <div>
                                    <div className="font-extrabold">{r.name}</div>

                                    <div className="text-xs text-stone-500 mt-1">
                                        {r.cuisine} · {r.area}
                                    </div>

                                    <div className="text-xs text-stone-500 mt-1">
                                        Applicant: {r.owner}
                                    </div>
                                </div>

                                <span className={`pill h-fit ${statusStyle(r.status)}`}>
                                    {r.status}
                                </span>
                            </div>

                            {r.status === 'pending' && (
                                <div className="flex gap-2 mt-4">
                                    <button
                                        onClick={() => decide(r.id, 'approved')}
                                        className="btn btn-primary text-sm"
                                    >
                                        Approve restaurant
                                    </button>

                                    <button
                                        onClick={() => decide(r.id, 'declined')}
                                        className="btn btn-outline text-sm"
                                    >
                                        Decline
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </>
        );
    }

    if (page === 'orders') {
        return (
            <>
                <SectionHead
                    title="Order monitoring"
                    sub="All demo orders across participating restaurants."
                />

                <div className="flex gap-2 mb-4">
                    {['pending', 'all'].map(f => (
                        <button
                            onClick={() => setFilter(f)}
                            className={`btn text-sm ${
                                filter === f ? 'btn-primary' : 'btn-muted'
                            }`}
                            key={f}
                        >
                            {f === 'all' ? 'All orders' : 'Pending'}
                        </button>
                    ))}
                </div>

                <div className="space-y-3">
                    {orders
                        .filter(o => filter === 'all' || o.status === 'pending')
                        .map(o => (
                            <OrderCard key={o.id} o={o} />
                        ))}
                </div>
            </>
        );
    }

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
                    sub="Demo transactions"
                    icon={Package}
                />

                <Stat
                    label="Delivery batches"
                    value={new Set(orders.map(o => o.hostel + '|' + o.point)).size}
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
                    {restaurants.map(r => (
                        <div
                            key={r.id}
                            className="p-4 border-b last:border-0 flex justify-between gap-3"
                        >
                            <div>
                                <div className="font-bold text-sm">{r.name}</div>

                                <div className="text-xs text-stone-500">
                                    {r.cuisine} · {r.area}
                                </div>
                            </div>

                            <span className={`pill h-fit ${statusStyle(r.status)}`}>
                                {r.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default App;