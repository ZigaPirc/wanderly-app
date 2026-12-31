import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Compass, Home, Sparkles, Briefcase, Wallet, Plane, Users, Wrench, User,
  Search, MapPin, Calendar, DollarSign, Sun, Moon, Heart, Plus, Trash2,
  Edit3, Copy, Share2, Check, X, ChevronRight, ChevronDown, ChevronUp,
  Star, Clock, Globe, Shield, Phone, CloudSun, ArrowRightLeft, FileText,
  Luggage, BedDouble, Navigation, Filter, RefreshCw, AlertCircle, Bookmark,
  CheckCircle2, Menu, ExternalLink, Info, ThumbsUp, Send, Award, Eye, ArrowRight
} from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore, collection, doc, setDoc, addDoc, updateDoc, deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// ---------------------------------------------------------------------------
// 1. FIREBASE INITIALIZATION (Safe & Following Mandatory Rules)
// ---------------------------------------------------------------------------
let app = null;
let auth = null;
let db = null;
let firebaseEnabled = false;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'wanderly-default-app';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    firebaseEnabled = true;
  }
} catch (err) {
  console.warn('Firebase config not available; running in local session mode.', err);
}

// ---------------------------------------------------------------------------
// 2. CURATED DATA: DESTINATIONS, EXPERIENCES, FLIGHTS, HOTELS, COMMUNITY
// ---------------------------------------------------------------------------
const DESTINATIONS = [
  {
    id: 'amsterdam',
    name: 'Amsterdam',
    country: 'Netherlands',
    continent: 'Europe',
    climate: 'Temperate',
    budgetTier: 'Moderate',
    dailyCost: 155,
    rating: 4.8,
    reviews: 14210,
    style: ['Cultural', 'Relaxing', 'Romantic'],
    activities: ['Canals', 'Museums', 'Cycling', 'Food Tours'],
    bestTime: 'Apr–May & Sep–Oct',
    visa: 'Schengen Area rules apply. Visa-free for EU/US/UK/CA up to 90 days.',
    coords: { x: 478, y: 122 },
    image: 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=1000&q=80',
    description: 'Canal-ringed capital renowned for gable houses, world-class art museums, cozy cafés, and effortless cycling culture.',
    attractions: ['Rijksmuseum', 'Van Gogh Museum', 'Anne Frank House', 'Jordaan Canal Cruise'],
    hiddenGems: ['Begijnhof Courtyard', 'NDSM Wharf Street Art', 'De Pijp Morning Market'],
    avgTemp: { spring: '13°C', summer: '22°C', autumn: '14°C', winter: '5°C' },
    timezone: 'Europe/Amsterdam',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    continent: 'Europe',
    climate: 'Temperate',
    budgetTier: 'Luxury',
    dailyCost: 195,
    rating: 4.8,
    reviews: 21340,
    style: ['Cultural', 'Family', 'Luxury'],
    activities: ['Museums', 'Shopping', 'Theater', 'Food Tours'],
    bestTime: 'May–Sep',
    visa: 'ETA required for visa-exempt visitors; EU/US/CA/AU eligible.',
    coords: { x: 462, y: 120 },
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1000&q=80',
    description: 'Dynamic global capital blending royal landmarks, West End theater, vibrant street markets, and iconic riverside parks.',
    attractions: ['Tower of London', 'British Museum', 'Buckingham Palace', 'Borough Market'],
    hiddenGems: ['Neal’s Yard in Covent Garden', 'Little Venice Canals', 'Sky Garden Sunset'],
    avgTemp: { spring: '14°C', summer: '23°C', autumn: '15°C', winter: '7°C' },
    timezone: 'Europe/London',
    currency: 'GBP',
    emergency: 'Emergency: 999 or 112'
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    continent: 'Europe',
    climate: 'Temperate',
    budgetTier: 'Luxury',
    dailyCost: 185,
    rating: 4.9,
    reviews: 28900,
    style: ['Romantic', 'Cultural', 'Luxury'],
    activities: ['Museums', 'Food Tours', 'Shopping', 'Photography'],
    bestTime: 'Apr–Jun & Sep–Oct',
    visa: 'Schengen Area rules apply.',
    coords: { x: 468, y: 136 },
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=80',
    description: 'The City of Light enchants with timeless architecture, world-renowned gastronomy, grand boulevards, and Seine sunsets.',
    attractions: ['Eiffel Tower', 'Louvre Museum', 'Montmartre & Sacré-Cœur', 'Musée d’Orsay'],
    hiddenGems: ['Passage des Panoramas', 'Promenade Plantée', 'Square du Vert-Galant'],
    avgTemp: { spring: '15°C', summer: '25°C', autumn: '16°C', winter: '6°C' },
    timezone: 'Europe/Paris',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    continent: 'Asia',
    climate: 'Temperate',
    budgetTier: 'Moderate',
    dailyCost: 135,
    rating: 4.9,
    reviews: 12480,
    style: ['Cultural', 'Relaxing', 'Romantic'],
    activities: ['Temples', 'Food Tours', 'Nature', 'Photography'],
    bestTime: 'Mar–May & Oct–Nov',
    visa: 'Visa-free up to 90 days for most EU, US, UK, CA, AU passports.',
    coords: { x: 830, y: 175 },
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80',
    description: 'Ancient capital of Japan celebrated for classical Buddhist temples, bamboo forests, traditional geisha districts, and kaiseki.',
    attractions: ['Fushimi Inari Taisha', 'Arashiyama Bamboo Grove', 'Kinkaku-ji Golden Pavilion', 'Gion District'],
    hiddenGems: ['Otagi Nenbutsu-ji Temple', 'Kurama to Kibune Mountain Hike', 'Pontocho Alley at Dawn'],
    avgTemp: { spring: '18°C', summer: '29°C', autumn: '19°C', winter: '6°C' },
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    emergency: 'Police: 110 | Ambulance: 119'
  },
  {
    id: 'rome',
    name: 'Rome',
    country: 'Italy',
    continent: 'Europe',
    climate: 'Mediterranean',
    budgetTier: 'Moderate',
    dailyCost: 145,
    rating: 4.9,
    reviews: 22450,
    style: ['Cultural', 'Romantic', 'Family'],
    activities: ['History', 'Food Tours', 'Photography', 'Walking'],
    bestTime: 'Apr–Jun & Sep–Oct',
    visa: 'Schengen Area rules apply.',
    coords: { x: 498, y: 158 },
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1000&q=80',
    description: 'The Eternal City is an open-air museum of ancient empires, Renaissance masterpieces, lively piazzas, and unforgettable pasta.',
    attractions: ['Colosseum & Roman Forum', 'Vatican Museums', 'Trevi Fountain', 'Pantheon'],
    hiddenGems: ['Aventine Keyhole View', 'Quartiere Coppedè', 'Trastevere Backstreets'],
    avgTemp: { spring: '19°C', summer: '30°C', autumn: '21°C', winter: '11°C' },
    timezone: 'Europe/Rome',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'santorini',
    name: 'Santorini',
    country: 'Greece',
    continent: 'Europe',
    climate: 'Mediterranean',
    budgetTier: 'Luxury',
    dailyCost: 240,
    rating: 4.8,
    reviews: 9840,
    style: ['Romantic', 'Luxury', 'Relaxing'],
    activities: ['Beaches', 'Wine Tasting', 'Sailing', 'Photography'],
    bestTime: 'May–Jun & Sep–Oct',
    visa: 'Schengen Area rules apply.',
    coords: { x: 535, y: 174 },
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1000&q=80',
    description: 'Iconic Aegean island famed for whitewashed cliffside villages, blue-domed churches, and dramatic volcanic sunsets.',
    attractions: ['Oia Sunset Viewpoint', 'Fira to Oia Cliff Walk', 'Red Beach', 'Akrotiri Ruins'],
    hiddenGems: ['Pyrgos Kallistis Village', 'Amoudi Bay Cliff Swimming', 'Santo Wines Terrace'],
    avgTemp: { spring: '20°C', summer: '29°C', autumn: '22°C', winter: '13°C' },
    timezone: 'Europe/Athens',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'amalfi',
    name: 'Amalfi Coast',
    country: 'Italy',
    continent: 'Europe',
    climate: 'Mediterranean',
    budgetTier: 'Luxury',
    dailyCost: 260,
    rating: 4.9,
    reviews: 11200,
    style: ['Romantic', 'Luxury', 'Cultural'],
    activities: ['Food Tours', 'Sailing', 'Beaches', 'Hiking'],
    bestTime: 'May–Jun & Sep–Oct',
    visa: 'Schengen Area rules apply.',
    coords: { x: 505, y: 162 },
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80',
    description: 'Pastel cliffside towns plunging into the Tyrrhenian Sea, fragrant lemon groves, handmade pasta, and coastal drives.',
    attractions: ['Positano', 'Ravello Villa Cimbrone', 'Path of the Gods', 'Capri Blue Grotto'],
    hiddenGems: ['Atrani Fishing Village', 'Fiordo di Furore', 'Cetara Anchovy Tasting'],
    avgTemp: { spring: '19°C', summer: '28°C', autumn: '21°C', winter: '12°C' },
    timezone: 'Europe/Rome',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    continent: 'Asia',
    climate: 'Temperate',
    budgetTier: 'Moderate',
    dailyCost: 145,
    rating: 4.9,
    reviews: 26500,
    style: ['Cultural', 'Adventure', 'Luxury'],
    activities: ['Food Tours', 'Shopping', 'Temples', 'Nightlife'],
    bestTime: 'Mar–May & Oct–Nov',
    visa: 'Visa-free up to 90 days for most EU, US, UK, CA, AU passports.',
    coords: { x: 848, y: 172 },
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1000&q=80',
    description: 'Electric fusion of neon-lit innovation, serene Shinto shrines, Michelin-starred ramen, and impeccable urban design.',
    attractions: ['Shibuya Crossing', 'Senso-ji Temple', 'Meiji Shrine', 'teamLab Planets'],
    hiddenGems: ['Yanaka Ginza Old Town', 'Shimokitazawa Vintage Shops', 'Omoide Yokocho'],
    avgTemp: { spring: '18°C', summer: '29°C', autumn: '20°C', winter: '9°C' },
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    emergency: 'Police: 110 | Ambulance: 119'
  },
  {
    id: 'ljubljana',
    name: 'Ljubljana',
    country: 'Slovenia',
    continent: 'Europe',
    climate: 'Temperate',
    budgetTier: 'Budget',
    dailyCost: 95,
    rating: 4.9,
    reviews: 6420,
    style: ['Relaxing', 'Cultural', 'Romantic'],
    activities: ['Walking', 'Cafés', 'Nature', 'Photography'],
    bestTime: 'May–Sep',
    visa: 'Schengen Area rules apply.',
    coords: { x: 506, y: 144 },
    image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
    description: 'Green European capital framed by the emerald Ljubljanica River, Plečnik bridges, hilltop castle, and nearby Lake Bled.',
    attractions: ['Ljubljana Castle', 'Triple Bridge & Prešeren Square', 'Tivoli Park', 'Central Market'],
    hiddenGems: ['Metelkova Art District', 'Lake Bled Day Trip', 'Špica Riverbank Sunset'],
    avgTemp: { spring: '15°C', summer: '26°C', autumn: '14°C', winter: '3°C' },
    timezone: 'Europe/Ljubljana',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    continent: 'Asia',
    climate: 'Tropical',
    budgetTier: 'Budget',
    dailyCost: 65,
    rating: 4.8,
    reviews: 18320,
    style: ['Adventure', 'Relaxing', 'Backpacking', 'Romantic'],
    activities: ['Surfing', 'Yoga', 'Nature', 'Temples'],
    bestTime: 'Apr–Oct',
    visa: 'Visa on Arrival (VOA) available for 30 days (~$35 USD).',
    coords: { x: 785, y: 310 },
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
    description: 'Lush Indonesian paradise blending emerald rice terraces, spiritual water temples, surf breaks, and wellness culture.',
    attractions: ['Tegallalang Rice Terraces', 'Uluwatu Temple', 'Ubud Monkey Forest', 'Nusa Penida'],
    hiddenGems: ['Sidemen Valley', 'Sekumpul Waterfall', 'Amed Black Sand Snorkeling'],
    avgTemp: { spring: '29°C', summer: '28°C', autumn: '29°C', winter: '29°C' },
    timezone: 'Asia/Makassar',
    currency: 'IDR',
    emergency: 'Emergency: 112 | Police: 110'
  },
  {
    id: 'lisbon',
    name: 'Lisbon',
    country: 'Portugal',
    continent: 'Europe',
    climate: 'Mediterranean',
    budgetTier: 'Budget',
    dailyCost: 105,
    rating: 4.8,
    reviews: 13100,
    style: ['Cultural', 'Romantic', 'Backpacking'],
    activities: ['Tram Rides', 'Food Tours', 'Beaches', 'Photography'],
    bestTime: 'Apr–Jun & Sep–Oct',
    visa: 'Schengen Area rules apply.',
    coords: { x: 438, y: 168 },
    image: 'https://images.unsplash.com/photo-1585208798174-6cedd86e019a?auto=format&fit=crop&w=1000&q=80',
    description: 'Hilly Atlantic capital famed for pastel tiled facades, vintage yellow trams, soulful fado, and golden miradouro views.',
    attractions: ['Belém Tower', 'Alfama District', 'Tram 28', 'LX Factory'],
    hiddenGems: ['Miradouro de Santa Luzia', 'Sintra Day Trip', 'Príncipe Real Gardens'],
    avgTemp: { spring: '19°C', summer: '27°C', autumn: '21°C', winter: '14°C' },
    timezone: 'Europe/Lisbon',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'banff',
    name: 'Banff National Park',
    country: 'Canada',
    continent: 'North America',
    climate: 'Alpine',
    budgetTier: 'Moderate',
    dailyCost: 175,
    rating: 4.9,
    reviews: 8410,
    style: ['Adventure', 'Family', 'Relaxing'],
    activities: ['Hiking', 'Kayaking', 'Wildlife', 'Photography'],
    bestTime: 'Jun–Sep',
    visa: 'eTA required for most visa-exempt air travelers.',
    coords: { x: 185, y: 120 },
    image: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=1000&q=80',
    description: 'Turquoise glacial lakes, dramatic Rocky Mountain peaks, abundant wildlife, and world-class alpine hiking trails.',
    attractions: ['Lake Louise', 'Moraine Lake', 'Icefields Parkway', 'Johnston Canyon'],
    hiddenGems: ['Peyto Lake Overlook at Sunrise', 'Lake Minnewanka Canoeing', 'Canmore Engine Bridge'],
    avgTemp: { spring: '8°C', summer: '21°C', autumn: '9°C', winter: '-8°C' },
    timezone: 'America/Edmonton',
    currency: 'CAD',
    emergency: 'Emergency: 911'
  },
  {
    id: 'marrakech',
    name: 'Marrakech',
    country: 'Morocco',
    continent: 'Africa',
    climate: 'Arid',
    budgetTier: 'Budget',
    dailyCost: 80,
    rating: 4.7,
    reviews: 7650,
    style: ['Cultural', 'Adventure', 'Backpacking'],
    activities: ['Food Tours', 'Shopping', 'Desert', 'Photography'],
    bestTime: 'Mar–May & Sep–Nov',
    visa: 'Visa-free for 90 days for most EU, North American & AU passports.',
    coords: { x: 460, y: 205 },
    image: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1000&q=80',
    description: 'Vibrant Red City overflowing with aromatic spice souks, ornate riads, lantern-lit squares, and Atlas Mountain gateways.',
    attractions: ['Jemaa el-Fnaa Square', 'Jardin Majorelle', 'Bahia Palace', 'Koutoubia Mosque'],
    hiddenGems: ['Le Jardin Secret', 'Ben Youssef Madrasa Courtyard', 'Agafay Desert Sunset Camp'],
    avgTemp: { spring: '25°C', summer: '37°C', autumn: '26°C', winter: '18°C' },
    timezone: 'Africa/Casablanca',
    currency: 'MAD',
    emergency: 'Police: 19 | Ambulance: 15'
  },
  {
    id: 'reykjavik',
    name: 'Reykjavik',
    country: 'Iceland',
    continent: 'Europe',
    climate: 'Alpine',
    budgetTier: 'Luxury',
    dailyCost: 230,
    rating: 4.9,
    reviews: 8740,
    style: ['Adventure', 'Relaxing', 'Romantic'],
    activities: ['Nature', 'Hot Springs', 'Northern Lights', 'Road Trips'],
    bestTime: 'Jun–Aug | Oct–Mar',
    visa: 'Schengen Area rules apply.',
    coords: { x: 416, y: 78 },
    image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=1000&q=80',
    description: 'Gateway to roaring waterfalls, geothermal lagoons, volcanic glaciers, and the dancing northern lights.',
    attractions: ['Hallgrímskirkja', 'Blue Lagoon', 'Golden Circle', 'Harpa Concert Hall'],
    hiddenGems: ['Sky Lagoon Infinity Pool', 'Perlan Museum', 'Nauthólsvík Geothermal Beach'],
    avgTemp: { spring: '5°C', summer: '14°C', autumn: '6°C', winter: '1°C' },
    timezone: 'Atlantic/Reykjavik',
    currency: 'ISK',
    emergency: 'Emergency: 112'
  },
  {
    id: 'patagonia',
    name: 'Patagonia',
    country: 'Argentina & Chile',
    continent: 'South America',
    climate: 'Alpine',
    budgetTier: 'Moderate',
    dailyCost: 150,
    rating: 4.9,
    reviews: 5340,
    style: ['Adventure', 'Backpacking'],
    activities: ['Hiking', 'Wildlife', 'Photography', 'Nature'],
    bestTime: 'Nov–Mar',
    visa: 'Visa-free for 90 days for most travelers.',
    coords: { x: 280, y: 425 },
    image: 'https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=1000&q=80',
    description: 'Untamed frontier of jagged granite spires, thundering glaciers, emerald fjords, and windswept steppe.',
    attractions: ['Torres del Paine W Trek', 'Perito Moreno Glacier', 'Mount Fitz Roy', 'El Chaltén'],
    hiddenGems: ['Laguna Torre Sunrise', 'Marble Caves of General Carrera', 'Estancia Stay'],
    avgTemp: { spring: '10°C', summer: '16°C', autumn: '8°C', winter: '1°C' },
    timezone: 'America/Argentina/Buenos_Aires',
    currency: 'ARS',
    emergency: 'Emergency: 911 / 133'
  },
  {
    id: 'queenstown',
    name: 'Queenstown',
    country: 'New Zealand',
    continent: 'Oceania',
    climate: 'Alpine',
    budgetTier: 'Moderate',
    dailyCost: 185,
    rating: 4.9,
    reviews: 6290,
    style: ['Adventure', 'Family', 'Relaxing'],
    activities: ['Hiking', 'Kayaking', 'Wine Tasting', 'Skiing'],
    bestTime: 'Dec–Feb | Jun–Aug',
    visa: 'NZeTA required for visa-waiver countries.',
    coords: { x: 890, y: 410 },
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1000&q=80',
    description: 'Adventure capital surrounded by the Southern Alps and crystal-clear alpine waters of Lake Wakatipu.',
    attractions: ['Milford Sound', 'Skyline Gondola', 'Glenorchy Scenic Drive', 'Arrowtown'],
    hiddenGems: ['Moke Lake Loop', 'Bob’s Cove Track', 'Gibbston Valley Boutique Wineries'],
    avgTemp: { spring: '14°C', summer: '22°C', autumn: '14°C', winter: '6°C' },
    timezone: 'Pacific/Auckland',
    currency: 'NZD',
    emergency: 'Emergency: 111'
  }
];

const TRENDING_EXPERIENCES = [
  { id: 'e1', title: 'Private Sunset Sail & Caldera Dinner', location: 'Santorini, Greece', price: 145, rating: 4.95, image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { id: 'e2', title: 'Traditional Tea Ceremony in Gion', location: 'Kyoto, Japan', price: 68, rating: 4.98, image: 'https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&w=800&q=80' },
  { id: 'e3', title: 'Sunrise Rice Terrace & Water Temple', location: 'Ubud, Bali', price: 42, rating: 4.91, image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80' },
  { id: 'e4', title: 'Atlas Mountains & Agafay Stargazing', location: 'Marrakech, Morocco', price: 89, rating: 4.89, image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80' }
];

const SAMPLE_FLIGHTS = [
  { id: 'f1', airline: 'Lufthansa', from: 'LJU', to: 'NRT', depart: '08:15', arrive: '07:40+1', duration: '15h 25m', stops: '1 Stop (FRA)', price: 785 },
  { id: 'f2', airline: 'Turkish Airlines', from: 'LJU', to: 'KIX', depart: '10:30', arrive: '11:50+1', duration: '17h 20m', stops: '1 Stop (IST)', price: 690 },
  { id: 'f3', airline: 'Aegean Airlines', from: 'VCE', to: 'JTR', depart: '11:10', arrive: '16:45', duration: '4h 35m', stops: '1 Stop (ATH)', price: 215 },
  { id: 'f4', airline: 'Emirates', from: 'VIE', to: 'DPS', depart: '15:25', arrive: '16:40+1', duration: '18h 15m', stops: '1 Stop (DXB)', price: 840 },
  { id: 'f5', airline: 'Air France', from: 'ZAG', to: 'RAK', depart: '09:05', arrive: '14:20', duration: '6h 15m', stops: '1 Stop (CDG)', price: 265 }
];

const SAMPLE_HOTELS = [
  { id: 'h1', name: 'Aman Kyoto Pavilion', location: 'Kyoto, Japan', type: 'Luxury Resort', rating: 4.9, price: 420, amenities: ['Spa', 'Onsen', 'Breakfast', 'Wi-Fi'], image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80' },
  { id: 'h2', name: 'Caldera Cliff Suites', location: 'Santorini, Greece', type: 'Boutique Hotel', rating: 4.8, price: 295, amenities: ['Infinity Pool', 'Ocean View', 'Breakfast', 'Wi-Fi'], image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80' },
  { id: 'h3', name: 'Bambu Indah Eco Retreat', location: 'Ubud, Bali', type: 'Eco Villa', rating: 4.9, price: 115, amenities: ['Pool', 'Yoga Deck', 'Organic Dining', 'Wi-Fi'], image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80' },
  { id: 'h4', name: 'Riad El Fenn Oasis', location: 'Marrakech, Morocco', type: 'Traditional Riad', rating: 4.8, price: 140, amenities: ['Rooftop Pool', 'Spa', 'Breakfast', 'Wi-Fi'], image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80' }
];

const INITIAL_COMMUNITY_POSTS = [
  {
    id: 'cp1',
    author: 'Maya Lin',
    avatar: 'ML',
    location: 'Kyoto, Japan',
    category: 'Travel Guide',
    title: '5 Quiet Temples in Kyoto Without the Crowds',
    content: 'Wake up before 7:00 AM and head north to Otagi Nenbutsu-ji. The moss-covered stone statues in morning mist are unforgettable.',
    likes: 124,
    date: '2 days ago',
    image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'cp2',
    author: 'Lucas Novak',
    avatar: 'LN',
    location: 'Patagonia, Chile',
    category: 'Trip Report',
    title: 'Doing the W Trek on a Moderate Budget',
    content: 'Book refugio camping pitches 5 months ahead and carry your own stove for lunches. You’ll cut your cost in half while sleeping under Southern stars.',
    likes: 89,
    date: '5 days ago',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80'
  }
];

const INITIAL_TRIPS = [
  {
    id: 'trip-kyoto-demo',
    destination: 'Kyoto, Japan',
    startDate: '2027-04-06',
    endDate: '2027-04-10',
    travelers: 2,
    budget: 2400,
    currency: 'EUR',
    style: 'Cultural',
    coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80',
    startingLocation: 'Hoshinoya Kyoto / Machiya Townhouse in Gion',
    accommodation: 'Hoshinoya Kyoto / Machiya Townhouse in Gion',
    transportation: 'ICOCA Transit Card + Shinkansen from Tokyo',
    notes: 'Reserve Kaiseki dinner 3 weeks prior. Carry cash for small shrines.',
    documents: 'Passport (valid 2030), Travel Insurance #WL-88412, JR Pass Voucher',
    collaborators: ['alex@wanderly.app', 'elena@wanderly.app'],
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Lantern-Lit Gion',
        tips: 'Exchange a small amount of JPY at the station and pick up an IC card.',
        items: [
          { id: 'i1', time: '09:30', title: 'Kiyomizu-dera Temple', type: 'Attraction', cost: 4, duration: '2h', travelTime: '20m bus', notes: 'Great city views from the wooden stage.' },
          { id: 'i2', time: '12:30', title: 'Nishiki Market Tasting', type: 'Restaurant', cost: 28, duration: '1.5h', travelTime: '15m walk', notes: 'Try matcha sweets and grilled skewers.' },
          { id: 'i3', time: '17:30', title: 'Evening Stroll in Pontocho Alley', type: 'Activity', cost: 45, duration: '2h', travelTime: '10m walk', notes: 'Dine overlooking the Kamogawa River.' }
        ]
      },
      {
        day: 2,
        title: 'Bamboo Groves & Golden Pavilion',
        tips: 'Start Arashiyama before 8:00 AM for peaceful photos.',
        items: [
          { id: 'i4', time: '07:45', title: 'Arashiyama Bamboo Forest', type: 'Attraction', cost: 0, duration: '1.5h', travelTime: '25m train', notes: 'Morning light filters softly through the stalks.' },
          { id: 'i5', time: '11:00', title: 'Tenryu-ji Zen Garden', type: 'Attraction', cost: 5, duration: '1h', travelTime: '5m walk', notes: 'UNESCO heritage pond garden.' },
          { id: 'i6', time: '14:30', title: 'Kinkaku-ji (Golden Pavilion)', type: 'Attraction', cost: 5, duration: '1.5h', travelTime: '30m bus', notes: 'Reflects brightly in the afternoon sun.' }
        ]
      }
    ]
  }
];

const INITIAL_EXPENSES = [
  { id: 'ex1', tripId: 'trip-kyoto-demo', title: 'Roundtrip Flights (2x)', category: 'Flights', amount: 1120, currency: 'EUR', date: '2027-01-12' },
  { id: 'ex2', tripId: 'trip-kyoto-demo', title: 'Gion Machiya Stay (4 nights)', category: 'Hotels', amount: 640, currency: 'EUR', date: '2027-01-15' },
  { id: 'ex3', tripId: 'trip-kyoto-demo', title: 'Kaiseki & Nishiki Food', category: 'Food', amount: 185, currency: 'EUR', date: '2027-04-06' },
  { id: 'ex4', tripId: 'trip-kyoto-demo', title: 'ICOCA & Local Trains', category: 'Transport', amount: 75, currency: 'EUR', date: '2027-04-06' },
  { id: 'ex5', tripId: 'trip-kyoto-demo', title: 'Tea Ceremony & Shrines', category: 'Activities', amount: 95, currency: 'EUR', date: '2027-04-07' }
];

const INITIAL_PACKING = [
  { id: 'p1', category: 'Essentials', item: 'Passport & Visa Copies', checked: true },
  { id: 'p2', category: 'Essentials', item: 'Universal Power Adapter', checked: false },
  { id: 'p3', category: 'Clothing', item: 'Comfortable Walking Shoes', checked: true },
  { id: 'p4', category: 'Clothing', item: 'Lightweight Rain Jacket', checked: false },
  { id: 'p5', category: 'Tech', item: 'Portable Power Bank', checked: false },
  { id: 'p6', category: 'Health', item: 'Travel First-Aid Kit', checked: false }
];

const CURRENCY_RATES = { EUR: 1, USD: 1.08, GBP: 0.85, JPY: 162.5, AUD: 1.65, CAD: 1.48 };
// Refined earth-tone & forest palette for charts
const CATEGORY_COLORS = {
  Flights: '#1B3B36',
  Hotels: '#3D635B',
  Food: '#B07D5B',
  Transport: '#78716C',
  Activities: '#2F4858',
  Shopping: '#A8A29E'
};

// ---------------------------------------------------------------------------
// 3. INTERACTIVE SVG WORLD MAP COMPONENT
// ---------------------------------------------------------------------------
const WorldMap = ({ destinations, selectedId, onSelectDest, visitedCountries = [], onToggleCountry, mode = 'explore', darkMode }) => {
  const landColor = darkMode ? '#1C2422' : '#EAE6DF';
  const strokeColor = darkMode ? '#2D3835' : '#D6D1C7';
  const visitedColor = '#1B3B36';

  const regions = [
    { name: 'North America', d: 'M85,68 C135,48 215,46 272,72 C295,95 292,135 262,162 C242,182 238,210 218,224 C192,235 162,212 138,192 C110,168 80,145 78,108 C76,88 76,75 85,68 Z' },
    { name: 'Greenland', d: 'M325,38 C355,28 395,35 408,58 C412,78 392,98 368,100 C342,102 320,82 318,62 Z' },
    { name: 'South America', d: 'M242,248 C275,238 312,252 332,278 C358,312 362,348 338,382 C318,412 296,448 272,455 C255,442 252,402 246,368 C238,332 222,298 228,270 Z' },
    { name: 'Europe', d: 'M430,108 C448,80 488,68 538,76 C565,86 575,112 562,142 C545,168 518,180 485,176 C455,174 432,162 428,140 Z' },
    { name: 'Africa', d: 'M436,196 C472,184 522,186 562,204 C588,228 602,265 588,308 C572,348 548,395 524,412 C498,408 482,368 472,332 C458,295 426,272 424,238 C422,216 426,204 436,196 Z' },
    { name: 'Asia', d: 'M572,82 C645,62 752,65 842,88 C882,108 892,145 868,178 C848,208 825,248 796,282 C768,302 728,292 695,262 C662,238 628,232 602,212 C578,192 562,142 572,82 Z' },
    { name: 'Oceania', d: 'M788,332 C825,322 872,332 898,358 C918,382 908,412 878,425 C845,432 805,418 788,392 C776,372 778,346 788,332 Z' }
  ];

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-[#F4F2ED] dark:bg-[#111716]">
      <svg viewBox="0 0 980 480" className="w-full h-auto block select-none">
        <defs>
          <pattern id="mapGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke={darkMode ? '#1F2927' : '#E5E0D7'} strokeWidth="0.5" opacity="0.6" />
          </pattern>
        </defs>
        <rect width="980" height="480" fill="url(#mapGrid)" />

        {regions.map((r) => {
          const isVisited = mode === 'profile' && visitedCountries.includes(r.name);
          return (
            <path
              key={r.name}
              d={r.d}
              fill={isVisited ? visitedColor : landColor}
              stroke={strokeColor}
              strokeWidth="1.2"
              strokeLinejoin="round"
              className={`transition-colors duration-300 ${mode === 'profile' ? 'cursor-pointer hover:opacity-80' : ''}`}
              onClick={() => mode === 'profile' && onToggleCountry && onToggleCountry(r.name)}
            >
              <title>{r.name}</title>
            </path>
          );
        })}

        {mode === 'explore' && destinations.map((dest) => {
          const isSelected = selectedId === dest.id;
          const isFiltered = destinations.length <= 5;
          return (
            <g
              key={dest.id}
              transform={`translate(${dest.coords.x}, ${dest.coords.y})`}
              className="cursor-pointer group"
              onClick={() => onSelectDest && onSelectDest(dest)}
            >
              <circle
                r={isSelected ? 18 : isFiltered ? 14 : 9}
                fill={isSelected || isFiltered ? '#B07D5B' : '#1B3B36'}
                opacity={isSelected || isFiltered ? 0.22 : 0.14}
                className="transition-all duration-300"
              />
              <circle
                r={isSelected ? 6.5 : isFiltered ? 6 : 4.5}
                fill={isSelected || isFiltered ? '#B07D5B' : '#1B3B36'}
                stroke="#FAF9F6"
                strokeWidth="2"
              />
              <text
                y="-12"
                textAnchor="middle"
                className={`text-[11px] font-semibold fill-stone-900 dark:fill-stone-100 pointer-events-none transition-opacity duration-200 ${
                  isSelected || isFiltered ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {dest.name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/95 dark:bg-stone-900/95 text-stone-600 dark:text-stone-300 border border-stone-200/80 dark:border-stone-800 shadow-sm">
        <MapPin className="w-3.5 h-3.5 text-[#1B3B36] dark:text-emerald-400" />
        {mode === 'profile'
          ? 'Click any continent to mark visited regions'
          : destinations.length > 0
            ? `${destinations.length} curated destination${destinations.length === 1 ? '' : 's'} shown`
            : 'No preloaded pins match — use AI Trip Planner'}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. MAIN APPLICATION COMPONENT
// ---------------------------------------------------------------------------
export default function App() {
  // Inject Plus Jakarta Sans & subtle custom animations
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      if (document.head.contains(link)) document.head.removeChild(link);
    };
  }, []);

  // Navigation & Theme
  const [activeTab, setActiveTab] = useState('home');
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);

  // Firebase Auth User
  const [user, setUser] = useState(null);

  // Core Data States
  const [trips, setTrips] = useState(INITIAL_TRIPS);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [savedDestIds, setSavedDestIds] = useState(['kyoto', 'santorini', 'amalfi']);
  const [packingList, setPackingList] = useState(INITIAL_PACKING);
  const [communityPosts, setCommunityPosts] = useState(INITIAL_COMMUNITY_POSTS);
  const [profile, setProfile] = useState({
    name: 'Elena Rostova',
    bio: 'Slow traveler, architecture enthusiast, and coffee hunter chasing coastal sunsets.',
    avatar: 'ER',
    preferences: 'Cultural • Boutique Stays • Local Food',
    visitedRegions: ['Europe', 'Asia'],
    countriesCount: 18
  });

  // Search & Explore Filters
  const [heroSearch, setHeroSearch] = useState('');
  const [exploreQuery, setExploreQuery] = useState('');
  const [filterContinent, setFilterContinent] = useState('All');
  const [filterBudget, setFilterBudget] = useState('All');
  const [filterStyle, setFilterStyle] = useState('All');
  const [selectedDest, setSelectedDest] = useState(null);

  // AI Trip Planner State
  const [aiForm, setAiForm] = useState({
    destination: 'Kyoto, Japan',
    departure: 'Ljubljana, Slovenia',
    startingLocation: '',
    startDate: '2027-02-20',
    endDate: '2027-02-26',
    dates: 'Feb 20 – Feb 26, 2027',
    days: 6,
    travelers: 2,
    budget: 'Moderate ($150/day)',
    style: 'Cultural',
    activities: 'Temples, Street Food, Gardens, Photography'
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [generatedItinerary, setGeneratedItinerary] = useState(null);

  // Trip Organizer State
  const [selectedTripId, setSelectedTripId] = useState(INITIAL_TRIPS[0]?.id || null);
  const [showNewTripModal, setShowNewTripModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [editingBaseLocation, setEditingBaseLocation] = useState(false);
  const [baseLocationDraft, setBaseLocationDraft] = useState('');
  const [newTripForm, setNewTripForm] = useState({
    destination: '',
    startingLocation: '',
    startDate: '2027-06-10',
    endDate: '2027-06-15',
    travelers: 2,
    budget: 1800,
    currency: 'EUR',
    style: 'Relaxing'
  });

  // Budget State
  const [budgetTripFilter, setBudgetTripFilter] = useState('all');
  const [displayCurrency, setDisplayCurrency] = useState('EUR');
  const [newExpense, setNewExpense] = useState({ title: '', category: 'Food', amount: '', date: '2027-04-06' });

  // Flights & Stays State
  const [hotelFilter, setHotelFilter] = useState('All');
  const [showApiGuide, setShowApiGuide] = useState(false);

  // Community State
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', location: '', category: 'Travel Guide', content: '' });

  // Tools State
  const [newPackingItem, setNewPackingItem] = useState({ item: '', category: 'Essentials' });
  const [convAmount, setConvAmount] = useState(100);
  const [convFrom, setConvFrom] = useState('EUR');
  const [convTo, setConvTo] = useState('JPY');

  // Toast helper
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  // ---------------------------------------------------------------------------
  // 5. FIREBASE AUTH & FIRESTORE SYNC
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!firebaseEnabled || !auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth init skipped/failed:', err.message);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!firebaseEnabled || !db || !user) return;
    const tripsRef = collection(db, 'artifacts', appId, 'users', user.uid, 'trips');
    const unsubTrips = onSnapshot(
      tripsRef,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setTrips(list);
          if (!selectedTripId && list.length > 0) setSelectedTripId(list[0].id);
        }
      },
      (err) => console.warn('Trips listener error:', err)
    );

    const expensesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'expenses');
    const unsubExpenses = onSnapshot(
      expensesRef,
      (snap) => {
        if (!snap.empty) {
          setExpenses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.warn('Expenses listener error:', err)
    );

    const postsRef = collection(db, 'artifacts', appId, 'public', 'data', 'communityPosts');
    const unsubPosts = onSnapshot(
      postsRef,
      (snap) => {
        if (!snap.empty) {
          const fetched = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCommunityPosts([...fetched, ...INITIAL_COMMUNITY_POSTS]);
        }
      },
      (err) => console.warn('Community listener error:', err)
    );

    return () => {
      unsubTrips();
      unsubExpenses();
      unsubPosts();
    };
  }, [user, selectedTripId]);

  // ---------------------------------------------------------------------------
  // 6. GEMINI API INTEGRATION: AI TRIP PLANNER
  // ---------------------------------------------------------------------------
  const handleGenerateItinerary = async (e) => {
    if (e) e.preventDefault();
    setAiLoading(true);
    setAiError('');

    const apiKey =
      (typeof globalThis !== 'undefined' && globalThis.VITE_GEMINI_API_KEY) ||
      (typeof process !== 'undefined' && process.env && process.env.VITE_GEMINI_API_KEY) ||
      '';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    const baseLocationText = aiForm.startingLocation?.trim()
      ? aiForm.startingLocation.trim()
      : `Central ${aiForm.destination}`;

    const promptText = `Create a detailed ${aiForm.days}-day travel itinerary for ${aiForm.destination} departing from ${aiForm.departure}.
Base / Starting Location / Hotel: ${baseLocationText}.
Dates: ${aiForm.dates}. Travelers: ${aiForm.travelers}. Budget: ${aiForm.budget}. Style: ${aiForm.style}.
Preferred activities: ${aiForm.activities}.
Explicitly plan EVERY day starting from and returning to "${baseLocationText}". Include:
- Realistic morning departure notes and walking/transit time from "${baseLocationText}" to the first attraction.
- Nearby breakfast/café suggestions close to "${baseLocationText}".
- Evening return times back to "${baseLocationText}".
Provide realistic attractions, restaurants/cafes, transport tips, estimated cost in USD per item, duration, travel time between spots, and local tips.`;

    const payload = {
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            tripTitle: { type: 'STRING' },
            destination: { type: 'STRING' },
            overview: { type: 'STRING' },
            estimatedTotalCostUSD: { type: 'NUMBER' },
            days: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  day: { type: 'NUMBER' },
                  title: { type: 'STRING' },
                  tips: { type: 'STRING' },
                  items: {
                    type: 'ARRAY',
                    items: {
                      type: 'OBJECT',
                      properties: {
                        time: { type: 'STRING' },
                        title: { type: 'STRING' },
                        type: { type: 'STRING' },
                        cost: { type: 'NUMBER' },
                        duration: { type: 'STRING' },
                        travelTime: { type: 'STRING' },
                        notes: { type: 'STRING' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    };

    try {
      let response;
      let delay = 1000;
      for (let attempt = 0; attempt < 3; attempt++) {
        response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) break;
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, delay));
          delay *= 2;
        }
      }

      if (!response || !response.ok) {
        throw new Error('Could not reach Gemini AI service. Showing a curated editorial template.');
      }

      const result = await response.json();
      const rawJson = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawJson) throw new Error('Empty response from Gemini API.');
      const parsed = JSON.parse(rawJson);
      setGeneratedItinerary({
        ...parsed,
        startingLocation: baseLocationText
      });
      showToast('Personalized itinerary crafted.');
    } catch (err) {
      setAiError(err.message);
      const baseLoc = aiForm.startingLocation?.trim() || `Central ${aiForm.destination}`;
      setGeneratedItinerary({
        tripTitle: `${aiForm.style} Escape to ${aiForm.destination}`,
        destination: aiForm.destination,
        startingLocation: baseLoc,
        overview: `A thoughtfully paced ${aiForm.days}-day ${aiForm.style.toLowerCase()} journey crafted for ${aiForm.travelers} traveler(s), starting each morning and returning each evening to ${baseLoc}.`,
        estimatedTotalCostUSD: aiForm.days * 165 * aiForm.travelers,
        days: Array.from({ length: Number(aiForm.days) || 3 }, (_, idx) => ({
          day: idx + 1,
          title: idx === 0 ? 'Historic Highlights & Local Flavors' : idx === 1 ? 'Hidden Gems & Cultural Immersion' : 'Scenic Views & Farewell Dinner',
          tips: `Depart from ${baseLoc} early to enjoy softer light and quieter streets.`,
          items: [
            { time: '08:15', title: `Morning Coffee near ${baseLoc}`, type: 'Restaurant', cost: 14, duration: '45m', travelTime: '5m walk', notes: `Begin the day steps from ${baseLoc}.` },
            { time: '09:15', title: `Morning Exploration in ${aiForm.destination}`, type: 'Attraction', cost: 18, duration: '2h', travelTime: `15m transit`, notes: 'Curated introductory walk through key landmarks.' },
            { time: '12:30', title: 'Local Bistro & Seasonal Lunch', type: 'Restaurant', cost: 28, duration: '1.5h', travelTime: '10m walk', notes: 'Regional specialties in a relaxed setting.' },
            { time: '15:30', title: `${aiForm.style} Signature Experience`, type: 'Activity', cost: 45, duration: '2.5h', travelTime: '20m transit', notes: 'Tailored to your preferred pace and interests.' },
            { time: '19:30', title: 'Evening Dinner & Return', type: 'Restaurant', cost: 52, duration: '2h', travelTime: `15m back to ${baseLoc}`, notes: `Relaxed evening return to ${baseLoc}.` }
          ]
        }))
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveGeneratedTrip = async () => {
    if (!generatedItinerary) return;
    const matchDest = DESTINATIONS.find((d) =>
      aiForm.destination.toLowerCase().includes(d.name.toLowerCase())
    );
    const baseLoc = generatedItinerary.startingLocation || aiForm.startingLocation?.trim() || 'To be confirmed';
    const newTrip = {
      id: `trip-${Date.now()}`,
      destination: generatedItinerary.destination || aiForm.destination,
      startingLocation: baseLoc,
      startDate: aiForm.startDate || '2027-02-20',
      endDate: aiForm.endDate || '2027-02-26',
      travelers: Number(aiForm.travelers) || 2,
      budget: generatedItinerary.estimatedTotalCostUSD || 1500,
      currency: 'USD',
      style: aiForm.style,
      coverImage: matchDest?.image || DESTINATIONS[0].image,
      accommodation: baseLoc,
      transportation: `From ${aiForm.departure}`,
      notes: generatedItinerary.overview,
      documents: 'Add passport, visa & booking references here.',
      collaborators: [profile.name],
      itinerary: generatedItinerary.days.map((d) => ({
        ...d,
        items: d.items.map((it, idx) => ({ ...it, id: `ai-${d.day}-${idx}-${Date.now()}` }))
      }))
    };

    if (firebaseEnabled && db && user) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'trips'), newTrip);
      } catch (e) {
        console.warn('Firestore save fallback to local:', e);
      }
    }
    setTrips((prev) => [newTrip, ...prev]);
    setSelectedTripId(newTrip.id);
    setActiveTab('trips');
    showToast('Saved to My Trips.');
  };

  const formatDateRangeSummary = (start, end) => {
    if (!start || !end) return 'Select dates';
    const s = new Date(`${start}T00:00:00`);
    const e = new Date(`${end}T00:00:00`);
    if (isNaN(s) || isNaN(e) || e < s) return 'Invalid range';
    const opts = { month: 'short', day: 'numeric' };
    const startStr = s.toLocaleDateString('en-US', opts);
    const endStr = e.toLocaleDateString('en-US', { ...opts, year: 'numeric' });
    const diffDays = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
    return `${startStr} – ${endStr} (${diffDays} ${diffDays === 1 ? 'day' : 'days'})`;
  };

  const handleAiDateChange = (field, value) => {
    setAiForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'startDate' && next.endDate && next.endDate < value) {
        next.endDate = value;
      }
      if (next.startDate && next.endDate) {
        const s = new Date(`${next.startDate}T00:00:00`);
        const e = new Date(`${next.endDate}T00:00:00`);
        const diffDays = Math.max(1, Math.min(30, Math.round((e - s) / (1000 * 60 * 60 * 24))));
        next.days = diffDays;
        next.dates = formatDateRangeSummary(next.startDate, next.endDate);
      }
      return next;
    });
  };

  // ---------------------------------------------------------------------------
  // 7. CRUD ACTIONS
  // ---------------------------------------------------------------------------
  const toggleSaveDest = (id) => {
    setSavedDestIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed from saved' : 'Saved to wishlist');
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    if (!newTripForm.destination.trim()) return;
    const match = DESTINATIONS.find((d) =>
      newTripForm.destination.toLowerCase().includes(d.name.toLowerCase())
    );
    const created = {
      id: `trip-${Date.now()}`,
      ...newTripForm,
      startingLocation: newTripForm.startingLocation?.trim() || '',
      budget: Number(newTripForm.budget) || 1500,
      travelers: Number(newTripForm.travelers) || 2,
      coverImage: match?.image || DESTINATIONS[1].image,
      accommodation: newTripForm.startingLocation?.trim() || 'Not booked yet',
      transportation: 'Not booked yet',
      notes: '',
      documents: '',
      collaborators: [profile.name],
      itinerary: [{ day: 1, title: 'Arrival & Discovery', tips: 'Take it easy on day one.', items: [] }]
    };
    if (firebaseEnabled && db && user) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'trips'), created);
      } catch (err) {
        console.warn(err);
      }
    }
    setTrips((prev) => [created, ...prev]);
    setSelectedTripId(created.id);
    setShowNewTripModal(false);
    setNewTripForm({
      destination: '',
      startingLocation: '',
      startDate: '2027-06-10',
      endDate: '2027-06-15',
      travelers: 2,
      budget: 1800,
      currency: 'EUR',
      style: 'Relaxing'
    });
    showToast('New trip created.');
  };

  const handleDuplicateTrip = (trip) => {
    const copy = { ...trip, id: `trip-${Date.now()}`, destination: `${trip.destination} (Copy)` };
    setTrips((prev) => [copy, ...prev]);
    showToast('Trip duplicated.');
  };

  const handleDeleteTrip = (tripId) => {
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
    if (selectedTripId === tripId) setSelectedTripId(trips.find((t) => t.id !== tripId)?.id || null);
    showToast('Trip deleted.', 'info');
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!newExpense.title || !newExpense.amount) return;
    const item = {
      id: `ex-${Date.now()}`,
      tripId: budgetTripFilter === 'all' ? (trips[0]?.id || 'general') : budgetTripFilter,
      title: newExpense.title,
      category: newExpense.category,
      amount: Number(newExpense.amount),
      currency: displayCurrency,
      date: newExpense.date
    };
    if (firebaseEnabled && db && user) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'expenses'), item);
      } catch (err) {
        console.warn(err);
      }
    }
    setExpenses((prev) => [item, ...prev]);
    setNewExpense({ title: '', category: 'Food', amount: '', date: '2027-04-06' });
    showToast('Expense recorded.');
  };

  const handleDeleteExpense = (id) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('Expense removed.', 'info');
  };

  const handleAddCommunityPost = async (e) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.content.trim()) return;
    const post = {
      id: `cp-${Date.now()}`,
      author: profile.name,
      avatar: profile.avatar,
      location: newPost.location || 'Worldwide',
      category: newPost.category,
      title: newPost.title,
      content: newPost.content,
      likes: 1,
      date: 'Just now',
      image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=80'
    };
    if (firebaseEnabled && db && user) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'communityPosts'), post);
      } catch (err) {
        console.warn(err);
      }
    }
    setCommunityPosts((prev) => [post, ...prev]);
    setNewPost({ title: '', location: '', category: 'Travel Guide', content: '' });
    setShowNewPostModal(false);
    showToast('Guide published to community.');
  };

  // Filtered Destinations
  const filteredDestinations = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      const q = exploreQuery.toLowerCase();
      const matchQ = !q || d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q) || d.activities.some((a) => a.toLowerCase().includes(q));
      const matchC = filterContinent === 'All' || d.continent === filterContinent;
      const matchB = filterBudget === 'All' || d.budgetTier === filterBudget;
      const matchS = filterStyle === 'All' || d.style.includes(filterStyle);
      return matchQ && matchC && matchB && matchS;
    });
  }, [exploreQuery, filterContinent, filterBudget, filterStyle]);

  // Budget Calculations
  const filteredExpenses = useMemo(() => {
    return budgetTripFilter === 'all' ? expenses : expenses.filter((e) => e.tripId === budgetTripFilter);
  }, [expenses, budgetTripFilter]);

  const totalSpent = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => {
      const rate = CURRENCY_RATES[displayCurrency] / (CURRENCY_RATES[e.currency] || 1);
      return sum + e.amount * rate;
    }, 0);
  }, [filteredExpenses, displayCurrency]);

  const targetBudget = useMemo(() => {
    if (budgetTripFilter === 'all') return trips.reduce((s, t) => s + (Number(t.budget) || 0), 0) || 2400;
    const t = trips.find((x) => x.id === budgetTripFilter);
    return Number(t?.budget) || 2400;
  }, [trips, budgetTripFilter]);

  const spendingByCategory = useMemo(() => {
    const map = {};
    filteredExpenses.forEach((e) => {
      const rate = CURRENCY_RATES[displayCurrency] / (CURRENCY_RATES[e.currency] || 1);
      map[e.category] = (map[e.category] || 0) + Math.round(e.amount * rate);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses, displayCurrency]);

  const selectedTrip = trips.find((t) => t.id === selectedTripId) || trips[0] || null;

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'planner', label: 'AI Planner', icon: Sparkles },
    { id: 'trips', label: 'My Trips', icon: Briefcase },
    { id: 'budget', label: 'Budget', icon: Wallet },
    { id: 'bookings', label: 'Stays & Flights', icon: Plane },
    { id: 'community', label: 'Journal', icon: Users },
    { id: 'tools', label: 'Tools', icon: Wrench },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  // ---------------------------------------------------------------------------
  // 8. EDITORIAL SECTION RENDERERS
  // ---------------------------------------------------------------------------
  const renderHome = () => (
    <div className="space-y-16 pb-12">
      {/* Cinematic Editorial Hero */}
      <section className="relative rounded-3xl overflow-hidden min-h-[460px] md:min-h-[500px] flex items-end">
        <img
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=85"
          alt="Alpine valley at golden hour"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
        <div className="relative z-10 w-full p-8 sm:p-12 md:p-16 flex flex-col gap-6 max-w-3xl">
          <div className="space-y-3 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-200">
              Curated Travel Studio
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.08]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Thoughtful journeys, designed with precision.
            </h1>
            <p className="text-sm sm:text-base text-stone-200/95 max-w-xl leading-relaxed">
              Discover remarkable destinations, craft day-by-day itineraries with AI, and manage every booking in one quiet, unified workspace.
            </p>
          </div>

          {/* Minimalist Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setExploreQuery(heroSearch);
              setActiveTab('explore');
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white dark:bg-[#161B1A] p-2 rounded-2xl shadow-xl max-w-2xl"
          >
            <div className="flex items-center gap-3 flex-1 px-3.5 py-2">
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Where would you like to go next?"
                className="w-full bg-transparent text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#1B3B36] hover:bg-[#142C28] text-white font-medium text-sm transition cursor-pointer"
              >
                Explore
              </button>
              <button
                type="button"
                onClick={() => {
                  if (heroSearch.trim()) setAiForm((p) => ({ ...p, destination: heroSearch }));
                  setActiveTab('planner');
                }}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 font-medium text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#B07D5B]" /> AI Plan
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Upcoming Trips */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-stone-200/80 dark:border-stone-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Itinerary</p>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Upcoming Trips</h2>
          </div>
          <button
            onClick={() => setActiveTab('trips')}
            className="text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-[#1B3B36] dark:hover:text-white flex items-center gap-1.5 transition cursor-pointer"
          >
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.slice(0, 2).map((trip) => (
            <div
              key={trip.id}
              onClick={() => { setSelectedTripId(trip.id); setActiveTab('trips'); }}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img src={trip.coverImage} alt={trip.destination} className="w-full h-full object-cover group-hover:scale-105 transition duration-700 ease-out" />
              </div>
              <div className="p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-base text-stone-900 dark:text-stone-100">{trip.destination}</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">{trip.startDate} — {trip.endDate}</p>
                </div>
                <span className="text-sm font-semibold text-[#1B3B36] dark:text-emerald-400">
                  {trip.currency} {trip.budget.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
          <button
            onClick={() => setShowNewTripModal(true)}
            className="min-h-[240px] rounded-2xl border border-dashed border-stone-300 dark:border-stone-700 bg-transparent flex flex-col items-center justify-center gap-3 text-stone-500 dark:text-stone-400 hover:border-[#1B3B36] hover:text-[#1B3B36] dark:hover:text-stone-200 transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full border border-current flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <span className="font-medium text-sm">Plan a new journey</span>
          </button>
        </div>
      </section>

      {/* Editorial Popular Destinations */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-stone-200/80 dark:border-stone-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Destinations</p>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Editor’s Picks</h2>
          </div>
          <button onClick={() => setActiveTab('explore')} className="text-sm font-medium text-stone-600 dark:text-stone-300 hover:text-[#1B3B36] flex items-center gap-1.5 transition cursor-pointer">
            Explore all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DESTINATIONS.slice(0, 4).map((dest) => {
            const isSaved = savedDestIds.includes(dest.id);
            return (
              <div
                key={dest.id}
                className="group rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md flex flex-col"
              >
                <div className="relative aspect-[4/5] overflow-hidden cursor-pointer" onClick={() => setSelectedDest(dest)}>
                  <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700 ease-out" />
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSaveDest(dest.id); }}
                    className="absolute top-3.5 right-3.5 p-2 rounded-full bg-white/90 dark:bg-stone-900/90 shadow-sm hover:scale-105 transition cursor-pointer"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#B07D5B] text-[#B07D5B]' : 'text-stone-600 dark:text-stone-300'}`} />
                  </button>
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-base text-stone-900 dark:text-stone-100">{dest.name}</h3>
                      <span className="text-xs font-medium text-stone-500 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-stone-800 text-stone-800 dark:fill-stone-200 dark:text-stone-200" /> {dest.rating}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{dest.country} · {dest.bestTime}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800 text-xs">
                    <span className="font-medium text-stone-700 dark:text-stone-300">~${dest.dailyCost} <span className="text-stone-400 font-normal">/ day</span></span>
                    <button
                      onClick={() => {
                        setAiForm((p) => ({ ...p, destination: `${dest.name}, ${dest.country}` }));
                        setActiveTab('planner');
                      }}
                      className="font-semibold text-[#1B3B36] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Plan trip
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Experiences */}
      <section className="space-y-6">
        <div className="border-b border-stone-200/80 dark:border-stone-800 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Experiences</p>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Signature Moments</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRENDING_EXPERIENCES.map((exp) => (
            <div key={exp.id} className="group rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 hover:shadow-md transition-all duration-300">
              <div className="aspect-[16/11] overflow-hidden">
                <img src={exp.image} alt={exp.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
              </div>
              <div className="p-4 space-y-1.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">{exp.location}</p>
                <h3 className="font-semibold text-sm text-stone-900 dark:text-stone-100 line-clamp-2 leading-snug">{exp.title}</h3>
                <div className="flex items-center justify-between pt-2 text-xs text-stone-600 dark:text-stone-300">
                  <span className="font-semibold">From ${exp.price}</span>
                  <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-[#B07D5B] text-[#B07D5B]" /> {exp.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderExplore = () => (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-stone-200/80 dark:border-stone-800 pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Atlas</p>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Explore Destinations</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#161B1A] border border-stone-200 dark:border-stone-800">
            <Search className="w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={exploreQuery}
              onChange={(e) => setExploreQuery(e.target.value)}
              placeholder="Search city or country..."
              className="bg-transparent text-sm focus:outline-none w-44 text-stone-900 dark:text-stone-100"
            />
          </div>
          <select value={filterContinent} onChange={(e) => setFilterContinent(e.target.value)} className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-[#161B1A] border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 focus:outline-none">
            {['All', 'Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania'].map((c) => <option key={c} value={c}>{c === 'All' ? 'All Regions' : c}</option>)}
          </select>
          <select value={filterBudget} onChange={(e) => setFilterBudget(e.target.value)} className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-[#161B1A] border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 focus:outline-none">
            {['All', 'Budget', 'Moderate', 'Luxury'].map((b) => <option key={b} value={b}>{b === 'All' ? 'Any Budget' : b}</option>)}
          </select>
          <select value={filterStyle} onChange={(e) => setFilterStyle(e.target.value)} className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-[#161B1A] border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 focus:outline-none">
            {['All', 'Cultural', 'Adventure', 'Relaxing', 'Romantic', 'Luxury', 'Family', 'Backpacking'].map((s) => <option key={s} value={s}>{s === 'All' ? 'Any Style' : s}</option>)}
          </select>
        </div>
      </div>

      <WorldMap
        destinations={filteredDestinations}
        selectedId={selectedDest?.id}
        onSelectDest={setSelectedDest}
        darkMode={darkMode}
      />

      {filteredDestinations.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#1B3B36] text-white text-center space-y-4">
          <h3 className="text-xl font-semibold">We can still plan your trip to {exploreQuery || 'anywhere'}.</h3>
          <p className="text-sm text-stone-200 max-w-md mx-auto">
            {exploreQuery ? `"${exploreQuery}"` : 'Your selection'} isn’t in our curated atlas yet, but our AI Trip Planner can craft a custom itinerary immediately.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => {
                if (exploreQuery.trim()) setAiForm((p) => ({ ...p, destination: exploreQuery.trim() }));
                setActiveTab('planner');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#B07D5B] hover:bg-[#9C6C4C] text-white font-medium text-sm flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Plan with AI
            </button>
            <button
              onClick={() => { setExploreQuery(''); setFilterContinent('All'); setFilterBudget('All'); setFilterStyle('All'); }}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDestinations.map((dest) => {
            const isSaved = savedDestIds.includes(dest.id);
            return (
              <div key={dest.id} className="group rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 hover:shadow-md transition-all duration-300 flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden cursor-pointer" onClick={() => setSelectedDest(dest)}>
                  <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSaveDest(dest.id); }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-stone-900/90 shadow-sm cursor-pointer"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#B07D5B] text-[#B07D5B]' : 'text-stone-600 dark:text-stone-300'}`} />
                  </button>
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-stone-900 dark:text-stone-100">{dest.name}</h3>
                      <span className="text-xs font-medium text-stone-500 flex items-center gap-1"><Star className="w-3 h-3 fill-[#B07D5B] text-[#B07D5B]" />{dest.rating}</span>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{dest.country} · Best: {dest.bestTime}</p>
                    <p className="text-xs text-stone-600 dark:text-stone-300 mt-2 line-clamp-2 leading-relaxed">{dest.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800 text-xs">
                    <span className="font-semibold text-stone-800 dark:text-stone-200">~${dest.dailyCost}/day</span>
                    <button
                      onClick={() => {
                        setAiForm((p) => ({ ...p, destination: `${dest.name}, ${dest.country}` }));
                        setActiveTab('planner');
                      }}
                      className="font-semibold text-[#1B3B36] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Plan trip →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderPlanner = () => (
    <div className="space-y-8 pb-12">
      <div className="border-b border-stone-200/80 dark:border-stone-800 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Studio</p>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-1">AI Travel Planner</h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">Craft a refined, day-by-day itinerary tailored to your exact pace, hotel, and budget.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Clean Editorial Form */}
        <form onSubmit={handleGenerateItinerary} className="lg:col-span-4 space-y-5 p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 h-fit">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Destination</label>
            <input type="text" value={aiForm.destination} onChange={(e) => setAiForm({ ...aiForm, destination: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-[#1B3B36]" required />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Departure City</label>
            <input type="text" value={aiForm.departure} onChange={(e) => setAiForm({ ...aiForm, departure: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-[#1B3B36]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Base Hotel / Starting Point</label>
            <input
              type="text"
              value={aiForm.startingLocation}
              onChange={(e) => setAiForm({ ...aiForm, startingLocation: e.target.value })}
              placeholder="e.g., Hoshinoya Kyoto or Central Station"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-[#1B3B36]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Start Date</label>
              <input type="date" value={aiForm.startDate} onChange={(e) => handleAiDateChange('startDate', e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100" required />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">End Date</label>
              <input type="date" value={aiForm.endDate} min={aiForm.startDate} onChange={(e) => handleAiDateChange('endDate', e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Days</label>
              <input type="number" min="1" max="30" value={aiForm.days} onChange={(e) => setAiForm({ ...aiForm, days: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Travelers</label>
              <input type="number" min="1" max="16" value={aiForm.travelers} onChange={(e) => setAiForm({ ...aiForm, travelers: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Budget</label>
              <select value={aiForm.budget} onChange={(e) => setAiForm({ ...aiForm, budget: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100">
                <option>Budget ($60/day)</option>
                <option>Moderate ($150/day)</option>
                <option>Luxury ($350+/day)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Style</label>
              <select value={aiForm.style} onChange={(e) => setAiForm({ ...aiForm, style: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100">
                {['Adventure', 'Luxury', 'Relaxing', 'Cultural', 'Romantic', 'Family', 'Backpacking'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Interests</label>
            <textarea rows="2" value={aiForm.activities} onChange={(e) => setAiForm({ ...aiForm, activities: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100" />
          </div>
          <button
            type="submit"
            disabled={aiLoading}
            className="w-full py-3 rounded-xl bg-[#1B3B36] hover:bg-[#142C28] text-white font-medium text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
          >
            {aiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-[#D9A782]" />}
            {aiLoading ? 'Designing itinerary...' : 'Generate Itinerary'}
          </button>
        </form>

        {/* Editorial Timeline Output */}
        <div className="lg:col-span-8 space-y-6">
          {aiError && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/50 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {aiError}
            </div>
          )}

          {!generatedItinerary && !aiLoading && (
            <div className="h-full min-h-[420px] rounded-2xl border border-dashed border-stone-300 dark:border-stone-700 flex flex-col items-center justify-center p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-[#1B3B36] dark:text-emerald-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-base text-stone-900 dark:text-stone-100">Your bespoke travel guide awaits</h3>
              <p className="text-sm text-stone-500 dark:text-stone-400 max-w-sm leading-relaxed">
                Complete your preferences on the left to generate a structured day-by-day timeline with estimated costs.
              </p>
            </div>
          )}

          {generatedItinerary && (
            <div className="space-y-6">
              <div className="p-6 sm:p-8 rounded-2xl bg-[#1B3B36] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9A782]">Generated Guide</p>
                  <h2 className="text-2xl font-bold tracking-tight">{generatedItinerary.tripTitle}</h2>
                  <p className="text-sm text-stone-200 leading-relaxed max-w-xl">{generatedItinerary.overview}</p>
                  <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-stone-200">
                    <span className="flex items-center gap-1.5"><BedDouble className="w-3.5 h-3.5 text-[#D9A782]" /> {generatedItinerary.startingLocation || aiForm.destination}</span>
                    <span className="font-semibold text-white">Est. ~${generatedItinerary.estimatedTotalCostUSD} USD</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveGeneratedTrip}
                  className="px-5 py-2.5 rounded-xl bg-white text-[#1B3B36] hover:bg-stone-100 font-semibold text-xs sm:text-sm shrink-0 transition cursor-pointer"
                >
                  Save to My Trips
                </button>
              </div>

              {(generatedItinerary.days || []).map((day) => (
                <div key={day.day} className="rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 overflow-hidden">
                  <div className="px-6 py-4 bg-stone-50/70 dark:bg-stone-900/50 border-b border-stone-200/80 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="font-semibold text-base text-stone-900 dark:text-stone-100">
                      <span className="text-[#B07D5B] mr-2">Day {day.day}</span> {day.title}
                    </h3>
                    {day.tips && <span className="text-xs text-stone-500">{day.tips}</span>}
                  </div>
                  <div className="divide-y divide-stone-100 dark:divide-stone-800/80">
                    {(day.items || []).map((it, idx) => (
                      <div key={idx} className="p-5 flex items-start justify-between gap-4 hover:bg-stone-50/40 dark:hover:bg-stone-900/30 transition">
                        <div className="flex gap-4">
                          <span className="text-xs font-semibold text-[#1B3B36] dark:text-emerald-400 w-12 shrink-0 pt-0.5 tabular-nums">{it.time}</span>
                          <div>
                            <p className="font-semibold text-sm text-stone-900 dark:text-stone-100">{it.title}</p>
                            <p className="text-xs text-stone-500 mt-0.5">{it.type} · {it.duration} · {it.travelTime}</p>
                            {it.notes && <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">{it.notes}</p>}
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-stone-700 dark:text-stone-200 shrink-0 tabular-nums">${it.cost}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderTrips = () => (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Workspace</p>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-1">My Trips</h1>
        </div>
        <button
          onClick={() => setShowNewTripModal(true)}
          className="px-4 py-2.5 rounded-xl bg-[#1B3B36] hover:bg-[#142C28] text-white font-medium text-sm flex items-center gap-2 w-fit transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Trip
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-3">
          {trips.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedTripId(t.id)}
              className={`p-3.5 rounded-2xl border cursor-pointer transition flex gap-3.5 ${
                selectedTrip?.id === t.id
                  ? 'bg-white dark:bg-[#161B1A] border-[#1B3B36] shadow-sm'
                  : 'bg-white/60 dark:bg-[#161B1A]/60 border-stone-200/80 dark:border-stone-800 hover:border-stone-300'
              }`}
            >
              <img src={t.coverImage} alt={t.destination} className="w-16 h-16 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm text-stone-900 dark:text-stone-100 truncate">{t.destination}</h3>
                <p className="text-xs text-stone-500 mt-0.5">{t.startDate} — {t.endDate}</p>
                <p className="text-xs font-medium text-[#1B3B36] dark:text-emerald-400 mt-1">{t.travelers} travelers · {t.currency} {t.budget.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-8">
          {selectedTrip ? (
            <div className="rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 space-y-6">
              <div className="relative h-56">
                <img src={selectedTrip.coverImage} alt={selectedTrip.destination} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 text-white">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">{selectedTrip.destination}</h2>
                    <p className="text-xs text-stone-200 mt-0.5">{selectedTrip.startDate} to {selectedTrip.endDate} · {selectedTrip.style}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowShareModal(true)} className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-medium flex items-center gap-1 cursor-pointer">
                      <Share2 className="w-3.5 h-3.5" /> Share
                    </button>
                    <button onClick={() => handleDuplicateTrip(selectedTrip)} className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-medium flex items-center gap-1 cursor-pointer">
                      <Copy className="w-3.5 h-3.5" /> Duplicate
                    </button>
                    <button onClick={() => handleDeleteTrip(selectedTrip.id)} className="px-2.5 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-xs font-medium cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-[#1B3B36] dark:text-emerald-400" /> Base / Hotel
                      </p>
                      {!editingBaseLocation && (
                        <button
                          type="button"
                          onClick={() => {
                            setBaseLocationDraft(selectedTrip.startingLocation || selectedTrip.accommodation || '');
                            setEditingBaseLocation(true);
                          }}
                          className="text-xs font-medium text-[#1B3B36] dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                    {editingBaseLocation ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={baseLocationDraft}
                          onChange={(e) => setBaseLocationDraft(e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-600 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setTrips((prev) =>
                              prev.map((t) =>
                                t.id === selectedTrip.id
                                  ? { ...t, startingLocation: baseLocationDraft.trim(), accommodation: baseLocationDraft.trim() || t.accommodation }
                                  : t
                              )
                            );
                            setEditingBaseLocation(false);
                            showToast('Base location updated.');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#1B3B36] text-white text-xs font-medium cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                        {selectedTrip.startingLocation || selectedTrip.accommodation}
                      </p>
                    )}
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-[#1B3B36] dark:text-emerald-400" /> Transit
                    </p>
                    <p className="text-sm font-medium text-stone-900 dark:text-stone-100 mt-2">{selectedTrip.transportation}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-base text-stone-900 dark:text-stone-100">Daily Itinerary</h3>
                  {(selectedTrip.itinerary || []).map((day) => (
                    <div key={day.day} className="rounded-xl border border-stone-200/80 dark:border-stone-800 overflow-hidden">
                      <div className="px-5 py-3 bg-stone-50/70 dark:bg-stone-900/50 font-semibold text-sm text-stone-900 dark:text-stone-100 border-b border-stone-200/80 dark:border-stone-800">
                        <span className="text-[#B07D5B] mr-2">Day {day.day}</span> {day.title}
                      </div>
                      <div className="divide-y divide-stone-100 dark:divide-stone-800">
                        {(day.items || []).length === 0 ? (
                          <p className="p-5 text-xs text-stone-400">No activities scheduled yet. Use AI Planner to populate.</p>
                        ) : (
                          day.items.map((it) => (
                            <div key={it.id} className="p-4 flex items-center justify-between text-sm">
                              <div className="flex gap-4">
                                <span className="text-xs font-semibold text-[#1B3B36] dark:text-emerald-400 w-12 shrink-0 tabular-nums">{it.time}</span>
                                <div>
                                  <p className="font-medium text-stone-900 dark:text-stone-100">{it.title}</p>
                                  <p className="text-xs text-stone-500">{it.type} · {it.duration}</p>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 tabular-nums">${it.cost}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-stone-300 text-stone-500">Select or create a trip to get started.</div>
          )}
        </div>
      </div>
    </div>
  );

  const renderBudget = () => {
    const remaining = targetBudget - totalSpent;
    const pct = Math.min(100, Math.round((totalSpent / (targetBudget || 1)) * 100));
    return (
      <div className="space-y-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Finance</p>
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Budget Tracker</h1>
          </div>
          <div className="flex gap-2.5">
            <select value={budgetTripFilter} onChange={(e) => setBudgetTripFilter(e.target.value)} className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-[#161B1A] border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-100">
              <option value="all">All Trips</option>
              {trips.map((t) => <option key={t.id} value={t.id}>{t.destination}</option>)}
            </select>
            <select value={displayCurrency} onChange={(e) => setDisplayCurrency(e.target.value)} className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-[#161B1A] border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-100">
              {Object.keys(CURRENCY_RATES).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Total Budget</p>
            <p className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-2 tabular-nums">{displayCurrency} {Math.round(targetBudget).toLocaleString()}</p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Spent</p>
            <p className="text-2xl font-bold text-[#B07D5B] mt-2 tabular-nums">{displayCurrency} {Math.round(totalSpent).toLocaleString()}</p>
            <div className="w-full h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full mt-4 overflow-hidden">
              <div className="h-full bg-[#1B3B36] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Remaining</p>
            <p className={`text-2xl font-bold mt-2 tabular-nums ${remaining >= 0 ? 'text-[#1B3B36] dark:text-emerald-400' : 'text-red-600'}`}>
              {displayCurrency} {Math.round(remaining).toLocaleString()}
            </p>
            <p className="text-xs text-stone-400 mt-1">{pct}% allocated</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800">
            <h3 className="font-semibold text-stone-900 dark:text-stone-100 mb-4">Allocation by Category</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={spendingByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={58} outerRadius={86} paddingAngle={2}>
                    {spendingByCategory.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#78716C'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <form onSubmit={handleAddExpense} className="p-4 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 flex flex-wrap gap-2.5 items-end">
              <div className="flex-1 min-w-[140px]">
                <label className="text-[11px] font-medium text-stone-500">Description</label>
                <input type="text" value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} placeholder="Dinner at..." className="w-full px-3 py-2 rounded-xl text-sm bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700" required />
              </div>
              <div className="w-32">
                <label className="text-[11px] font-medium text-stone-500">Category</label>
                <select value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="w-full px-2.5 py-2 rounded-xl text-sm bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700">
                  {Object.keys(CATEGORY_COLORS).map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="w-28">
                <label className="text-[11px] font-medium text-stone-500">Amount</label>
                <input type="number" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} placeholder="45" className="w-full px-3 py-2 rounded-xl text-sm bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700" required />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1B3B36] hover:bg-[#142C28] text-white font-medium text-sm cursor-pointer">
                Add
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 overflow-hidden divide-y divide-stone-100 dark:divide-stone-800">
              {filteredExpenses.map((ex) => (
                <div key={ex.id} className="p-4 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[ex.category] || '#78716C' }} />
                    <div>
                      <p className="font-medium text-stone-900 dark:text-stone-100">{ex.title}</p>
                      <p className="text-xs text-stone-500">{ex.category} · {ex.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-stone-800 dark:text-stone-200 tabular-nums">{ex.currency} {ex.amount}</span>
                    <button onClick={() => handleDeleteExpense(ex.id)} className="text-stone-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBookings = () => (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Reservations</p>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Stays & Flights</h1>
        </div>
        <button
          onClick={() => setShowApiGuide(true)}
          className="px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-1.5 w-fit cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" /> API Integration Guide
        </button>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Curated Stays</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SAMPLE_HOTELS.filter((h) => hotelFilter === 'All' || h.type === hotelFilter).map((h) => (
            <div key={h.id} className="group rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 hover:shadow-md transition">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={h.image} alt={h.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
              </div>
              <div className="p-4 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B07D5B]">{h.type}</p>
                <h3 className="font-semibold text-sm text-stone-900 dark:text-stone-100">{h.name}</h3>
                <p className="text-xs text-stone-500">{h.location}</p>
                <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800 text-xs">
                  <span className="font-semibold text-stone-900 dark:text-stone-100">~€{h.price}<span className="text-stone-400 font-normal">/night</span></span>
                  <span className="flex items-center gap-1 font-medium"><Star className="w-3 h-3 fill-[#B07D5B] text-[#B07D5B]" /> {h.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Estimated Flight Routes</h2>
        <div className="space-y-3">
          {SAMPLE_FLIGHTS.map((f) => (
            <div key={f.id} className="p-4 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-[#1B3B36] dark:text-emerald-400">
                  <Plane className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-stone-900 dark:text-stone-100">{f.from} → {f.to} · {f.airline}</p>
                  <p className="text-xs text-stone-500">{f.depart} – {f.arrive} · {f.duration} · {f.stops}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-base font-bold text-[#1B3B36] dark:text-emerald-400 tabular-nums">~€{f.price}</p>
                <button
                  onClick={() => showToast(`Saved ${f.airline} estimate.`)}
                  className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-medium cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderCommunity = () => (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Journal</p>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Community Guides</h1>
        </div>
        <button
          onClick={() => setShowNewPostModal(true)}
          className="px-4 py-2.5 rounded-xl bg-[#1B3B36] hover:bg-[#142C28] text-white font-medium text-sm flex items-center gap-2 w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Share a Guide
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {communityPosts.map((post) => (
          <article key={post.id} className="group rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 hover:shadow-md transition">
            <div className="aspect-[16/10] overflow-hidden">
              <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1B3B36] text-white text-xs font-semibold flex items-center justify-center">{post.avatar}</div>
                  <div>
                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">{post.author}</p>
                    <p className="text-[11px] text-stone-500">{post.location} · {post.date}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B07D5B]">{post.category}</span>
              </div>
              <h3 className="font-semibold text-lg text-stone-900 dark:text-stone-100">{post.title}</h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">{post.content}</p>
              <button
                onClick={() => setCommunityPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, likes: p.likes + 1 } : p))}
                className="inline-flex items-center gap-1.5 pt-2 text-xs font-medium text-stone-500 hover:text-[#1B3B36] cursor-pointer"
              >
                <ThumbsUp className="w-3.5 h-3.5" /> {post.likes}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );

  const renderTools = () => {
    const converted = ((convAmount / CURRENCY_RATES[convFrom]) * CURRENCY_RATES[convTo]).toFixed(2);
    return (
      <div className="space-y-8 pb-12">
        <div className="border-b border-stone-200/80 dark:border-stone-800 pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B07D5B]">Utilities</p>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-1">Travel Tools</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 space-y-4">
            <h3 className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2"><Luggage className="w-4 h-4 text-[#1B3B36]" /> Packing Checklist</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPackingItem.item.trim()) return;
                setPackingList((p) => [{ id: `pk-${Date.now()}`, ...newPackingItem, checked: false }, ...p]);
                setNewPackingItem({ ...newPackingItem, item: '' });
              }}
              className="flex gap-2"
            >
              <input type="text" value={newPackingItem.item} onChange={(e) => setNewPackingItem({ ...newPackingItem, item: e.target.value })} placeholder="Add item..." className="flex-1 px-3.5 py-2 rounded-xl text-sm bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1B3B36] text-white text-sm font-medium cursor-pointer">Add</button>
            </form>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {packingList.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/50">
                  <label className="flex items-center gap-3 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={p.checked}
                      onChange={() => setPackingList((list) => list.map((x) => x.id === p.id ? { ...x, checked: !x.checked } : x))}
                      className="rounded accent-[#1B3B36] w-4 h-4"
                    />
                    <span className={p.checked ? 'line-through text-stone-400' : 'text-stone-800 dark:text-stone-100'}>{p.item}</span>
                  </label>
                  <button onClick={() => setPackingList((list) => list.filter((x) => x.id !== p.id))} className="text-stone-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 space-y-4">
              <h3 className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2"><ArrowRightLeft className="w-4 h-4 text-[#B07D5B]" /> Currency Converter</h3>
              <div className="grid grid-cols-3 gap-2.5">
                <input type="number" value={convAmount} onChange={(e) => setConvAmount(Number(e.target.value) || 0)} className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm" />
                <select value={convFrom} onChange={(e) => setConvFrom(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm">
                  {Object.keys(CURRENCY_RATES).map((c) => <option key={c}>{c}</option>)}
                </select>
                <select value={convTo} onChange={(e) => setConvTo(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm">
                  {Object.keys(CURRENCY_RATES).map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="p-5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/60 text-center">
                <p className="text-2xl font-bold text-[#1B3B36] dark:text-emerald-400 tabular-nums">{convAmount} {convFrom} = {converted} {convTo}</p>
                <p className="text-[11px] text-stone-400 mt-1">Approximate reference rate</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 space-y-3">
              <h3 className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2"><Phone className="w-4 h-4 text-stone-500" /> Emergency Contacts</h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs text-stone-600 dark:text-stone-300">
                <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/50"><strong>Europe (EU):</strong> 112</div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/50"><strong>USA / Canada:</strong> 911</div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/50"><strong>Japan:</strong> 110 / 119</div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/50"><strong>New Zealand:</strong> 111</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProfile = () => (
    <div className="space-y-8 pb-12">
      <div className="p-8 rounded-2xl bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-[#1B3B36] text-white text-xl font-semibold flex items-center justify-center shrink-0">
          {profile.avatar}
        </div>
        <div className="flex-1 text-center sm:text-left space-y-1">
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">{profile.name}</h1>
          <p className="text-sm text-stone-500 dark:text-stone-400">{profile.bio}</p>
          <p className="text-xs font-medium text-[#B07D5B] pt-1">{profile.preferences}</p>
        </div>
        <div className="flex gap-8 text-center">
          <div><p className="text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">{profile.countriesCount}</p><p className="text-xs text-stone-500">Countries</p></div>
          <div><p className="text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">{trips.length}</p><p className="text-xs text-stone-500">Trips</p></div>
          <div><p className="text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">{savedDestIds.length}</p><p className="text-xs text-stone-500">Saved</p></div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Visited Regions</h2>
        <WorldMap
          mode="profile"
          destinations={[]}
          visitedCountries={profile.visitedRegions}
          onToggleCountry={(region) => {
            setProfile((p) => {
              const exists = p.visitedRegions.includes(region);
              return {
                ...p,
                visitedRegions: exists ? p.visitedRegions.filter((r) => r !== region) : [...p.visitedRegions, region]
              };
            });
          }}
          darkMode={darkMode}
        />
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Saved Destinations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DESTINATIONS.filter((d) => savedDestIds.includes(d.id)).map((dest) => (
            <div key={dest.id} onClick={() => setSelectedDest(dest)} className="cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-[#161B1A] border border-stone-200/80 dark:border-stone-800 hover:shadow-md transition">
              <img src={dest.image} alt={dest.name} className="w-full h-36 object-cover" />
              <div className="p-3.5">
                <p className="font-semibold text-sm text-stone-900 dark:text-stone-100">{dest.name}</p>
                <p className="text-xs text-stone-500">{dest.country}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ---------------------------------------------------------------------------
  // 9. MAIN SHELL
  // ---------------------------------------------------------------------------
  return (
    <div className={darkMode ? 'dark' : ''} style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E1211] text-stone-900 dark:text-stone-100 flex flex-col md:flex-row transition-colors duration-200">
        {/* Minimalist Desktop Sidebar */}
        <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-white dark:bg-[#121716] border-r border-stone-200/80 dark:border-stone-800/80 px-4 py-6 sticky top-0 h-screen justify-between">
          <div className="space-y-8">
            <div className="flex items-center gap-2.5 px-2.5 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className="w-8 h-8 rounded-lg bg-[#1B3B36] flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-base font-bold tracking-[0.06em] text-stone-900 dark:text-stone-100" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                WANDERLY
              </span>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-[#1B3B36] text-white'
                        : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/70 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {darkMode ? 'Light appearance' : 'Dark appearance'}
          </button>
        </aside>

        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-5 py-3.5 bg-[#FAF9F6]/95 dark:bg-[#0E1211]/95 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center gap-2" onClick={() => setActiveTab('home')}>
            <div className="w-7 h-7 rounded-lg bg-[#1B3B36] flex items-center justify-center text-white">
              <Compass className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-[0.06em] text-sm" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>WANDERLY</span>
          </div>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full bg-stone-200/60 dark:bg-stone-800">
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10 pb-24 md:pb-12 max-w-[1400px] w-full mx-auto">
          {activeTab === 'home' && renderHome()}
          {activeTab === 'explore' && renderExplore()}
          {activeTab === 'planner' && renderPlanner()}
          {activeTab === 'trips' && renderTrips()}
          {activeTab === 'budget' && renderBudget()}
          {activeTab === 'bookings' && renderBookings()}
          {activeTab === 'community' && renderCommunity()}
          {activeTab === 'tools' && renderTools()}
          {activeTab === 'profile' && renderProfile()}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex justify-around bg-white/95 dark:bg-[#121716]/95 backdrop-blur-md border-t border-stone-200/80 dark:border-stone-800 py-2 px-1">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'explore', label: 'Explore', icon: Compass },
            { id: 'planner', label: 'AI Plan', icon: Sparkles },
            { id: 'trips', label: 'Trips', icon: Briefcase },
            { id: 'budget', label: 'Budget', icon: Wallet }
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium ${
                  active ? 'text-[#1B3B36] dark:text-emerald-400' : 'text-stone-400'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.8} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Destination Detail Modal */}
        {selectedDest && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setSelectedDest(null)}>
            <div className="bg-white dark:bg-[#161B1A] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 dark:border-stone-800" onClick={(e) => e.stopPropagation()}>
              <div className="relative h-64">
                <img src={selectedDest.image} alt={selectedDest.name} className="w-full h-full object-cover" />
                <button onClick={() => setSelectedDest(null)} className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-stone-900 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B07D5B]">{selectedDest.country}</p>
                    <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">{selectedDest.name}</h2>
                    <p className="text-xs text-stone-500 mt-1">Best: {selectedDest.bestTime} · ~${selectedDest.dailyCost}/day</p>
                  </div>
                  <button onClick={() => toggleSaveDest(selectedDest.id)} className="p-2.5 rounded-full bg-stone-100 dark:bg-stone-800 cursor-pointer">
                    <Heart className={`w-5 h-5 ${savedDestIds.includes(selectedDest.id) ? 'fill-[#B07D5B] text-[#B07D5B]' : 'text-stone-500'}`} />
                  </button>
                </div>
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">{selectedDest.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/60">
                    <p className="font-semibold text-stone-900 dark:text-stone-100 mb-2">Highlights</p>
                    <ul className="space-y-1 text-stone-600 dark:text-stone-300 list-disc list-inside">{selectedDest.attractions.map((a) => <li key={a}>{a}</li>)}</ul>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-stone-900/60">
                    <p className="font-semibold text-stone-900 dark:text-stone-100 mb-2">Hidden Gems</p>
                    <ul className="space-y-1 text-stone-600 dark:text-stone-300 list-disc list-inside">{selectedDest.hiddenGems.map((g) => <li key={g}>{g}</li>)}</ul>
                  </div>
                </div>
                <p className="text-xs text-stone-500"><strong>Visa:</strong> {selectedDest.visa} · <strong>Emergency:</strong> {selectedDest.emergency}</p>
                <button
                  onClick={() => {
                    setAiForm((p) => ({ ...p, destination: `${selectedDest.name}, ${selectedDest.country}` }));
                    setSelectedDest(null);
                    setActiveTab('planner');
                  }}
                  className="w-full py-3 rounded-xl bg-[#1B3B36] hover:bg-[#142C28] text-white font-medium text-sm cursor-pointer"
                >
                  Plan this trip with AI
                </button>
              </div>
            </div>
          </div>
        )}

        {/* New Trip Modal */}
        {showNewTripModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowNewTripModal(false)}>
            <form onSubmit={handleCreateTrip} className="bg-white dark:bg-[#161B1A] rounded-3xl max-w-md w-full p-6 space-y-4 border border-stone-200 dark:border-stone-800" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Create New Trip</h3>
              <input type="text" placeholder="Destination (e.g., Amalfi Coast, Italy)" value={newTripForm.destination} onChange={(e) => setNewTripForm({ ...newTripForm, destination: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm" required />
              <input type="text" placeholder="Base Hotel / Starting Location" value={newTripForm.startingLocation} onChange={(e) => setNewTripForm({ ...newTripForm, startingLocation: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Budget" value={newTripForm.budget} onChange={(e) => setNewTripForm({ ...newTripForm, budget: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm" />
                <select value={newTripForm.currency} onChange={(e) => setNewTripForm({ ...newTripForm, currency: e.target.value })} className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm">
                  {Object.keys(CURRENCY_RATES).map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowNewTripModal(false)} className="px-4 py-2 rounded-xl text-sm text-stone-500 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#1B3B36] text-white text-sm font-medium cursor-pointer">Create</button>
              </div>
            </form>
          </div>
        )}

        {/* Share Trip Modal */}
        {showShareModal && selectedTrip && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowShareModal(false)}>
            <div className="bg-white dark:bg-[#161B1A] rounded-3xl max-w-md w-full p-6 space-y-4 border border-stone-200 dark:border-stone-800" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Share {selectedTrip.destination}</h3>
              <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 text-xs font-mono break-all text-stone-600 dark:text-stone-300">
                https://wanderly-app-couy.netlify.app/trip/{selectedTrip.id}
              </div>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(`https://wanderly-app-couy.netlify.app/trip/${selectedTrip.id}`);
                  showToast('Share link copied.');
                  setShowShareModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#1B3B36] text-white font-medium text-sm cursor-pointer"
              >
                Copy Link
              </button>
            </div>
          </div>
        )}

        {/* New Community Post Modal */}
        {showNewPostModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowNewPostModal(false)}>
            <form onSubmit={handleAddCommunityPost} className="bg-white dark:bg-[#161B1A] rounded-3xl max-w-md w-full p-6 space-y-4 border border-stone-200 dark:border-stone-800" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Share a Travel Guide</h3>
              <input type="text" placeholder="Title" value={newPost.title} onChange={(e) => setNewPost({ ...newPost, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm" required />
              <input type="text" placeholder="Location" value={newPost.location} onChange={(e) => setNewPost({ ...newPost, location: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm" />
              <textarea rows="3" placeholder="Share your best local tips..." value={newPost.content} onChange={(e) => setNewPost({ ...newPost, content: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm" required />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowNewPostModal(false)} className="px-4 py-2 rounded-xl text-sm text-stone-500 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#1B3B36] text-white text-sm font-medium cursor-pointer">Publish</button>
              </div>
            </form>
          </div>
        )}

        {/* API Guide Modal */}
        {showApiGuide && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowApiGuide(false)}>
            <div className="bg-white dark:bg-[#161B1A] rounded-3xl max-w-lg w-full p-6 space-y-3 border border-stone-200 dark:border-stone-800" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100">Connecting Live Travel APIs</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Replace sample flight and hotel estimates with real-time pricing using:
              </p>
              <ul className="text-xs text-stone-600 dark:text-stone-300 list-disc list-inside space-y-1.5">
                <li><strong>Amadeus API</strong> — Live flight offers & hotel search.</li>
                <li><strong>Duffel / Skyscanner</strong> — Global fare comparisons.</li>
                <li><strong>Google Places API</strong> — Live ratings, photos & hours.</li>
              </ul>
              <button onClick={() => setShowApiGuide(false)} className="w-full py-2.5 rounded-xl bg-[#1B3B36] text-white text-sm font-medium cursor-pointer mt-2">Close</button>
            </div>
          </div>
        )}

        {/* Refined Toast */}
        {toast && (
          <div className="fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-medium shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#D9A782]" />
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}