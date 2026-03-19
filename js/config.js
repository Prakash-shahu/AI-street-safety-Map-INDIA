// AI Street Safety Map - Configuration File
// India-Specific Demo Website

const CONFIG = {
    // API Configuration
    APIs: {
        // Weather API (IndianAPI.in)
        weather: {
            baseUrl: 'https://api.indiaapi.in/india/weather',
            apiKey: 'YOUR_API_KEY_HERE', // Get free API key from indianapi.in
            rateLimit: 1000, // Free tier limit
            cities: ['bangalore', 'mumbai', 'delhi', 'chennai', 'kolkata']
        },
        
        // Overpass API for street lighting data
        overpass: {
            baseUrl: 'https://overpass-api.de/api/interpreter',
            timeout: 25000
        },
        
        // Crime data sources
        crime: {
            ncrb: 'https://ncrb.gov.in/en/crime-in-india',
            github: 'https://github.com/datameet/municipal_data',
            mockData: true // Use mock data for demo
        }
    },

    // Indian Cities Configuration
    cities: {
        bangalore: {
            name: 'Bangalore',
            coordinates: [12.9716, 77.5946],
            bbox: [12.90, 77.55, 13.05, 77.65],
            crimeRate: 0.3, // Lower crime rate
            lightingDensity: 0.8, // Good street lighting
            weatherRisk: 0.2, // Moderate weather risk
            safetyScore: 78,
            population: '12.3M',
            state: 'Karnataka',
            smartCity: true
        },
        
        mumbai: {
            name: 'Mumbai',
            coordinates: [19.0760, 72.8777],
            bbox: [19.00, 72.80, 19.15, 72.95],
            crimeRate: 0.6, // Higher crime rate
            lightingDensity: 0.7, // Moderate street lighting
            weatherRisk: 0.4, // Monsoon risks
            safetyScore: 45,
            population: '20.4M',
            state: 'Maharashtra',
            smartCity: true
        },
        
        delhi: {
            name: 'Delhi',
            coordinates: [28.6139, 77.2090],
            bbox: [28.50, 77.10, 28.70, 77.30],
            crimeRate: 0.8, // High crime rate
            lightingDensity: 0.6, // Poor street lighting
            weatherRisk: 0.3, // Extreme weather
            safetyScore: 32,
            population: '30.3M',
            state: 'Delhi',
            smartCity: true
        },
        
        chennai: {
            name: 'Chennai',
            coordinates: [13.0827, 80.2707],
            bbox: [13.00, 80.20, 13.15, 80.35],
            crimeRate: 0.4, // Moderate crime rate
            lightingDensity: 0.75, // Good street lighting
            weatherRisk: 0.5, // Cyclone risks
            safetyScore: 65,
            population: '11.2M',
            state: 'Tamil Nadu',
            smartCity: true
        },
        
        kolkata: {
            name: 'Kolkata',
            coordinates: [22.5726, 88.3639],
            bbox: [22.50, 88.30, 22.65, 88.45],
            crimeRate: 0.5, // Moderate crime rate
            lightingDensity: 0.65, // Moderate street lighting
            weatherRisk: 0.4, // Monsoon risks
            safetyScore: 58,
            population: '14.8M',
            state: 'West Bengal',
            smartCity: true
        }
    },

    // Safety Scoring Algorithm Weights
    safetyWeights: {
        crime: 0.4,      // 40% weight for crime data
        lighting: 0.3,   // 30% weight for street lighting
        weather: 0.3     // 30% weight for weather conditions
    },

    // Emergency Contact Numbers (India)
    emergencyContacts: {
        police: '100',
        ambulance: '108',
        fire: '101',
        womenHelpline: '1091',
        childHelpline: '1098',
        seniorCitizenHelpline: '14567'
    },

    // Crime Categories (IPC - Indian Penal Code)
    crimeCategories: {
        theft: { weight: 0.3, color: '#FF9800' },
        assault: { weight: 0.8, color: '#F44336' },
        robbery: { weight: 0.9, color: '#D32F2F' },
        kidnapping: { weight: 0.7, color: '#E91E63' },
        harassment: { weight: 0.6, color: '#FF5722' },
        fraud: { weight: 0.4, color: '#9C27B0' }
    },

    // Weather Risk Categories
    weatherRisks: {
        clear: { risk: 0.1, color: '#4CAF50' },
        cloudy: { risk: 0.2, color: '#8BC34A' },
        rain: { risk: 0.5, color: '#2196F3' },
        heavyRain: { risk: 0.7, color: '#1976D2' },
        storm: { risk: 0.9, color: '#D32F2F' },
        fog: { risk: 0.6, color: '#9E9E9E' }
    },

    // Lighting Quality Levels
    lightingLevels: {
        excellent: { score: 0.9, color: '#4CAF50' },
        good: { score: 0.7, color: '#8BC34A' },
        moderate: { score: 0.5, color: '#FFC107' },
        poor: { score: 0.3, color: '#FF9800' },
        veryPoor: { score: 0.1, color: '#F44336' }
    },

    // Map Configuration
    map: {
        defaultZoom: 12,
        maxZoom: 18,
        minZoom: 8,
        tileLayer: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '© OpenStreetMap contributors'
    },

    // 3D Globe Configuration
    globe: {
        radius: 100,
        segments: 32,
        rotationSpeed: 0.001,
        cityPointSize: 5,
        animationDuration: 2000
    },

    // UI Configuration
    ui: {
        language: 'en', // Default language
        supportedLanguages: ['en', 'hi', 'ta', 'kn', 'bn'],
        theme: 'light', // light, dark, auto
        animations: true,
        hapticFeedback: true
    },

    // Demo Configuration
    demo: {
        autoRefresh: true,
        refreshInterval: 30000, // 30 seconds
        mockDataUpdate: true,
        showNotifications: true
    },

    // Localization
    translations: {
        en: {
            safe: 'Safe',
            moderate: 'Moderate Risk',
            highRisk: 'High Risk',
            crimeAlert: 'Crime Alert',
            weatherWarning: 'Weather Warning',
            lightingUpdate: 'Lighting Update',
            emergencySOS: 'Emergency SOS',
            safetyScore: 'Safety Score',
            routeOptions: 'Route Options',
            safestRoute: 'Safest Route',
            balancedRoute: 'Balanced Route',
            fastestRoute: 'Fastest Route'
        },
        hi: {
            safe: 'सुरक्षित',
            moderate: 'मध्यम जोखिम',
            highRisk: 'उच्च जोखिम',
            crimeAlert: 'अपराध चेतावनी',
            weatherWarning: 'मौसम चेतावनी',
            lightingUpdate: 'प्रकाश व्यवस्था अपडेट',
            emergencySOS: 'आपातकालीन SOS',
            safetyScore: 'सुरक्षा स्कोर',
            routeOptions: 'मार्ग विकल्प',
            safestRoute: 'सबसे सुरक्षित मार्ग',
            balancedRoute: 'संतुलित मार्ग',
            fastestRoute: 'सबसे तेज मार्ग'
        },
        ta: {
            safe: 'பாதுகாப்பான',
            moderate: 'மிதமான ஆபத்து',
            highRisk: 'உயர் ஆபத்து',
            crimeAlert: 'குற்ற எச்சரிக்கை',
            weatherWarning: 'வானிலை எச்சரிக்கை',
            lightingUpdate: 'விளக்கு புதுப்பிப்பு',
            emergencySOS: 'அவசர SOS',
            safetyScore: 'பாதுகாப்பு மதிப்பெண்',
            routeOptions: 'பாதை விருப்பங்கள்',
            safestRoute: 'மிகவும் பாதுகாப்பான பாதை',
            balancedRoute: 'சமச்சீர் பாதை',
            fastestRoute: 'விரைவான பாதை'
        },
        kn: {
            safe: 'ಸುರಕ್ಷಿತ',
            moderate: 'ಮಧ್ಯಮ ಅಪಾಯ',
            highRisk: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
            crimeAlert: 'ಕ್ರೈಮ್ ಎಚ್ಚರಿಕೆ',
            weatherWarning: 'ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ',
            lightingUpdate: 'ಬೆಳಗಿನ ನವೀಕರಣ',
            emergencySOS: 'ತುರ್ತು SOS',
            safetyScore: 'ಸುರಕ್ಷತೆ ಸ್ಕೋರ್',
            routeOptions: 'ಮಾರ್ಗ ಆಯ್ಕೆಗಳು',
            safestRoute: 'ಸುರಕ್ಷಿತ ಮಾರ್ಗ',
            balancedRoute: 'ಸಮತೋಲಿತ ಮಾರ್ಗ',
            fastestRoute: 'ವೇಗದ ಮಾರ್ಗ'
        },
        bn: {
            safe: 'নিরাপদ',
            moderate: 'মাঝারি ঝুঁকি',
            highRisk: 'উচ্চ ঝুঁকি',
            crimeAlert: 'অপরাধ সতর্কতা',
            weatherWarning: 'আবহাওয়া সতর্কতা',
            lightingUpdate: 'আলো আপডেট',
            emergencySOS: 'জরুরি SOS',
            safetyScore: 'নিরাপত্তা স্কোর',
            routeOptions: 'রুট অপশন',
            safestRoute: 'সবচেয়ে নিরাপদ রুট',
            balancedRoute: 'সুষম রুট',
            fastestRoute: 'দ্রুততম রুট'
        }
    },

    // Mock Data for Demo
    mockData: {
        // Crime incidents for each city
        incidents: {
            bangalore: [
                { id: 1, type: 'theft', location: [12.9716, 77.5946], severity: 'low', time: '2 hours ago' },
                { id: 2, type: 'harassment', location: [12.9789, 77.5917], severity: 'medium', time: '4 hours ago' }
            ],
            mumbai: [
                { id: 3, type: 'robbery', location: [19.0760, 72.8777], severity: 'high', time: '1 hour ago' },
                { id: 4, type: 'assault', location: [19.0896, 72.8656], severity: 'high', time: '3 hours ago' },
                { id: 5, type: 'theft', location: [19.0624, 72.8898], severity: 'medium', time: '5 hours ago' }
            ],
            delhi: [
                { id: 6, type: 'kidnapping', location: [28.6139, 77.2090], severity: 'high', time: '30 minutes ago' },
                { id: 7, type: 'robbery', location: [28.7041, 77.1025], severity: 'high', time: '2 hours ago' },
                { id: 8, type: 'assault', location: [28.5276, 77.0689], severity: 'high', time: '4 hours ago' }
            ],
            chennai: [
                { id: 9, type: 'theft', location: [13.0827, 80.2707], severity: 'medium', time: '3 hours ago' },
                { id: 10, type: 'harassment', location: [13.0674, 80.2376], severity: 'low', time: '6 hours ago' }
            ],
            kolkata: [
                { id: 11, type: 'robbery', location: [22.5726, 88.3639], severity: 'medium', time: '2 hours ago' },
                { id: 12, type: 'assault', location: [22.5411, 88.3378], severity: 'medium', time: '5 hours ago' }
            ]
        },

        // Weather data for each city
        weather: {
            bangalore: { condition: 'clear', temperature: 28, humidity: 65, risk: 'low' },
            mumbai: { condition: 'rain', temperature: 32, humidity: 85, risk: 'medium' },
            delhi: { condition: 'clear', temperature: 38, humidity: 45, risk: 'low' },
            chennai: { condition: 'cloudy', temperature: 30, humidity: 70, risk: 'low' },
            kolkata: { condition: 'rain', temperature: 29, humidity: 80, risk: 'medium' }
        },

        // Street lighting data for each city
        lighting: {
            bangalore: { density: 0.8, quality: 'good', maintenance: 'recent' },
            mumbai: { density: 0.7, quality: 'moderate', maintenance: 'scheduled' },
            delhi: { density: 0.6, quality: 'poor', maintenance: 'overdue' },
            chennai: { density: 0.75, quality: 'good', maintenance: 'recent' },
            kolkata: { density: 0.65, quality: 'moderate', maintenance: 'scheduled' }
        }
    },

    // Route Planning Configuration
    routes: {
        maxAlternatives: 3,
        safetyThreshold: 0.6,
        timeWeight: 0.3,
        safetyWeight: 0.7,
        avoidHighCrime: true,
        preferWellLit: true,
        weatherConsideration: true
    },

    // Notification Configuration
    notifications: {
        enabled: true,
        types: ['crime', 'weather', 'lighting', 'emergency'],
        sound: true,
        vibration: true,
        desktop: true,
        mobile: true
    },

    // Performance Configuration
    performance: {
        lazyLoading: true,
        imageOptimization: true,
        cacheEnabled: true,
        compression: true,
        cdnEnabled: true
    }
};

// Export configuration for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    // Browser environment
    window.CONFIG = CONFIG;
} 