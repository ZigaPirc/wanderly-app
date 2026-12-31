import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Compass, Home, Sparkles, Briefcase, Wallet, Plane, Users, Wrench, User,
  Search, MapPin, Calendar, DollarSign, Sun, Moon, Heart, Plus, Trash2,
  Edit3, Copy, Share2, Check, X, ChevronRight, ChevronDown, ChevronUp,
  Star, Clock, Globe, Shield, Phone, CloudSun, ArrowRightLeft, FileText,
  Luggage, BedDouble, Navigation, Filter, RefreshCw, AlertCircle, Bookmark,
  CheckCircle2, Menu, ExternalLink, Info, ThumbsUp, Send, Award, Eye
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
    bestTime: 'April–May (Tulips) & September–October',
    visa: 'Schengen Area rules apply. Visa-free for EU/US/UK/CA up to 90 days.',
    coords: { x: 478, y: 122 },
    image: 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=1000&q=80',
    description: 'Picturesque canal-ringed capital renowned for historic gable houses, world-class art museums, cozy cafés, and effortless cycling culture.',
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
    bestTime: 'May–September',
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
    bestTime: 'April–June & September–October',
    visa: 'Schengen Area rules apply.',
    coords: { x: 468, y: 136 },
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=80',
    description: 'The City of Light enchants with timeless architecture, world-renowned gastronomy, grand boulevards, and romantic Seine sunsets.',
    attractions: ['Eiffel Tower', 'Louvre Museum', 'Montmartre & Sacré-Cœur', 'Musée d’Orsay'],
    hiddenGems: ['Passage des Panoramas', 'Promenade Plantée', 'Square du Vert-Galant'],
    avgTemp: { spring: '15°C', summer: '25°C', autumn: '16°C', winter: '6°C' },
    timezone: 'Europe/Paris',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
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
    bestTime: 'April–June & September–October',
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
    id: 'barcelona',
    name: 'Barcelona',
    country: 'Spain',
    continent: 'Europe',
    climate: 'Mediterranean',
    budgetTier: 'Moderate',
    dailyCost: 140,
    rating: 4.8,
    reviews: 19600,
    style: ['Cultural', 'Relaxing', 'Adventure'],
    activities: ['Beaches', 'Architecture', 'Food Tours', 'Nightlife'],
    bestTime: 'May–June & September–October',
    visa: 'Schengen Area rules apply.',
    coords: { x: 465, y: 162 },
    image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1000&q=80',
    description: 'Sun-drenched Mediterranean metropolis celebrated for Gaudí’s surreal architecture, golden beaches, and vibrant tapas culture.',
    attractions: ['Sagrada Família', 'Park Güell', 'Gothic Quarter', 'Barceloneta Beach'],
    hiddenGems: ['Bunkers del Carmel Sunset', 'Hospital de Sant Pau', 'El Born Wine Bars'],
    avgTemp: { spring: '18°C', summer: '28°C', autumn: '21°C', winter: '12°C' },
    timezone: 'Europe/Madrid',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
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
    bestTime: 'April–June & September–October',
    visa: 'Schengen Area rules apply.',
    coords: { x: 438, y: 168 },
    image: 'https://images.unsplash.com/photo-1585208798174-6cedd86e019a?auto=format&fit=crop&w=1000&q=80',
    description: 'Hilly Atlantic capital famed for pastel tiled facades, vintage yellow trams, soulful fado music, and golden miradouro viewpoints.',
    attractions: ['Belém Tower', 'Alfama District', 'Tram 28', 'LX Factory'],
    hiddenGems: ['Miradouro de Santa Luzia', 'Sintra Day Trip', 'Príncipe Real Gardens'],
    avgTemp: { spring: '19°C', summer: '27°C', autumn: '21°C', winter: '14°C' },
    timezone: 'Europe/Lisbon',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'prague',
    name: 'Prague',
    country: 'Czech Republic',
    continent: 'Europe',
    climate: 'Temperate',
    budgetTier: 'Budget',
    dailyCost: 90,
    rating: 4.8,
    reviews: 15200,
    style: ['Cultural', 'Romantic', 'Backpacking'],
    activities: ['History', 'Architecture', 'Food Tours', 'Photography'],
    bestTime: 'May–September',
    visa: 'Schengen Area rules apply.',
    coords: { x: 504, y: 130 },
    image: 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=1000&q=80',
    description: 'Fairytale Bohemian capital known for gothic spires, cobblestone squares, Charles Bridge at dawn, and rich café heritage.',
    attractions: ['Charles Bridge', 'Prague Castle', 'Old Town Astronomical Clock', 'Vltava River'],
    hiddenGems: ['Letná Park Beer Garden', 'Vrtba Garden', 'Vinohrady District'],
    avgTemp: { spring: '14°C', summer: '24°C', autumn: '13°C', winter: '2°C' },
    timezone: 'Europe/Prague',
    currency: 'CZK',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'vienna',
    name: 'Vienna',
    country: 'Austria',
    continent: 'Europe',
    climate: 'Temperate',
    budgetTier: 'Moderate',
    dailyCost: 135,
    rating: 4.8,
    reviews: 10850,
    style: ['Cultural', 'Luxury', 'Relaxing'],
    activities: ['Museums', 'Music', 'Cafés', 'Architecture'],
    bestTime: 'April–May, September & December (Markets)',
    visa: 'Schengen Area rules apply.',
    coords: { x: 510, y: 136 },
    image: 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?auto=format&fit=crop&w=1000&q=80',
    description: 'Imperial capital of classical music, grand coffeehouses, baroque palaces, and lush Danube vineyards.',
    attractions: ['Schönbrunn Palace', 'St. Stephen’s Cathedral', 'Belvedere Palace', 'Naschmarkt'],
    hiddenGems: ['Café Central Mornings', 'Kahlenberg Vineyard Walk', 'Hundertwasserhaus'],
    avgTemp: { spring: '15°C', summer: '25°C', autumn: '14°C', winter: '3°C' },
    timezone: 'Europe/Vienna',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'berlin',
    name: 'Berlin',
    country: 'Germany',
    continent: 'Europe',
    climate: 'Temperate',
    budgetTier: 'Moderate',
    dailyCost: 115,
    rating: 4.7,
    reviews: 14900,
    style: ['Cultural', 'Adventure', 'Backpacking'],
    activities: ['Museums', 'Nightlife', 'Street Art', 'History'],
    bestTime: 'May–September',
    visa: 'Schengen Area rules apply.',
    coords: { x: 496, y: 122 },
    image: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=1000&q=80',
    description: 'Bold, creative metropolis mixing pivotal modern history, cutting-edge galleries, riverside parks, and eclectic neighborhoods.',
    attractions: ['Brandenburg Gate', 'Museum Island', 'East Side Gallery', 'Reichstag Dome'],
    hiddenGems: ['Tempelhofer Feld Sunset', 'Kreuzberg Food Markets', 'Clärchens Ballhaus'],
    avgTemp: { spring: '14°C', summer: '24°C', autumn: '13°C', winter: '3°C' },
    timezone: 'Europe/Berlin',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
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
    bestTime: 'May–September',
    visa: 'Schengen Area rules apply.',
    coords: { x: 506, y: 144 },
    image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
    description: 'Charming, green European capital framed by the emerald Ljubljanica River, Plečnik bridges, hilltop castle, and nearby Lake Bled.',
    attractions: ['Ljubljana Castle', 'Triple Bridge & Prešeren Square', 'Tivoli Park', 'Central Market'],
    hiddenGems: ['Metelkova Art District', 'Lake Bled Day Trip', 'Špica Riverbank Sunset'],
    avgTemp: { spring: '15°C', summer: '26°C', autumn: '14°C', winter: '3°C' },
    timezone: 'Europe/Ljubljana',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'dubrovnik',
    name: 'Dubrovnik',
    country: 'Croatia',
    continent: 'Europe',
    climate: 'Mediterranean',
    budgetTier: 'Moderate',
    dailyCost: 140,
    rating: 4.8,
    reviews: 10940,
    style: ['Romantic', 'Cultural', 'Relaxing'],
    activities: ['Beaches', 'History', 'Kayaking', 'Photography'],
    bestTime: 'May–June & September–October',
    visa: 'Schengen Area rules apply.',
    coords: { x: 516, y: 158 },
    image: 'https://images.unsplash.com/photo-1555990538-c48ab0a194b5?auto=format&fit=crop&w=1000&q=80',
    description: 'The Pearl of the Adriatic captivates with limestone medieval city walls, terracotta rooftops, and crystal-clear turquoise coves.',
    attractions: ['Old Town City Walls', 'Stradun Promenade', 'Mount Srđ Cable Car', 'Lokrum Island'],
    hiddenGems: ['Buža Cliff Bar', 'Pasjača Beach', 'Elafiti Islands Boat Day'],
    avgTemp: { spring: '18°C', summer: '29°C', autumn: '20°C', winter: '11°C' },
    timezone: 'Europe/Zagreb',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
  },
  {
    id: 'athens',
    name: 'Athens',
    country: 'Greece',
    continent: 'Europe',
    climate: 'Mediterranean',
    budgetTier: 'Budget',
    dailyCost: 95,
    rating: 4.7,
    reviews: 12100,
    style: ['Cultural', 'Backpacking', 'Adventure'],
    activities: ['History', 'Food Tours', 'Walking', 'Photography'],
    bestTime: 'April–June & September–October',
    visa: 'Schengen Area rules apply.',
    coords: { x: 528, y: 168 },
    image: 'https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=1000&q=80',
    description: 'Cradle of Western civilization uniting ancient Acropolis ruins, rooftop tavernas, sunlit neighborhoods, and Aegean island ferries.',
    attractions: ['Acropolis & Parthenon', 'Acropolis Museum', 'Plaka District', 'Ancient Agora'],
    hiddenGems: ['Anafiotika Village', 'Mount Lycabettus Sunset', 'Stavros Niarchos Park'],
    avgTemp: { spring: '21°C', summer: '33°C', autumn: '23°C', winter: '13°C' },
    timezone: 'Europe/Athens',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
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
    bestTime: 'June–August (Midnight Sun) | Oct–Mar (Aurora)',
    visa: 'Schengen Area rules apply.',
    coords: { x: 416, y: 78 },
    image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=1000&q=80',
    description: 'Northernmost capital of a sovereign state and gateway to roaring waterfalls, geothermal lagoons, glaciers, and the aurora borealis.',
    attractions: ['Hallgrímskirkja', 'Blue Lagoon', 'Golden Circle', 'Harpa Concert Hall'],
    hiddenGems: ['Sky Lagoon Infinity Pool', 'Perlan Museum', 'Nauthólsvík Geothermal Beach'],
    avgTemp: { spring: '5°C', summer: '14°C', autumn: '6°C', winter: '1°C' },
    timezone: 'Atlantic/Reykjavik',
    currency: 'ISK',
    emergency: 'Emergency: 112'
  },
  {
    id: 'new-york',
    name: 'New York',
    country: 'United States',
    continent: 'North America',
    climate: 'Temperate',
    budgetTier: 'Luxury',
    dailyCost: 245,
    rating: 4.8,
    reviews: 31200,
    style: ['Cultural', 'Luxury', 'Family'],
    activities: ['Shopping', 'Museums', 'Theater', 'Food Tours'],
    bestTime: 'April–June & September–November',
    visa: 'ESTA required for Visa Waiver Program countries.',
    coords: { x: 252, y: 152 },
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1000&q=80',
    description: 'Electric metropolis of iconic skylines, Central Park strolls, Broadway shows, world-class museums, and global dining.',
    attractions: ['Central Park', 'Top of the Rock', 'Statue of Liberty', 'Metropolitan Museum'],
    hiddenGems: ['The High Line at Dusk', 'DUMBO Waterfront', 'West Village Jazz Clubs'],
    avgTemp: { spring: '15°C', summer: '28°C', autumn: '16°C', winter: '3°C' },
    timezone: 'America/New_York',
    currency: 'USD',
    emergency: 'Emergency: 911'
  },
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    country: 'United States',
    continent: 'North America',
    climate: 'Mediterranean',
    budgetTier: 'Luxury',
    dailyCost: 215,
    rating: 4.6,
    reviews: 18400,
    style: ['Relaxing', 'Luxury', 'Family'],
    activities: ['Beaches', 'Surfing', 'Shopping', 'Photography'],
    bestTime: 'March–May & September–November',
    visa: 'ESTA required for Visa Waiver Program countries.',
    coords: { x: 145, y: 175 },
    image: 'https://images.unsplash.com/photo-1534190760961-74e8c1c5c3da?auto=format&fit=crop&w=1000&q=80',
    description: 'Sun-soaked Pacific hub of palm-lined boulevards, Santa Monica sunsets, Griffith Observatory views, and creative neighborhoods.',
    attractions: ['Griffith Observatory', 'Santa Monica Pier', 'Getty Center', 'Venice Canals'],
    hiddenGems: ['El Matador Beach', 'Silver Lake Coffee Crawl', 'Runyon Canyon Sunrise'],
    avgTemp: { spring: '21°C', summer: '28°C', autumn: '23°C', winter: '18°C' },
    timezone: 'America/Los_Angeles',
    currency: 'USD',
    emergency: 'Emergency: 911'
  },
  {
    id: 'miami',
    name: 'Miami',
    country: 'United States',
    continent: 'North America',
    climate: 'Tropical',
    budgetTier: 'Moderate',
    dailyCost: 190,
    rating: 4.7,
    reviews: 14600,
    style: ['Relaxing', 'Luxury', 'Adventure'],
    activities: ['Beaches', 'Nightlife', 'Art', 'Sailing'],
    bestTime: 'December–April',
    visa: 'ESTA required for Visa Waiver Program countries.',
    coords: { x: 234, y: 204 },
    image: 'https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?auto=format&fit=crop&w=1000&q=80',
    description: 'Vibrant coastal playground pairing Art Deco pastel architecture, turquoise Biscayne Bay waters, and Latin culinary energy.',
    attractions: ['South Beach', 'Wynwood Walls', 'Little Havana', 'Vizcaya Museum'],
    hiddenGems: ['Key Biscayne Lighthouse', 'Everglades Airboat Tour', 'Miami Design District'],
    avgTemp: { spring: '27°C', summer: '32°C', autumn: '28°C', winter: '24°C' },
    timezone: 'America/New_York',
    currency: 'USD',
    emergency: 'Emergency: 911'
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
    bestTime: 'March–May & October–November',
    visa: 'Visa-free up to 90 days for most EU, US, UK, CA, AU passports.',
    coords: { x: 848, y: 172 },
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1000&q=80',
    description: 'Electric fusion of neon-lit innovation, serene Shinto shrines, Michelin-starred ramen shops, and impeccable urban design.',
    attractions: ['Shibuya Crossing', 'Senso-ji Temple', 'Meiji Shrine', 'teamLab Planets'],
    hiddenGems: ['Yanaka Ginza Old Town', 'Shimokitazawa Vintage Shops', 'Omoide Yokocho'],
    avgTemp: { spring: '18°C', summer: '29°C', autumn: '20°C', winter: '9°C' },
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    emergency: 'Police: 110 | Ambulance: 119'
  },
  {
    id: 'seoul',
    name: 'Seoul',
    country: 'South Korea',
    continent: 'Asia',
    climate: 'Temperate',
    budgetTier: 'Moderate',
    dailyCost: 115,
    rating: 4.8,
    reviews: 15800,
    style: ['Cultural', 'Adventure', 'Backpacking'],
    activities: ['Food Tours', 'Shopping', 'Temples', 'Hiking'],
    bestTime: 'April–June & September–November',
    visa: 'K-ETA or visa-free depending on passport.',
    coords: { x: 816, y: 165 },
    image: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1000&q=80',
    description: 'Dynamic Korean capital marrying 600-year-old royal palaces with K-pop energy, bustling night markets, and scenic mountain trails.',
    attractions: ['Gyeongbokgung Palace', 'Bukchon Hanok Village', 'Myeongdong Night Market', 'N Seoul Tower'],
    hiddenGems: ['Ikseon-dong Hanok Cafés', 'Seongsu-dong Creative Hub', 'Bukhansan Ridge'],
    avgTemp: { spring: '17°C', summer: '29°C', autumn: '18°C', winter: '2°C' },
    timezone: 'Asia/Seoul',
    currency: 'KRW',
    emergency: 'Police: 112 | Ambulance: 119'
  },
  {
    id: 'bangkok',
    name: 'Bangkok',
    country: 'Thailand',
    continent: 'Asia',
    climate: 'Tropical',
    budgetTier: 'Budget',
    dailyCost: 60,
    rating: 4.8,
    reviews: 19400,
    style: ['Adventure', 'Backpacking', 'Cultural'],
    activities: ['Food Tours', 'Temples', 'Shopping', 'Nightlife'],
    bestTime: 'November–February',
    visa: 'Visa-free 30–60 days for most travelers.',
    coords: { x: 752, y: 248 },
    image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1000&q=80',
    description: 'Sensory-rich Southeast Asian capital where gilded riverside temples meet sizzling street food alleys and sleek rooftop bars.',
    attractions: ['Grand Palace', 'Wat Arun', 'Chatuchak Weekend Market', 'Chao Phraya River'],
    hiddenGems: ['Talat Noi Street Art', 'Bang Kachao Green Lung', 'Ari Café Quarter'],
    avgTemp: { spring: '34°C', summer: '32°C', autumn: '31°C', winter: '31°C' },
    timezone: 'Asia/Bangkok',
    currency: 'THB',
    emergency: 'Tourist Police: 1155 | Emergency: 191'
  },
  {
    id: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    continent: 'Asia',
    climate: 'Tropical',
    budgetTier: 'Luxury',
    dailyCost: 175,
    rating: 4.9,
    reviews: 16200,
    style: ['Luxury', 'Family', 'Cultural'],
    activities: ['Gardens', 'Food Tours', 'Architecture', 'Shopping'],
    bestTime: 'February–April',
    visa: 'Visa-free for most passports; SG Arrival Card required online.',
    coords: { x: 760, y: 282 },
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
    description: 'Futuristic Garden City famous for vertical supertree groves, world-class hawker centers, and seamless multicultural neighborhoods.',
    attractions: ['Gardens by the Bay', 'Marina Bay Sands', 'Jewel Changi', 'Lau Pa Sat Hawker'],
    hiddenGems: ['Tiong Bahru Art Deco', 'Southern Ridges Walk', 'Haji Lane Boutiques'],
    avgTemp: { spring: '31°C', summer: '31°C', autumn: '31°C', winter: '30°C' },
    timezone: 'Asia/Singapore',
    currency: 'SGD',
    emergency: 'Police: 999 | Ambulance: 995'
  },
  {
    id: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    continent: 'Asia',
    climate: 'Arid',
    budgetTier: 'Luxury',
    dailyCost: 220,
    rating: 4.7,
    reviews: 20500,
    style: ['Luxury', 'Family', 'Adventure'],
    activities: ['Desert', 'Shopping', 'Beaches', 'Architecture'],
    bestTime: 'November–March',
    visa: 'Free visa on arrival for EU, US, UK, CA, AU passports.',
    coords: { x: 632, y: 215 },
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80',
    description: 'Dazzling desert oasis pairing record-breaking skyscrapers, golden Arabian dunes, luxury beach clubs, and traditional spice souks.',
    attractions: ['Burj Khalifa', 'Desert Safari Dunes', 'Dubai Marina', 'Palm Jumeirah'],
    hiddenGems: ['Al Fahidi Historic Quarter', 'Alserkal Avenue Art District', 'Hatta Mountains'],
    avgTemp: { spring: '33°C', summer: '41°C', autumn: '35°C', winter: '24°C' },
    timezone: 'Asia/Dubai',
    currency: 'AED',
    emergency: 'Police: 999 | Ambulance: 998'
  },
  {
    id: 'cape-town',
    name: 'Cape Town',
    country: 'South Africa',
    continent: 'Africa',
    climate: 'Mediterranean',
    budgetTier: 'Moderate',
    dailyCost: 110,
    rating: 4.9,
    reviews: 11800,
    style: ['Adventure', 'Relaxing', 'Romantic'],
    activities: ['Hiking', 'Beaches', 'Wine Tasting', 'Wildlife'],
    bestTime: 'November–February (Summer)',
    visa: 'Visa-free 90 days for most European & North American passports.',
    coords: { x: 525, y: 404 },
    image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1000&q=80',
    description: 'Dramatic coastal jewel framed by Table Mountain, penguin-dotted beaches, Cape Winelands, and world-class ocean drives.',
    attractions: ['Table Mountain', 'Cape of Good Hope', 'Boulders Beach Penguins', 'V&A Waterfront'],
    hiddenGems: ['Chapman’s Peak Drive', 'Kirstenbosch Gardens', 'Bo-Kaap Colorful Streets'],
    avgTemp: { spring: '21°C', summer: '27°C', autumn: '22°C', winter: '17°C' },
    timezone: 'Africa/Johannesburg',
    currency: 'ZAR',
    emergency: 'Emergency: 112 / 10111'
  },
  {
    id: 'cairo',
    name: 'Cairo',
    country: 'Egypt',
    continent: 'Africa',
    climate: 'Arid',
    budgetTier: 'Budget',
    dailyCost: 70,
    rating: 4.6,
    reviews: 13400,
    style: ['Cultural', 'Adventure', 'Backpacking'],
    activities: ['History', 'Desert', 'Museums', 'Food Tours'],
    bestTime: 'October–April',
    visa: 'e-Visa or Visa on Arrival ($25 USD) for most nationalities.',
    coords: { x: 558, y: 212 },
    image: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1000&q=80',
    description: 'Timeless metropolis along the Nile home to the Great Pyramids of Giza, the Sphinx, vibrant bazaars, and millennia of wonder.',
    attractions: ['Pyramids of Giza', 'Grand Egyptian Museum', 'Khan el-Khalili Bazaar', 'Nile Felucca'],
    hiddenGems: ['Zamalek Island Cafés', 'Saqqara Step Pyramid', 'Al-Azhar Park Views'],
    avgTemp: { spring: '29°C', summer: '36°C', autumn: '30°C', winter: '20°C' },
    timezone: 'Africa/Cairo',
    currency: 'EGP',
    emergency: 'Police: 122 | Tourist Police: 126'
  },
  {
    id: 'sydney',
    name: 'Sydney',
    country: 'Australia',
    continent: 'Oceania',
    climate: 'Temperate',
    budgetTier: 'Moderate',
    dailyCost: 175,
    rating: 4.8,
    reviews: 15900,
    style: ['Relaxing', 'Adventure', 'Family'],
    activities: ['Beaches', 'Surfing', 'Sailing', 'Hiking'],
    bestTime: 'September–November & March–May',
    visa: 'eVisitor or ETA required for international visitors.',
    coords: { x: 878, y: 392 },
    image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1000&q=80',
    description: 'Sparkling harbor city blending iconic Opera House sails, legendary Bondi surf breaks, coastal cliff walks, and laid-back cafés.',
    attractions: ['Sydney Opera House', 'Harbour Bridge', 'Bondi to Coogee Walk', 'Taronga Zoo'],
    hiddenGems: ['Wendy’s Secret Garden', 'Manly Ferry Sunset', 'Blue Mountains Day Trip'],
    avgTemp: { spring: '22°C', summer: '27°C', autumn: '23°C', winter: '17°C' },
    timezone: 'Australia/Sydney',
    currency: 'AUD',
    emergency: 'Emergency: 000'
  },
  {
    id: 'rio-de-janeiro',
    name: 'Rio de Janeiro',
    country: 'Brazil',
    continent: 'South America',
    climate: 'Tropical',
    budgetTier: 'Moderate',
    dailyCost: 95,
    rating: 4.8,
    reviews: 14100,
    style: ['Adventure', 'Relaxing', 'Cultural'],
    activities: ['Beaches', 'Hiking', 'Photography', 'Nightlife'],
    bestTime: 'December–March & May–October',
    visa: 'Check latest e-Visa/visa-free status based on passport.',
    coords: { x: 342, y: 368 },
    image: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1000&q=80',
    description: 'Dazzling seaside city sculpted by emerald granite peaks, golden Copacabana sands, samba rhythms, and sweeping coastal vistas.',
    attractions: ['Christ the Redeemer', 'Sugarloaf Mountain', 'Ipanema Beach', 'Selarón Steps'],
    hiddenGems: ['Santa Teresa Tram', 'Parque Lage Courtyard', 'Arpoador Sunset Rock'],
    avgTemp: { spring: '26°C', summer: '31°C', autumn: '27°C', winter: '24°C' },
    timezone: 'America/Sao_Paulo',
    currency: 'BRL',
    emergency: 'Police: 190 | Ambulance: 192'
  },
  {
    id: 'buenos-aires',
    name: 'Buenos Aires',
    country: 'Argentina',
    continent: 'South America',
    climate: 'Temperate',
    budgetTier: 'Budget',
    dailyCost: 75,
    rating: 4.8,
    reviews: 10300,
    style: ['Cultural', 'Romantic', 'Foodie'],
    activities: ['Food Tours', 'Tango', 'Architecture', 'Nightlife'],
    bestTime: 'March–May & September–November',
    visa: 'Visa-free 90 days for most EU, US, UK, CA, AU passports.',
    coords: { x: 306, y: 406 },
    image: 'https://images.unsplash.com/photo-1589909202802-8f4aadce1849?auto=format&fit=crop&w=1000&q=80',
    description: 'Passionate South American capital blending European grand boulevards, historic bookstores, world-class steak, and late-night tango.',
    attractions: ['Recoleta Cemetery', 'La Boca Caminito', 'Teatro Colón', 'Palermo Soho'],
    hiddenGems: ['El Ateneo Grand Splendid', 'San Telmo Sunday Market', 'Tigre Delta Boats'],
    avgTemp: { spring: '20°C', summer: '29°C', autumn: '20°C', winter: '15°C' },
    timezone: 'America/Argentina/Buenos_Aires',
    currency: 'ARS',
    emergency: 'Emergency: 911'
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
    bestTime: 'March–May & October–November',
    visa: 'Visa-free up to 90 days for most EU, US, UK, CA, AU passports.',
    coords: { x: 830, y: 175 },
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80',
    description: 'Ancient capital of Japan celebrated for classical Buddhist temples, bamboo forests, traditional geisha districts, and kaiseki cuisine.',
    attractions: ['Fushimi Inari Taisha', 'Arashiyama Bamboo Grove', 'Kinkaku-ji Golden Pavilion', 'Gion District'],
    hiddenGems: ['Otagi Nenbutsu-ji Temple', 'Kurama to Kibune Mountain Hike', 'Pontocho Alley at Dawn'],
    avgTemp: { spring: '18°C', summer: '29°C', autumn: '19°C', winter: '6°C' },
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    emergency: 'Police: 110 | Ambulance: 119'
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
    bestTime: 'May–June & September–October',
    visa: 'Schengen Area rules apply. Visa-free for EU/US/UK/CA up to 90 days.',
    coords: { x: 535, y: 174 },
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1000&q=80',
    description: 'Iconic Aegean island famed for whitewashed cliffside villages, blue-domed churches, volcanic black-sand beaches, and dramatic sunsets.',
    attractions: ['Oia Sunset Viewpoint', 'Fira to Oia Cliff Walk', 'Red Beach', 'Akrotiri Ruins'],
    hiddenGems: ['Pyrgos Kallistis Village', 'Amoudi Bay Cliff Swimming', 'Santo Wines Terrace'],
    avgTemp: { spring: '20°C', summer: '29°C', autumn: '22°C', winter: '13°C' },
    timezone: 'Europe/Athens',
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
    bestTime: 'April–October (Dry Season)',
    visa: 'Visa on Arrival (VOA) available for 30 days (~$35 USD) for most nationalities.',
    coords: { x: 785, y: 310 },
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
    description: 'Lush Indonesian paradise blending emerald rice terraces, spiritual water temples, surf breaks, and vibrant wellness culture.',
    attractions: ['Tegallalang Rice Terraces', 'Uluwatu Temple', 'Ubud Monkey Forest', 'Nusa Penida'],
    hiddenGems: ['Sidemen Valley', 'Sekumpul Waterfall', 'Amed Black Sand Snorkeling'],
    avgTemp: { spring: '29°C', summer: '28°C', autumn: '29°C', winter: '29°C' },
    timezone: 'Asia/Makassar',
    currency: 'IDR',
    emergency: 'Emergency: 112 | Police: 110'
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
    bestTime: 'June–September (Hiking) | December–March (Skiing)',
    visa: 'eTA required for most visa-exempt air travelers.',
    coords: { x: 185, y: 120 },
    image: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=1000&q=80',
    description: 'Turquoise glacial lakes, dramatic Rocky Mountain peaks, abundant wildlife, and world-class hiking trails in Alberta.',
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
    bestTime: 'March–May & September–November',
    visa: 'Visa-free for 90 days for most European, North American, and Australian passports.',
    coords: { x: 460, y: 205 },
    image: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1000&q=80',
    description: 'Vibrant "Red City" overflowing with aromatic spice souks, ornate riads, lantern-lit squares, and gateways to the Atlas Mountains.',
    attractions: ['Jemaa el-Fnaa Square', 'Jardin Majorelle', 'Bahia Palace', 'Koutoubia Mosque'],
    hiddenGems: ['Le Jardin Secret', 'Ben Youssef Madrasa Courtyard', 'Agafay Desert Sunset Camp'],
    avgTemp: { spring: '25°C', summer: '37°C', autumn: '26°C', winter: '18°C' },
    timezone: 'Africa/Casablanca',
    currency: 'MAD',
    emergency: 'Police: 19 | Ambulance: 15'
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
    bestTime: 'May–June & September–October',
    visa: 'Schengen Area rules apply.',
    coords: { x: 505, y: 162 },
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80',
    description: 'Pastel cliffside towns plunging into the Tyrrhenian Sea, fragrant lemon groves, handmade pasta, and glamorous coastal drives.',
    attractions: ['Positano', 'Ravello Villa Cimbrone', 'Path of the Gods', 'Capri Blue Grotto'],
    hiddenGems: ['Atrani Fishing Village', 'Fiordo di Furore', 'Cetara Anchovy Tasting'],
    avgTemp: { spring: '19°C', summer: '28°C', autumn: '21°C', winter: '12°C' },
    timezone: 'Europe/Rome',
    currency: 'EUR',
    emergency: 'EU Emergency: 112'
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
    bestTime: 'November–March (Southern Summer)',
    visa: 'Visa-free for 90 days for most travelers.',
    coords: { x: 280, y: 425 },
    image: 'https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=1000&q=80',
    description: 'Untamed frontier of jagged granite spires, thundering glaciers, emerald fjords, and windswept steppe at the end of the world.',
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
    bestTime: 'December–February (Summer) | June–August (Ski)',
    visa: 'NZeTA required for visa-waiver countries.',
    coords: { x: 890, y: 410 },
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1000&q=80',
    description: 'Adventure capital of the world surrounded by the Southern Alps and crystal-clear Lake Wakatipu.',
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
const CATEGORY_COLORS = {
  Flights: '#0f4c5c',
  Hotels: '#0d9488',
  Food: '#e07a5f',
  Transport: '#f59e0b',
  Activities: '#3b82f6',
  Shopping: '#8b5cf6'
};

// ---------------------------------------------------------------------------
// 3. INTERACTIVE SVG WORLD MAP COMPONENT
// ---------------------------------------------------------------------------
const WorldMap = ({ destinations, selectedId, onSelectDest, visitedCountries = [], onToggleCountry, mode = 'explore', darkMode }) => {
  const landColor = darkMode ? '#1e293b' : '#e2e8f0';
  const strokeColor = darkMode ? '#334155' : '#cbd5e1';
  const visitedColor = '#0d9488';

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
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-b from-sky-50 to-teal-50/40 dark:from-slate-900 dark:to-slate-900/95 shadow-inner">
      <svg viewBox="0 0 980 480" className="w-full h-auto block select-none">
        {/* Subtle Grid */}
        <defs>
          <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke={darkMode ? '#1e293b' : '#cbd5e1'} strokeWidth="0.4" opacity="0.45" />
          </pattern>
        </defs>
        <rect width="980" height="480" fill="url(#mapGrid)" />

        {/* Smooth Continents */}
        {regions.map((r) => {
          const isVisited = mode === 'profile' && visitedCountries.includes(r.name);
          return (
            <path
              key={r.name}
              d={r.d}
              fill={isVisited ? visitedColor : landColor}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
              className={`transition-all duration-300 ${mode === 'profile' ? 'cursor-pointer hover:opacity-80' : ''}`}
              onClick={() => mode === 'profile' && onToggleCountry && onToggleCountry(r.name)}
            >
              <title>{r.name}</title>
            </path>
          );
        })}

        {/* Destination Pins */}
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
                r={isSelected ? 22 : isFiltered ? 18 : 11}
                fill={isSelected || isFiltered ? '#e07a5f' : '#0d9488'}
                opacity={isSelected || isFiltered ? 0.28 : 0.18}
                className="transition-all duration-300"
              />
              <circle
                r={isSelected ? 8 : isFiltered ? 7 : 5}
                fill={isSelected || isFiltered ? '#e07a5f' : '#0f766e'}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                y="-11"
                textAnchor="middle"
                className={`text-[11px] font-bold fill-slate-800 dark:fill-slate-100 pointer-events-none transition-opacity ${
                  isSelected || isFiltered ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {dest.name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-white/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 shadow-sm backdrop-blur-sm">
        <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
        {mode === 'profile'
          ? 'Click any continent to toggle visited regions'
          : destinations.length > 0
            ? `Showing ${destinations.length} destination pin${destinations.length === 1 ? '' : 's'} — tap any pin`
            : 'No preloaded pins match — use AI Trip Planner below'}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. MAIN APPLICATION COMPONENT
// ---------------------------------------------------------------------------
export default function App() {
  // Navigation & Theme
  const [activeTab, setActiveTab] = useState('home');
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState(null);

  // Firebase Auth User
  const [user, setUser] = useState(null);

  // Core Data States
  const [trips, setTrips] = useState(INITIAL_TRIPS);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [savedDestIds, setSavedDestIds] = useState(['kyoto', 'santorini']);
  const [packingList, setPackingList] = useState(INITIAL_PACKING);
  const [communityPosts, setCommunityPosts] = useState(INITIAL_COMMUNITY_POSTS);
  const [profile, setProfile] = useState({
    name: 'Elena Rostova',
    bio: 'Slow traveler, architecture enthusiast, and coffee hunter chasing coastal sunsets.',
    avatar: 'ER',
    preferences: 'Cultural, Boutique Stays, Local Food',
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
  const [flightQuery, setFlightQuery] = useState({ from: 'LJU', to: 'NRT', date: '2027-04-06', passengers: 2 });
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
  // 5. FIREBASE AUTH & FIRESTORE SYNC (Following Mandatory Rules)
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

    const apiKey = '';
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
        throw new Error('Could not reach Gemini AI service. Showing a smart curated template instead.');
      }

      const result = await response.json();
      const rawJson = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawJson) throw new Error('Empty response from Gemini API.');
      const parsed = JSON.parse(rawJson);
      setGeneratedItinerary({
        ...parsed,
        startingLocation: baseLocationText
      });
      showToast('Personalized itinerary generated with Gemini AI!');
    } catch (err) {
      setAiError(err.message);
      const baseLoc = aiForm.startingLocation?.trim() || `Central ${aiForm.destination}`;
      // Graceful fallback itinerary so user still enjoys a complete interactive flow
      setGeneratedItinerary({
        tripTitle: `${aiForm.style} Escape to ${aiForm.destination}`,
        destination: aiForm.destination,
        startingLocation: baseLoc,
        overview: `A thoughtfully paced ${aiForm.days}-day ${aiForm.style.toLowerCase()} journey crafted for ${aiForm.travelers} traveler(s), starting each morning and returning each evening to ${baseLoc}.`,
        estimatedTotalCostUSD: aiForm.days * 165 * aiForm.travelers,
        days: Array.from({ length: Number(aiForm.days) || 3 }, (_, idx) => ({
          day: idx + 1,
          title: idx === 0 ? 'Historic Highlights & Local Flavors' : idx === 1 ? 'Hidden Gems & Cultural Immersion' : 'Scenic Views & Farewell Dinner',
          tips: `Depart from ${baseLoc} early to enjoy softer light and shorter queues.`,
          items: [
            { time: '08:15', title: `Breakfast Café near ${baseLoc}`, type: 'Restaurant', cost: 14, duration: '45m', travelTime: '5m walk from hotel', notes: `Start your morning with local coffee and pastries steps from ${baseLoc}.` },
            { time: '09:15', title: `Morning Exploration in ${aiForm.destination}`, type: 'Attraction', cost: 18, duration: '2h', travelTime: `15m transit from ${baseLoc}`, notes: 'Great introductory walk.' },
            { time: '12:30', title: 'Curated Local Café & Lunch', type: 'Restaurant', cost: 28, duration: '1.5h', travelTime: '10m walk', notes: 'Sample regional specialties.' },
            { time: '15:30', title: `${aiForm.style} Signature Experience`, type: 'Activity', cost: 45, duration: '2.5h', travelTime: '20m transit', notes: 'Tailored to your preferred activities.' },
            { time: '19:30', title: 'Sunset Dinner & Return to Base', type: 'Restaurant', cost: 52, duration: '2h', travelTime: `15m back to ${baseLoc}`, notes: `Head back to ${baseLoc} around 21:30 after dinner.` }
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
    const baseLoc = generatedItinerary.startingLocation || aiForm.startingLocation?.trim() || 'TBD — Explore options in Flights & Stays';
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
    showToast('Trip saved to My Trips!');
  };

  // Date range helper for visual date pickers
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
      showToast(exists ? 'Removed from saved destinations' : 'Saved to your wishlist!');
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
    showToast('New trip created!');
  };

  const handleDuplicateTrip = (trip) => {
    const copy = { ...trip, id: `trip-${Date.now()}`, destination: `${trip.destination} (Copy)` };
    setTrips((prev) => [copy, ...prev]);
    showToast('Trip duplicated!');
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
    showToast('Expense added to budget tracker!');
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
    showToast('Post shared with the Wanderly community!');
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
    { id: 'bookings', label: 'Flights & Stays', icon: Plane },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'tools', label: 'Tools', icon: Wrench },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  // ---------------------------------------------------------------------------
  // 8. RENDER HELPERS FOR EACH SECTION
  // ---------------------------------------------------------------------------
  const renderHome = () => (
    <div className="space-y-10 pb-8">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl min-h-[380px] flex items-center">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80"
          alt="Ocean Sunset"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b2a33]/90 via-[#0f4c5c]/70 to-transparent" />
        <div className="relative z-10 p-6 sm:p-10 md:p-14 max-w-2xl space-y-5 text-white">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            AI-Powered All-in-One Travel Studio
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            Plan extraordinary journeys, effortlessly.
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            Discover hidden gems, generate tailored itineraries with AI, organize every booking, and track your budget in one serene workspace.
          </p>

          {/* Hero Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setExploreQuery(heroSearch);
              setActiveTab('explore');
            }}
            className="flex flex-col sm:flex-row gap-2.5 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-2xl"
          >
            <div className="flex items-center gap-3 flex-1 px-3 py-2">
              <Search className="w-5 h-5 text-teal-600 shrink-0" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Where do you want to go?"
                className="w-full bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-sm sm:text-base"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm transition cursor-pointer"
              >
                Explore
              </button>
              <button
                type="button"
                onClick={() => {
                  if (heroSearch.trim()) setAiForm((p) => ({ ...p, destination: heroSearch }));
                  setActiveTab('planner');
                }}
                className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white font-semibold text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> AI Plan
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Upcoming Trips Quick Row */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Upcoming Trips</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Pick up right where you left off</p>
          </div>
          <button
            onClick={() => setActiveTab('trips')}
            className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            View all <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {trips.slice(0, 3).map((trip) => (
            <div
              key={trip.id}
              onClick={() => { setSelectedTripId(trip.id); setActiveTab('trips'); }}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 shadow-sm hover:shadow-lg transition"
            >
              <div className="relative h-40 overflow-hidden">
                <img src={trip.coverImage} alt={trip.destination} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 text-slate-800 backdrop-blur-sm">
                  {trip.style}
                </span>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{trip.destination}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                    <Calendar className="w-3.5 h-3.5" /> {trip.startDate} → {trip.endDate}
                  </p>
                </div>
                <span className="text-sm font-bold text-teal-700 dark:text-teal-400">
                  {trip.currency} {trip.budget}
                </span>
              </div>
            </div>
          ))}
          <button
            onClick={() => setShowNewTripModal(true)}
            className="min-h-[210px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400 hover:border-teal-500 hover:text-teal-600 transition cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-teal-50 dark:bg-teal-900/40 flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <span className="font-semibold text-sm">Create a New Trip</span>
          </button>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Popular Destinations</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Handpicked favorites loved by global explorers</p>
          </div>
          <button onClick={() => setActiveTab('explore')} className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer">
            Explore map
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DESTINATIONS.slice(0, 4).map((dest) => {
            const isSaved = savedDestIds.includes(dest.id);
            return (
              <div
                key={dest.id}
                className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 shadow-sm hover:shadow-xl transition flex flex-col"
              >
                <div className="relative h-48 overflow-hidden cursor-pointer" onClick={() => setSelectedDest(dest)}>
                  <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSaveDest(dest.id); }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/85 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm hover:scale-110 transition cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#e07a5f] text-[#e07a5f]' : 'text-slate-600 dark:text-slate-300'}`} />
                  </button>
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/70 text-white text-xs font-medium backdrop-blur-sm">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {dest.rating}
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{dest.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{dest.country} • {dest.budgetTier}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">~${dest.dailyCost}/day</span>
                    <button
                      onClick={() => {
                        setAiForm((p) => ({ ...p, destination: `${dest.name}, ${dest.country}` }));
                        setActiveTab('planner');
                      }}
                      className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                    >
                      Plan Trip →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trending Experiences */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Trending Experiences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRENDING_EXPERIENCES.map((exp) => (
            <div key={exp.id} className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 shadow-sm hover:shadow-md transition">
              <img src={exp.image} alt={exp.title} className="w-full h-36 object-cover" />
              <div className="p-4 space-y-1.5">
                <p className="text-xs text-teal-600 dark:text-teal-400 font-semibold">{exp.location}</p>
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-2">{exp.title}</h3>
                <div className="flex items-center justify-between pt-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold">From ${exp.price}</span>
                  <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {exp.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderExplore = () => (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Explore the World</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Browse destinations visually on the map or filter by your travel style</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={exploreQuery}
              onChange={(e) => setExploreQuery(e.target.value)}
              placeholder="Search city, country, activity..."
              className="bg-transparent text-sm focus:outline-none w-44 text-slate-800 dark:text-slate-100"
            />
          </div>
          <select value={filterContinent} onChange={(e) => setFilterContinent(e.target.value)} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
            {['All', 'Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania'].map((c) => <option key={c} value={c}>{c === 'All' ? 'All Continents' : c}</option>)}
          </select>
          <select value={filterBudget} onChange={(e) => setFilterBudget(e.target.value)} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
            {['All', 'Budget', 'Moderate', 'Luxury'].map((b) => <option key={b} value={b}>{b === 'All' ? 'All Budgets' : b}</option>)}
          </select>
          <select value={filterStyle} onChange={(e) => setFilterStyle(e.target.value)} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
            {['All', 'Cultural', 'Adventure', 'Relaxing', 'Romantic', 'Luxury', 'Family', 'Backpacking'].map((s) => <option key={s} value={s}>{s === 'All' ? 'All Styles' : s}</option>)}
          </select>
        </div>
      </div>

      {/* Interactive World Map */}
      <WorldMap
        destinations={filteredDestinations}
        selectedId={selectedDest?.id}
        onSelectDest={setSelectedDest}
        darkMode={darkMode}
      />

      {/* Smart Fallback when no preloaded destination matches */}
      {filteredDestinations.length === 0 ? (
        <div className="p-8 rounded-3xl bg-gradient-to-br from-[#0f4c5c] to-teal-700 text-white text-center space-y-4 shadow-lg">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-amber-300" />
          </div>
          <h3 className="text-xl font-bold">
            We can still plan your trip to {exploreQuery || 'anywhere'}!
          </h3>
          <p className="text-sm text-teal-100 max-w-md mx-auto">
            {exploreQuery ? `"${exploreQuery}"` : 'Your selection'} isn’t in our quick-browse pins yet, but our Gemini AI Trip Planner can craft a personalized day-by-day itinerary in seconds.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => {
                if (exploreQuery.trim()) setAiForm((p) => ({ ...p, destination: exploreQuery.trim() }));
                setActiveTab('planner');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white font-semibold text-sm flex items-center gap-2 shadow cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Explore {exploreQuery || 'this destination'} with AI
            </button>
            <button
              onClick={() => {
                setExploreQuery('');
                setFilterContinent('All');
                setFilterBudget('All');
                setFilterStyle('All');
              }}
              className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        /* Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredDestinations.map((dest) => {
            const isSaved = savedDestIds.includes(dest.id);
            return (
              <div key={dest.id} className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-lg transition flex flex-col">
                <div className="relative h-44 cursor-pointer" onClick={() => setSelectedDest(dest)}>
                  <img src={dest.image} alt={dest.name} className="w-full h-full object-cover" />
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSaveDest(dest.id); }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/85 dark:bg-slate-900/80 cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#e07a5f] text-[#e07a5f]' : 'text-slate-600'}`} />
                  </button>
                  <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-900/70 text-white">
                    {dest.continent} • {dest.climate}
                  </span>
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900 dark:text-white">{dest.name}</h3>
                      <span className="text-xs flex items-center gap-1 font-semibold text-amber-500"><Star className="w-3.5 h-3.5 fill-amber-400" />{dest.rating}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{dest.country} • ~${dest.dailyCost}/day</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">{dest.description}</p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setSelectedDest(dest)}
                      className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 cursor-pointer"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => {
                        setAiForm((p) => ({ ...p, destination: `${dest.name}, ${dest.country}` }));
                        setActiveTab('planner');
                      }}
                      className="flex-1 py-2 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
                    >
                      Plan with AI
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
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#e07a5f]" /> AI Trip Planner
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Powered by Gemini AI — generate structured day-by-day itineraries in seconds</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form onSubmit={handleGenerateItinerary} className="lg:col-span-4 space-y-4 p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-sm h-fit">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Destination</label>
            <input type="text" value={aiForm.destination} onChange={(e) => setAiForm({ ...aiForm, destination: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Departure City</label>
            <input type="text" value={aiForm.departure} onChange={(e) => setAiForm({ ...aiForm, departure: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              Starting Location / Hotel
            </label>
            <div className="relative flex items-center">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={aiForm.startingLocation}
                onChange={(e) => setAiForm({ ...aiForm, startingLocation: e.target.value })}
                placeholder="e.g., Hotel Pulitzer Amsterdam, Central Station, or Airbnb address"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Daily routes, breakfast spots & travel times will start from here.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Days</label>
              <input type="number" min="1" max="30" value={aiForm.days} onChange={(e) => setAiForm({ ...aiForm, days: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Travelers</label>
              <input type="number" min="1" max="16" value={aiForm.travelers} onChange={(e) => setAiForm({ ...aiForm, travelers: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Travel Dates</label>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">Start Date</span>
                <input
                  type="date"
                  value={aiForm.startDate}
                  onChange={(e) => handleAiDateChange('startDate', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 cursor-pointer"
                  required
                />
              </div>
              <div className="relative">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">End Date</span>
                <input
                  type="date"
                  value={aiForm.endDate}
                  min={aiForm.startDate}
                  onChange={(e) => handleAiDateChange('endDate', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 cursor-pointer"
                  required
                />
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300 text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5" />
              {formatDateRangeSummary(aiForm.startDate, aiForm.endDate)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Budget</label>
              <select value={aiForm.budget} onChange={(e) => setAiForm({ ...aiForm, budget: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white">
                <option>Budget ($60/day)</option>
                <option>Moderate ($150/day)</option>
                <option>Luxury ($350+/day)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Travel Style</label>
              <select value={aiForm.style} onChange={(e) => setAiForm({ ...aiForm, style: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white">
                {['Adventure', 'Luxury', 'Relaxing', 'Cultural', 'Romantic', 'Family', 'Backpacking'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Preferred Activities</label>
            <textarea rows="2" value={aiForm.activities} onChange={(e) => setAiForm({ ...aiForm, activities: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
          </div>
          <button
            type="submit"
            disabled={aiLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60 cursor-pointer"
          >
            {aiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {aiLoading ? 'Crafting your itinerary...' : 'Generate AI Itinerary'}
          </button>
        </form>

        {/* Output Panel */}
        <div className="lg:col-span-8 space-y-5">
          {aiError && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {aiError}
            </div>
          )}

          {!generatedItinerary && !aiLoading && (
            <div className="h-full min-h-[380px] rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-900/40 flex items-center justify-center text-teal-700 dark:text-teal-400">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white">Ready to design your trip?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                Enter your destination, dates, and travel style on the left, then click Generate AI Itinerary to build a complete day-by-day plan.
              </p>
            </div>
          )}

          {generatedItinerary && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0f4c5c] to-teal-700 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">{generatedItinerary.tripTitle}</h2>
                  <p className="text-sm text-teal-100 mt-1">{generatedItinerary.overview}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-semibold text-white">
                      <BedDouble className="w-3.5 h-3.5 text-amber-300" />
                      Base / Starting Point: {generatedItinerary.startingLocation || aiForm.startingLocation || aiForm.destination}
                    </span>
                    <span className="text-xs font-semibold text-amber-300">
                      Estimated Total: ~${generatedItinerary.estimatedTotalCostUSD} USD
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveGeneratedTrip}
                  className="px-4 py-2.5 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white font-semibold text-xs sm:text-sm shrink-0 shadow cursor-pointer"
                >
                  Save to My Trips
                </button>
              </div>

              {(generatedItinerary.days || []).map((day) => (
                <div key={day.day} className="rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                  <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="font-bold text-slate-900 dark:text-white">Day {day.day}: {day.title}</h3>
                    {day.tips && <span className="text-xs text-teal-700 dark:text-teal-400">{day.tips}</span>}
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
                    {(day.items || []).map((it, idx) => (
                      <div key={idx} className="p-4 flex items-start justify-between gap-4">
                        <div className="flex gap-3">
                          <span className="text-xs font-bold text-teal-700 dark:text-teal-400 w-12 shrink-0 pt-0.5">{it.time}</span>
                          <div>
                            <p className="font-semibold text-sm text-slate-900 dark:text-white">{it.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{it.type} • {it.duration} • {it.travelTime}</p>
                            {it.notes && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{it.notes}</p>}
                          </div>
                        </div>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0">${it.cost}</span>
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
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Trips</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Organize itineraries, bookings, notes, and collaborators</p>
        </div>
        <button
          onClick={() => setShowNewTripModal(true)}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm flex items-center gap-2 w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Trip
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Trip List Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          {trips.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedTripId(t.id)}
              className={`p-3.5 rounded-2xl border cursor-pointer transition flex gap-3 ${
                selectedTrip?.id === t.id
                  ? 'bg-teal-50/70 dark:bg-teal-900/30 border-teal-500 shadow-sm'
                  : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-teal-300'
              }`}
            >
              <img src={t.coverImage} alt={t.destination} className="w-16 h-16 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{t.destination}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.startDate} → {t.endDate}</p>
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 mt-1">{t.travelers} travelers • {t.currency} {t.budget}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Trip Detail */}
        <div className="lg:col-span-8">
          {selectedTrip ? (
            <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
              <div className="relative h-48">
                <img src={selectedTrip.coverImage} alt={selectedTrip.destination} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
                  <div>
                    <h2 className="text-2xl font-bold">{selectedTrip.destination}</h2>
                    <p className="text-xs text-slate-200">{selectedTrip.startDate} to {selectedTrip.endDate} • {selectedTrip.style}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowShareModal(true)} className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm text-xs font-semibold flex items-center gap-1 cursor-pointer">
                      <Share2 className="w-3.5 h-3.5" /> Share
                    </button>
                    <button onClick={() => handleDuplicateTrip(selectedTrip)} className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm text-xs font-semibold flex items-center gap-1 cursor-pointer">
                      <Copy className="w-3.5 h-3.5" /> Duplicate
                    </button>
                    <button onClick={() => handleDeleteTrip(selectedTrip.id)} className="px-3 py-1.5 rounded-lg bg-red-500/80 hover:bg-red-600 text-xs font-semibold flex items-center gap-1 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                        <BedDouble className="w-4 h-4 text-teal-600" /> Starting Location / Hotel
                      </p>
                      {!editingBaseLocation && (
                        <button
                          type="button"
                          onClick={() => {
                            setBaseLocationDraft(selectedTrip.startingLocation || selectedTrip.accommodation || '');
                            setEditingBaseLocation(true);
                          }}
                          className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                      )}
                    </div>
                    {editingBaseLocation ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={baseLocationDraft}
                          onChange={(e) => setBaseLocationDraft(e.target.value)}
                          placeholder="e.g., Hotel Pulitzer Amsterdam"
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-xs text-slate-900 dark:text-white"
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
                            showToast('Starting location / hotel updated!');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBaseLocation(false)}
                          className="px-2 py-1.5 rounded-lg text-xs text-slate-500 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                          {selectedTrip.startingLocation || selectedTrip.accommodation}
                        </p>
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 text-[11px] font-semibold">
                          <Navigation className="w-3 h-3" /> Map / Route starts & ends here
                        </div>
                      </>
                    )}
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><Plane className="w-4 h-4 text-teal-600" /> Transportation</p>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-1">{selectedTrip.transportation}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-bold text-slate-900 dark:text-white">Daily Itinerary</h3>
                  {(selectedTrip.itinerary || []).map((day) => (
                    <div key={day.day} className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 font-semibold text-sm text-slate-800 dark:text-slate-100">
                        Day {day.day}: {day.title}
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
                        {(day.items || []).length === 0 ? (
                          <p className="p-4 text-xs text-slate-400">No activities scheduled yet. Use AI Planner to populate!</p>
                        ) : (
                          day.items.map((it) => (
                            <div key={it.id} className="p-3.5 flex items-center justify-between text-sm">
                              <div className="flex gap-3">
                                <span className="text-xs font-bold text-teal-700 dark:text-teal-400 w-12 shrink-0">{it.time}</span>
                                <div>
                                  <p className="font-medium text-slate-900 dark:text-white">{it.title}</p>
                                  <p className="text-xs text-slate-500">{it.type} • {it.duration}</p>
                                </div>
                              </div>
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">${it.cost}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/50">
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">Notes</p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{selectedTrip.notes || 'No notes yet.'}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-sky-50/60 dark:bg-sky-900/20 border border-sky-200/70 dark:border-sky-800/50">
                    <p className="text-xs font-bold text-sky-800 dark:text-sky-300 mb-1">Documents & Booking Refs</p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{selectedTrip.documents || 'No documents added.'}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-10 text-center rounded-2xl border border-dashed border-slate-300 text-slate-500">Select or create a trip to get started.</div>
          )}
        </div>
      </div>
    </div>
  );

  const renderBudget = () => {
    const remaining = targetBudget - totalSpent;
    const pct = Math.min(100, Math.round((totalSpent / (targetBudget || 1)) * 100));
    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Budget Tracker</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Monitor spending, categorize costs, and convert currencies (approximate rates)</p>
          </div>
          <div className="flex gap-2">
            <select value={budgetTripFilter} onChange={(e) => setBudgetTripFilter(e.target.value)} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
              <option value="all">All Trips</option>
              {trips.map((t) => <option key={t.id} value={t.id}>{t.destination}</option>)}
            </select>
            <select value={displayCurrency} onChange={(e) => setDisplayCurrency(e.target.value)} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
              {Object.keys(CURRENCY_RATES).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500">Total Budget</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{displayCurrency} {Math.round(targetBudget).toLocaleString()}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500">Total Spent</p>
            <p className="text-2xl font-bold text-[#e07a5f] mt-1">{displayCurrency} {Math.round(totalSpent).toLocaleString()}</p>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-teal-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500">Remaining</p>
            <p className={`text-2xl font-bold mt-1 ${remaining >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-red-500'}`}>
              {displayCurrency} {Math.round(remaining).toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">{pct}% of budget allocated</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Spending by Category</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={spendingByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}>
                    {spendingByCategory.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#64748b'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Add Expense & Table */}
          <div className="lg:col-span-7 space-y-4">
            <form onSubmit={handleAddExpense} className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-wrap gap-2.5 items-end">
              <div className="flex-1 min-w-[140px]">
                <label className="text-[11px] font-semibold text-slate-500">Description</label>
                <input type="text" value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} placeholder="Sushi dinner..." className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" required />
              </div>
              <div className="w-32">
                <label className="text-[11px] font-semibold text-slate-500">Category</label>
                <select value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="w-full px-2.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">
                  {Object.keys(CATEGORY_COLORS).map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="w-28">
                <label className="text-[11px] font-semibold text-slate-500">Amount ({displayCurrency})</label>
                <input type="number" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} placeholder="45" className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white" required />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm cursor-pointer">
                Add
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden divide-y divide-slate-100 dark:divide-slate-700">
              {filteredExpenses.map((ex) => (
                <div key={ex.id} className="p-3.5 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[ex.category] || '#64748b' }} />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{ex.title}</p>
                      <p className="text-xs text-slate-500">{ex.category} • {ex.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-800 dark:text-slate-100">{ex.currency} {ex.amount}</span>
                    <button onClick={() => handleDeleteExpense(ex.id)} className="text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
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
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Flights & Stays</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Discover routes and boutique accommodations worldwide</p>
        </div>
        <button
          onClick={() => setShowApiGuide(true)}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-teal-600 text-teal-700 dark:text-teal-400 flex items-center gap-1.5 w-fit cursor-pointer"
        >
          <Info className="w-4 h-4" /> API Integration Guide
        </button>
      </div>

      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        All displayed prices and availability are <strong>Estimated / Sample Data</strong> for planning purposes — not live booking confirmations.
      </div>

      {/* Flights */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Compare Flights</h2>
        <div className="space-y-3">
          {SAMPLE_FLIGHTS.map((f) => (
            <div key={f.id} className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-900/40 flex items-center justify-center text-teal-700 dark:text-teal-300">
                  <Plane className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{f.from} → {f.to} • {f.airline}</p>
                  <p className="text-xs text-slate-500">{f.depart} – {f.arrive} • {f.duration} • {f.stops}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-lg font-bold text-teal-700 dark:text-teal-400">~€{f.price}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Est. Sample</p>
                </div>
                <button
                  onClick={() => showToast(`Saved ${f.airline} estimate to your shortlist!`)}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Estimate
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stays */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Curated Stays</h2>
          <select value={hotelFilter} onChange={(e) => setHotelFilter(e.target.value)} className="px-3 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {['All', 'Luxury Resort', 'Boutique Hotel', 'Eco Villa', 'Traditional Riad'].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SAMPLE_HOTELS.filter((h) => hotelFilter === 'All' || h.type === hotelFilter).map((h) => (
            <div key={h.id} className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
              <img src={h.image} alt={h.name} className="w-full h-40 object-cover" />
              <div className="p-4 space-y-2">
                <p className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">{h.type}</p>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{h.name}</h3>
                <p className="text-xs text-slate-500">{h.location}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {h.amenities.slice(0, 3).map((a) => (
                    <span key={a} className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{a}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">~€{h.price}<span className="text-xs font-normal text-slate-400">/night</span></span>
                  <span className="text-xs flex items-center gap-1 font-semibold text-amber-500"><Star className="w-3 h-3 fill-amber-400" /> {h.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderCommunity = () => (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Travel Community</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Real stories, hidden gems, and itineraries from fellow travelers</p>
        </div>
        <button
          onClick={() => setShowNewPostModal(true)}
          className="px-4 py-2.5 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white font-semibold text-sm flex items-center gap-2 w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Share a Guide
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {communityPosts.map((post) => (
          <div key={post.id} className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <img src={post.image} alt={post.title} className="w-full h-52 object-cover" />
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">{post.avatar}</div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{post.author}</p>
                    <p className="text-[11px] text-slate-500">{post.location} • {post.date}</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300">{post.category}</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">{post.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{post.content}</p>
              <div className="pt-2 flex items-center gap-4 text-xs text-slate-500">
                <button
                  onClick={() => setCommunityPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, likes: p.likes + 1 } : p))}
                  className="flex items-center gap-1.5 hover:text-[#e07a5f] font-semibold cursor-pointer"
                >
                  <ThumbsUp className="w-4 h-4" /> {post.likes}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTools = () => {
    const converted = ((convAmount / CURRENCY_RATES[convFrom]) * CURRENCY_RATES[convTo]).toFixed(2);
    return (
      <div className="space-y-6 pb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Travel Tools</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Packing checklist, currency converter, emergency info, and time zones</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Packing Checklist */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2"><Luggage className="w-5 h-5 text-teal-600" /> Packing Checklist</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPackingItem.item.trim()) return;
                setPackingList((p) => [{ id: `pk-${Date.now()}`, ...newPackingItem, checked: false }, ...p]);
                setNewPackingItem({ ...newPackingItem, item: '' });
              }}
              className="flex gap-2"
            >
              <input type="text" value={newPackingItem.item} onChange={(e) => setNewPackingItem({ ...newPackingItem, item: e.target.value })} placeholder="Add packing item..." className="flex-1 px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold cursor-pointer">Add</button>
            </form>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {packingList.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={p.checked}
                      onChange={() => setPackingList((list) => list.map((x) => x.id === p.id ? { ...x, checked: !x.checked } : x))}
                      className="rounded accent-teal-600 w-4 h-4"
                    />
                    <span className={p.checked ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}>{p.item}</span>
                  </label>
                  <button onClick={() => setPackingList((list) => list.filter((x) => x.id !== p.id))} className="text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          </div>

          {/* Currency Converter */}
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2"><ArrowRightLeft className="w-5 h-5 text-[#e07a5f]" /> Currency Converter</h3>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" value={convAmount} onChange={(e) => setConvAmount(Number(e.target.value) || 0)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
                <select value={convFrom} onChange={(e) => setConvFrom(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
                  {Object.keys(CURRENCY_RATES).map((c) => <option key={c}>{c}</option>)}
                </select>
                <select value={convTo} onChange={(e) => setConvTo(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
                  {Object.keys(CURRENCY_RATES).map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-center">
                <p className="text-2xl font-bold text-teal-800 dark:text-teal-300">{convAmount} {convFrom} = {converted} {convTo}</p>
                <p className="text-[11px] text-slate-500 mt-1">Approximate reference rates for travel planning</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2"><Phone className="w-5 h-5 text-red-500" /> Emergency Quick Numbers</h3>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50"><strong>Europe (EU):</strong> 112</div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50"><strong>USA / Canada:</strong> 911</div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50"><strong>Japan:</strong> 110 / 119</div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50"><strong>New Zealand:</strong> 111</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProfile = () => (
    <div className="space-y-6 pb-8">
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-700 to-[#e07a5f] text-white text-2xl font-bold flex items-center justify-center shrink-0">
          {profile.avatar}
        </div>
        <div className="flex-1 text-center sm:text-left space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{profile.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{profile.bio}</p>
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{profile.preferences}</p>
        </div>
        <div className="flex gap-5 text-center">
          <div><p className="text-2xl font-bold text-slate-900 dark:text-white">{profile.countriesCount}</p><p className="text-xs text-slate-500">Countries</p></div>
          <div><p className="text-2xl font-bold text-slate-900 dark:text-white">{trips.length}</p><p className="text-xs text-slate-500">Trips</p></div>
          <div><p className="text-2xl font-bold text-slate-900 dark:text-white">{savedDestIds.length}</p><p className="text-xs text-slate-500">Saved</p></div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">My Visited World Map</h2>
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

      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Saved Destinations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DESTINATIONS.filter((d) => savedDestIds.includes(d.id)).map((dest) => (
            <div key={dest.id} onClick={() => setSelectedDest(dest)} className="cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <img src={dest.image} alt={dest.name} className="w-full h-32 object-cover" />
              <div className="p-3">
                <p className="font-bold text-sm text-slate-900 dark:text-white">{dest.name}</p>
                <p className="text-xs text-slate-500">{dest.country}</p>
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
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-200">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 sticky top-0 h-screen justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 px-2 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f4c5c] to-teal-600 flex items-center justify-center text-white shadow-sm">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-[#0f4c5c] dark:text-white">WANDERLY</span>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-teal-50 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-teal-700 dark:text-teal-400' : ''}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </span>
          </button>
        </aside>

        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2" onClick={() => setActiveTab('home')}>
            <Compass className="w-6 h-6 text-teal-700 dark:text-teal-400" />
            <span className="font-extrabold tracking-tight text-[#0f4c5c] dark:text-white">WANDERLY</span>
          </div>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800">
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-28 md:pb-8 max-w-7xl w-full mx-auto">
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

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex justify-around bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-2 px-1">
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
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                  active ? 'text-teal-700 dark:text-teal-400' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Destination Detail Modal */}
        {selectedDest && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedDest(null)}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
              <div className="relative h-60">
                <img src={selectedDest.image} alt={selectedDest.name} className="w-full h-full object-cover" />
                <button onClick={() => setSelectedDest(null)} className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedDest.name}, {selectedDest.country}</h2>
                    <p className="text-sm text-teal-700 dark:text-teal-400 font-semibold">{selectedDest.bestTime} • ~${selectedDest.dailyCost}/day</p>
                  </div>
                  <button onClick={() => toggleSaveDest(selectedDest.id)} className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 cursor-pointer">
                    <Heart className={`w-5 h-5 ${savedDestIds.includes(selectedDest.id) ? 'fill-[#e07a5f] text-[#e07a5f]' : 'text-slate-500'}`} />
                  </button>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{selectedDest.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white mb-1.5">Top Attractions</p>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">{selectedDest.attractions.map((a) => <li key={a}>{a}</li>)}</ul>
                  </div>
                  <div className="p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-900/20">
                    <p className="font-bold text-teal-900 dark:text-teal-300 mb-1.5">Hidden Gems</p>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">{selectedDest.hiddenGems.map((g) => <li key={g}>{g}</li>)}</ul>
                  </div>
                </div>
                <p className="text-xs text-slate-500"><strong>Visa & Entry:</strong> {selectedDest.visa} | <strong>Emergency:</strong> {selectedDest.emergency}</p>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setAiForm((p) => ({ ...p, destination: `${selectedDest.name}, ${selectedDest.country}` }));
                      setSelectedDest(null);
                      setActiveTab('planner');
                    }}
                    className="flex-1 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm cursor-pointer"
                  >
                    Plan with AI
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Trip Modal */}
        {showNewTripModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowNewTripModal(false)}>
            <form onSubmit={handleCreateTrip} className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create New Trip</h3>
              <input type="text" placeholder="Destination (e.g., Amalfi Coast, Italy)" value={newTripForm.destination} onChange={(e) => setNewTripForm({ ...newTripForm, destination: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" required />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">Starting Location / Hotel</span>
                <div className="relative flex items-center">
                  <BedDouble className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="e.g., Hotel Pulitzer Amsterdam, Central Station, or Airbnb address"
                    value={newTripForm.startingLocation}
                    onChange={(e) => setNewTripForm({ ...newTripForm, startingLocation: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300 text-xs font-semibold">
                <Calendar className="w-3.5 h-3.5" />
                {formatDateRangeSummary(newTripForm.startDate, newTripForm.endDate)}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Budget" value={newTripForm.budget} onChange={(e) => setNewTripForm({ ...newTripForm, budget: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
                <select value={newTripForm.currency} onChange={(e) => setNewTripForm({ ...newTripForm, currency: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
                  {Object.keys(CURRENCY_RATES).map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowNewTripModal(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold cursor-pointer">Create Trip</button>
              </div>
            </form>
          </div>
        )}

        {/* Share Trip Modal */}
        {showShareModal && selectedTrip && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowShareModal(false)}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Share {selectedTrip.destination}</h3>
              <p className="text-xs text-slate-500">Invite collaborators or copy a shareable summary of this trip.</p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-mono break-all text-slate-700 dark:text-slate-300">
                https://wanderly.app/trip/{selectedTrip.id}
              </div>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(`https://wanderly.app/trip/${selectedTrip.id}`);
                  showToast('Shareable link copied!');
                  setShowShareModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-teal-700 text-white font-semibold text-sm cursor-pointer"
              >
                Copy Share Link
              </button>
            </div>
          </div>
        )}

        {/* New Community Post Modal */}
        {showNewPostModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowNewPostModal(false)}>
            <form onSubmit={handleAddCommunityPost} className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Share a Travel Guide</h3>
              <input type="text" placeholder="Post Title" value={newPost.title} onChange={(e) => setNewPost({ ...newPost, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" required />
              <input type="text" placeholder="Location (e.g., Bali, Indonesia)" value={newPost.location} onChange={(e) => setNewPost({ ...newPost, location: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" />
              <textarea rows="3" placeholder="Share your best tips, favorite cafes, or hidden gems..." value={newPost.content} onChange={(e) => setNewPost({ ...newPost, content: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm" required />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowNewPostModal(false)} className="px-4 py-2 rounded-xl text-sm text-slate-500 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#e07a5f] text-white text-sm font-semibold cursor-pointer">Publish</button>
              </div>
            </form>
          </div>
        )}

        {/* API Guide Modal */}
        {showApiGuide && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowApiGuide(false)}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-3 border border-slate-200 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Connecting Live Travel APIs</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                To replace sample flight and hotel estimates with real-time pricing in production, connect a backend proxy to:
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc list-inside space-y-1.5">
                <li><strong>Amadeus Self-Service API</strong> — Live flight offers, seat availability & hotel search.</li>
                <li><strong>Skyscanner / Duffel API</strong> — Global fare comparisons and multi-carrier itineraries.</li>
                <li><strong>Google Places API</strong> — Real-time ratings, photos, opening hours & attraction pins.</li>
                <li><strong>Open-Meteo / WeatherAPI</strong> — Free live weather forecasts per destination coordinates.</li>
              </ul>
              <button onClick={() => setShowApiGuide(false)} className="w-full py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold cursor-pointer mt-2">Got it</button>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold shadow-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400 dark:text-teal-600" />
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}