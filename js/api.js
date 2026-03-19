// AI Street Safety Map - API Integration
// Handles all external API calls for Indian cities

class SafetyAPI {
    constructor() {
        this.config = window.CONFIG || {};
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
        this.requestQueue = [];
        this.isProcessing = false;
    }

    // Initialize API connections
    async init() {
        try {
            console.log('Initializing Safety API...');
            
            // Test API connections
            await this.testConnections();
            
            // Initialize cache
            this.initializeCache();
            
            console.log('Safety API initialized successfully');
            return true;
        } catch (error) {
            console.error('Failed to initialize Safety API:', error);
            return false;
        }
    }

    // Test API connections
    async testConnections() {
        const tests = [
            this.testWeatherAPI(),
            this.testOverpassAPI(),
            this.testCrimeData()
        ];

        const results = await Promise.allSettled(tests);
        
        results.forEach((result, index) => {
            const apis = ['Weather', 'Overpass', 'Crime Data'];
            if (result.status === 'fulfilled') {
                console.log(`${apis[index]} API: Connected`);
            } else {
                console.warn(`${apis[index]} API: Failed - ${result.reason}`);
            }
        });
    }

    // Weather API Integration (IndianAPI.in)
    async getWeatherData(city) {
        const cacheKey = `weather_${city}`;
        
        // Check cache first
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).data;
        }

        try {
            // Use mock data for demo if API key not available
            if (!this.config.APIs?.weather?.apiKey || this.config.APIs.weather.apiKey === 'YOUR_API_KEY_HERE') {
                return this.getMockWeatherData(city);
            }

            const url = `${this.config.APIs.weather.baseUrl}?city=${city}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.config.APIs.weather.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            if (!response.ok) {
                throw new Error(`Weather API error: ${response.status}`);
            }

            const data = await response.json();
            const processedData = this.processWeatherData(data, city);
            
            // Cache the result
            this.cacheData(cacheKey, processedData);
            
            return processedData;
        } catch (error) {
            console.warn(`Weather API failed for ${city}, using mock data:`, error);
            return this.getMockWeatherData(city);
        }
    }

    // Process weather data from API
    processWeatherData(rawData, city) {
        try {
            return {
                city: city,
                condition: rawData.weather?.[0]?.main?.toLowerCase() || 'clear',
                temperature: rawData.main?.temp || 25,
                humidity: rawData.main?.humidity || 60,
                windSpeed: rawData.wind?.speed || 0,
                visibility: rawData.visibility || 10000,
                risk: this.calculateWeatherRisk(rawData),
                timestamp: new Date().toISOString(),
                source: 'API'
            };
        } catch (error) {
            console.error('Error processing weather data:', error);
            return this.getMockWeatherData(city);
        }
    }

    // Calculate weather risk level
    calculateWeatherRisk(weatherData) {
        const condition = weatherData.weather?.[0]?.main?.toLowerCase() || 'clear';
        const visibility = weatherData.visibility || 10000;
        const windSpeed = weatherData.wind?.speed || 0;

        let risk = 0.1; // Base risk

        // Condition-based risk
        switch (condition) {
            case 'clear':
                risk += 0.0;
                break;
            case 'clouds':
                risk += 0.1;
                break;
            case 'rain':
                risk += 0.3;
                break;
            case 'thunderstorm':
                risk += 0.6;
                break;
            case 'fog':
                risk += 0.4;
                break;
            case 'snow':
                risk += 0.5;
                break;
            default:
                risk += 0.2;
        }

        // Visibility-based risk
        if (visibility < 1000) risk += 0.3;
        else if (visibility < 5000) risk += 0.2;
        else if (visibility < 10000) risk += 0.1;

        // Wind-based risk
        if (windSpeed > 20) risk += 0.2;
        else if (windSpeed > 10) risk += 0.1;

        return Math.min(risk, 1.0);
    }

    // Get mock weather data for demo
    getMockWeatherData(city) {
        const mockData = this.config.mockData?.weather?.[city];
        if (mockData) {
            return {
                ...mockData,
                timestamp: new Date().toISOString(),
                source: 'Mock'
            };
        }

        // Fallback mock data
        return {
            city: city,
            condition: 'clear',
            temperature: 25 + Math.random() * 15,
            humidity: 50 + Math.random() * 30,
            windSpeed: Math.random() * 10,
            visibility: 8000 + Math.random() * 2000,
            risk: 0.1 + Math.random() * 0.3,
            timestamp: new Date().toISOString(),
            source: 'Mock'
        };
    }

    // Street Lighting Data via Overpass API
    async getLightingData(city) {
        const cacheKey = `lighting_${city}`;
        
        // Check cache first
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).data;
        }

        try {
            const cityConfig = this.config.cities[city];
            if (!cityConfig) {
                throw new Error(`City configuration not found for ${city}`);
            }

            const bbox = cityConfig.bbox;
            const query = `
                [out:json][timeout:25];
                (
                    node["highway"="street_lamp"](${bbox[0]},${bbox[1]},${bbox[2]},${bbox[3]});
                    node["highway"="traffic_signals"](${bbox[0]},${bbox[1]},${bbox[2]},${bbox[3]});
                );
                out body;
                >;
                out skel qt;
            `;

            const response = await fetch(this.config.APIs.overpass.baseUrl, {
                method: 'POST',
                body: query,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                timeout: this.config.APIs.overpass.timeout
            });

            if (!response.ok) {
                throw new Error(`Overpass API error: ${response.status}`);
            }

            const data = await response.json();
            const processedData = this.processLightingData(data, city, bbox);
            
            // Cache the result
            this.cacheData(cacheKey, processedData);
            
            return processedData;
        } catch (error) {
            console.warn(`Lighting API failed for ${city}, using mock data:`, error);
            return this.getMockLightingData(city);
        }
    }

    // Process lighting data from Overpass API
    processLightingData(rawData, city, bbox) {
        try {
            const streetLamps = rawData.elements?.filter(el => 
                el.type === 'node' && el.tags?.highway === 'street_lamp'
            ) || [];

            const trafficSignals = rawData.elements?.filter(el => 
                el.type === 'node' && el.tags?.highway === 'traffic_signals'
            ) || [];

            // Calculate lighting density
            const area = (bbox[2] - bbox[0]) * (bbox[3] - bbox[1]);
            const totalLighting = streetLamps.length + trafficSignals.length;
            const density = Math.min(totalLighting / (area * 1000), 1.0); // Normalize to 0-1

            // Assess lighting quality based on density
            let quality = 'poor';
            if (density > 0.8) quality = 'excellent';
            else if (density > 0.6) quality = 'good';
            else if (density > 0.4) quality = 'moderate';
            else if (density > 0.2) quality = 'poor';

            return {
                city: city,
                streetLamps: streetLamps.length,
                trafficSignals: trafficSignals.length,
                totalLighting: totalLighting,
                density: density,
                quality: quality,
                coverage: this.calculateLightingCoverage(streetLamps, bbox),
                timestamp: new Date().toISOString(),
                source: 'API'
            };
        } catch (error) {
            console.error('Error processing lighting data:', error);
            return this.getMockLightingData(city);
        }
    }

    // Calculate lighting coverage percentage
    calculateLightingCoverage(lamps, bbox) {
        if (lamps.length === 0) return 0;

        const area = (bbox[2] - bbox[0]) * (bbox[3] - bbox[1]);
        const coverageRadius = 0.01; // Approximate lighting radius in degrees
        const totalCoverage = lamps.length * Math.PI * coverageRadius * coverageRadius;
        
        return Math.min((totalCoverage / area) * 100, 100);
    }

    // Get mock lighting data for demo
    getMockLightingData(city) {
        const mockData = this.config.mockData?.lighting?.[city];
        if (mockData) {
            return {
                ...mockData,
                timestamp: new Date().toISOString(),
                source: 'Mock'
            };
        }

        // Fallback mock data
        return {
            city: city,
            streetLamps: Math.floor(Math.random() * 100) + 50,
            trafficSignals: Math.floor(Math.random() * 20) + 10,
            totalLighting: Math.floor(Math.random() * 120) + 60,
            density: 0.5 + Math.random() * 0.4,
            quality: ['excellent', 'good', 'moderate', 'poor', 'veryPoor'][Math.floor(Math.random() * 5)],
            coverage: 60 + Math.random() * 30,
            timestamp: new Date().toISOString(),
            source: 'Mock'
        };
    }

    // Crime Data Integration
    async getCrimeData(city) {
        const cacheKey = `crime_${city}`;
        
        // Check cache first
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).data;
        }

        try {
            // For demo purposes, use mock data
            // In production, this would integrate with NCRB or police APIs
            const crimeData = this.getMockCrimeData(city);
            
            // Cache the result
            this.cacheData(cacheKey, crimeData);
            
            return crimeData;
        } catch (error) {
            console.error(`Crime data failed for ${city}:`, error);
            return this.getMockCrimeData(city);
        }
    }

    // Get mock crime data for demo
    getMockCrimeData(city) {
        const mockData = this.config.mockData?.incidents?.[city] || [];
        const cityConfig = this.config.cities[city];
        
        if (!cityConfig) {
            return {
                city: city,
                incidents: [],
                crimeRate: 0.5,
                riskLevel: 'moderate',
                timestamp: new Date().toISOString(),
                source: 'Mock'
            };
        }

        // Calculate crime rate based on incidents
        const recentIncidents = mockData.filter(incident => {
            const incidentTime = new Date(incident.time);
            const now = new Date();
            const hoursDiff = (now - incidentTime) / (1000 * 60 * 60);
            return hoursDiff <= 24; // Last 24 hours
        });

        const crimeRate = cityConfig.crimeRate;
        let riskLevel = 'low';
        
        if (crimeRate > 0.7) riskLevel = 'high';
        else if (crimeRate > 0.4) riskLevel = 'moderate';
        else riskLevel = 'low';

        return {
            city: city,
            incidents: recentIncidents,
            totalIncidents: mockData.length,
            recentIncidents: recentIncidents.length,
            crimeRate: crimeRate,
            riskLevel: riskLevel,
            categories: this.analyzeCrimeCategories(recentIncidents),
            timestamp: new Date().toISOString(),
            source: 'Mock'
        };
    }

    // Analyze crime categories
    analyzeCrimeCategories(incidents) {
        const categories = {};
        
        incidents.forEach(incident => {
            const type = incident.type;
            if (!categories[type]) {
                categories[type] = {
                    count: 0,
                    severity: 0,
                    weight: this.config.crimeCategories[type]?.weight || 0.5
                };
            }
            
            categories[type].count++;
            categories[type].severity += this.getSeverityValue(incident.severity);
        });

        // Calculate average severity for each category
        Object.keys(categories).forEach(type => {
            if (categories[type].count > 0) {
                categories[type].severity /= categories[type].count;
            }
        });

        return categories;
    }

    // Get severity value
    getSeverityValue(severity) {
        switch (severity) {
            case 'low': return 0.3;
            case 'medium': return 0.6;
            case 'high': return 0.9;
            default: return 0.5;
        }
    }

    // Calculate overall safety score
    calculateSafetyScore(city) {
        try {
            const cityConfig = this.config.cities[city];
            if (!cityConfig) return 50;

            // Get latest data
            const weatherData = this.cache.get(`weather_${city}`)?.data;
            const lightingData = this.cache.get(`lighting_${city}`)?.data;
            const crimeData = this.cache.get(`crime_${city}`)?.data;

            // Use mock data if cache is empty
            const weather = weatherData || this.getMockWeatherData(city);
            const lighting = lightingData || this.getMockLightingData(city);
            const crime = crimeData || this.getMockCrimeData(city);

            // Calculate weighted safety score
            const weights = this.config.safetyWeights;
            
            const crimeScore = 1 - crime.crimeRate;
            const lightingScore = lighting.density;
            const weatherScore = 1 - weather.risk;

            const safetyScore = (
                crimeScore * weights.crime +
                lightingScore * weights.lighting +
                weatherScore * weights.weather
            ) * 100;

            return Math.max(0, Math.min(100, Math.round(safetyScore)));
        } catch (error) {
            console.error('Error calculating safety score:', error);
            return 50; // Default score
        }
    }

    // Cache management
    initializeCache() {
        // Clear expired cache entries every minute
        setInterval(() => {
            this.clearExpiredCache();
        }, 60000);
    }

    cacheData(key, data) {
        this.cache.set(key, {
            data: data,
            timestamp: Date.now()
        });
    }

    isCacheValid(key) {
        const cached = this.cache.get(key);
        if (!cached) return false;
        
        return (Date.now() - cached.timestamp) < this.cacheTimeout;
    }

    clearExpiredCache() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now - value.timestamp > this.cacheTimeout) {
                this.cache.delete(key);
            }
        }
    }

    // Batch API calls for multiple cities
    async getBatchData(cities) {
        const promises = cities.map(city => ({
            city: city,
            weather: this.getWeatherData(city),
            lighting: this.getLightingData(city),
            crime: this.getCrimeData(city)
        }));

        const results = {};
        
        for (const promise of promises) {
            try {
                const [weather, lighting, crime] = await Promise.all([
                    promise.weather,
                    promise.lighting,
                    promise.crime
                ]);

                results[promise.city] = {
                    weather,
                    lighting,
                    crime,
                    safetyScore: this.calculateSafetyScore(promise.city)
                };
            } catch (error) {
                console.error(`Failed to get batch data for ${promise.city}:`, error);
                results[promise.city] = {
                    weather: this.getMockWeatherData(promise.city),
                    lighting: this.getMockLightingData(promise.city),
                    crime: this.getMockCrimeData(promise.city),
                    safetyScore: 50
                };
            }
        }

        return results;
    }

    // Emergency API calls
    async sendEmergencyAlert(type, location, details) {
        try {
            // In production, this would send to emergency services
            console.log('Emergency Alert:', { type, location, details, timestamp: new Date() });
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            return {
                success: true,
                alertId: 'EMG_' + Date.now(),
                responseTime: '1s',
                message: 'Emergency services notified'
            };
        } catch (error) {
            console.error('Emergency alert failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Route sharing API
    async shareRoute(route, contacts) {
        try {
            // In production, this would integrate with messaging services
            console.log('Route Sharing:', { route, contacts, timestamp: new Date() });
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            return {
                success: true,
                shareId: 'SHARE_' + Date.now(),
                message: 'Route shared successfully'
            };
        } catch (error) {
            console.error('Route sharing failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SafetyAPI;
} else {
    // Browser environment
    window.SafetyAPI = SafetyAPI;
} 