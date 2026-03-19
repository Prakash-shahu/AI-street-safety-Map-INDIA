// AI Street Safety Map - Map Functionality
// Interactive safety map using Leaflet.js for Indian cities

class SafetyMap {
    constructor(containerId) {
        this.containerId = containerId;
        this.map = null;
        this.markers = [];
        this.routes = [];
        this.currentCity = 'bangalore';
        this.safetyAPI = null;
        this.cityData = {};
        this.incidentLayers = {};
        this.safetyLayers = {};
        
        // Map configuration
        this.mapConfig = {
            defaultZoom: 12,
            maxZoom: 18,
            minZoom: 8,
            tileLayer: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            attribution: '© OpenStreetMap contributors'
        };
        
        // Safety color scheme
        this.safetyColors = {
            safe: '#4CAF50',
            moderate: '#FF9800',
            high: '#F44336',
            veryHigh: '#D32F2F'
        };
        
        this.init();
    }

    // Initialize the map
    async init() {
        try {
            console.log('Initializing Safety Map...');
            
            // Initialize Safety API
            this.safetyAPI = new SafetyAPI();
            await this.safetyAPI.init();
            
            // Create map instance
            this.createMap();
            
            // Load initial city data
            await this.loadCityData(this.currentCity);
            
            // Set up event listeners
            this.setupEventListeners();
            
            console.log('Safety Map initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Safety Map:', error);
        }
    }

    // Create Leaflet map instance
    createMap() {
        const container = document.getElementById(this.containerId);
        if (!container) {
            throw new Error(`Map container not found: ${this.containerId}`);
        }

        // Create map with default city coordinates
        const defaultCity = CONFIG.cities[this.currentCity];
        this.map = L.map(this.containerId, {
            center: defaultCity.coordinates,
            zoom: this.mapConfig.defaultZoom,
            maxZoom: this.mapConfig.maxZoom,
            minZoom: this.mapConfig.minZoom,
            zoomControl: true,
            attributionControl: true
        });

        // Add tile layer
        L.tileLayer(this.mapConfig.tileLayer, {
            attribution: this.mapConfig.attribution,
            maxZoom: this.mapConfig.maxZoom
        }).addTo(this.map);

        // Add custom controls
        this.addCustomControls();
        
        // Add scale bar
        L.control.scale({
            imperial: false,
            metric: true,
            position: 'bottomleft'
        }).addTo(this.map);
    }

    // Add custom map controls
    addCustomControls() {
        // Safety legend control
        const legend = L.control({ position: 'bottomright' });
        
        legend.onAdd = () => {
            const div = L.DomUtil.create('div', 'safety-legend');
            div.innerHTML = `
                <div class="legend-header">
                    <h4>Safety Legend</h4>
                </div>
                <div class="legend-items">
                    <div class="legend-item">
                        <span class="legend-color" style="background: ${this.safetyColors.safe}"></span>
                        <span>Safe Zone</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: ${this.safetyColors.moderate}"></span>
                        <span>Moderate Risk</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: ${this.safetyColors.high}"></span>
                        <span>High Risk</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: ${this.safetyColors.veryHigh}"></span>
                        <span>Very High Risk</span>
                    </div>
                </div>
            `;
            return div;
        };
        
        legend.addTo(this.map);

        // Layer control
        this.layerControl = L.control.layers(null, null, {
            position: 'topright',
            collapsed: false
        }).addTo(this.map);
    }

    // Set up event listeners
    setupEventListeners() {
        // City selector buttons
        document.querySelectorAll('.city-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const city = e.target.dataset.city;
                this.switchCity(city);
            });
        });

        // Map click events
        this.map.on('click', (e) => {
            this.handleMapClick(e);
        });

        // Map zoom events
        this.map.on('zoomend', () => {
            this.updateSafetyOverlay();
        });
    }

    // Switch to different city
    async switchCity(city) {
        try {
            console.log(`Switching to city: ${city}`);
            
            // Update active button
            document.querySelectorAll('.city-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.city === city) {
                    btn.classList.add('active');
                }
            });

            // Clear existing data
            this.clearMapData();
            
            // Update current city
            this.currentCity = city;
            
            // Load new city data
            await this.loadCityData(city);
            
            // Update map view
            this.updateMapView();
            
            // Update safety score display
            this.updateSafetyScoreDisplay();
            
            console.log(`Switched to ${city} successfully`);
        } catch (error) {
            console.error(`Failed to switch to ${city}:`, error);
        }
    }

    // Load city data
    async loadCityData(city) {
        try {
            console.log(`Loading data for ${city}...`);
            
            // Get city configuration
            const cityConfig = CONFIG.cities[city];
            if (!cityConfig) {
                throw new Error(`City configuration not found: ${city}`);
            }

            // Load all data types
            const [weather, lighting, crime] = await Promise.all([
                this.safetyAPI.getWeatherData(city),
                this.safetyAPI.getLightingData(city),
                this.safetyAPI.getCrimeData(city)
            ]);

            // Store city data
            this.cityData[city] = {
                config: cityConfig,
                weather: weather,
                lighting: lighting,
                crime: crime,
                safetyScore: this.safetyAPI.calculateSafetyScore(city)
            };

            // Create map layers
            this.createMapLayers(city);
            
            console.log(`Data loaded for ${city}`);
        } catch (error) {
            console.error(`Failed to load data for ${city}:`, error);
        }
    }

    // Create map layers for city
    createMapLayers(city) {
        const cityData = this.cityData[city];
        if (!cityData) return;

        // Clear existing layers
        if (this.incidentLayers[city]) {
            this.map.removeLayer(this.incidentLayers[city]);
        }
        if (this.safetyLayers[city]) {
            this.map.removeLayer(this.safetyLayers[city]);
        }

        // Create incident markers layer
        this.incidentLayers[city] = L.layerGroup();
        this.createIncidentMarkers(city);
        this.map.addLayer(this.incidentLayers[city]);

        // Create safety overlay layer
        this.safetyLayers[city] = L.layerGroup();
        this.createSafetyOverlay(city);
        this.map.addLayer(this.safetyLayers[city]);

        // Add to layer control
        this.layerControl.addOverlay(this.incidentLayers[city], `${city} Incidents`);
        this.layerControl.addOverlay(this.safetyLayers[city], `${city} Safety Zones`);
    }

    // Create incident markers
    createIncidentMarkers(city) {
        const cityData = this.cityData[city];
        if (!cityData?.crime?.incidents) return;

        cityData.crime.incidents.forEach(incident => {
            const marker = this.createIncidentMarker(incident);
            this.incidentLayers[city].addLayer(marker);
        });
    }

    // Create individual incident marker
    createIncidentMarker(incident) {
        const severity = incident.severity;
        const crimeType = incident.type;
        
        // Get marker color based on severity
        let color = this.safetyColors.moderate;
        if (severity === 'high') color = this.safetyColors.high;
        else if (severity === 'low') color = this.safetyColors.safe;

        // Create custom marker icon
        const icon = L.divIcon({
            className: 'incident-marker',
            html: `<div style="background: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-exclamation-triangle" style="color: white; font-size: 10px;"></i>
                    </div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        // Create marker
        const marker = L.marker(incident.location, { icon: icon });
        
        // Add popup
        const popupContent = this.createIncidentPopup(incident);
        marker.bindPopup(popupContent);
        
        // Add click event
        marker.on('click', () => {
            this.handleIncidentClick(incident);
        });

        return marker;
    }

    // Create incident popup content
    createIncidentPopup(incident) {
        const crimeCategory = CONFIG.crimeCategories[incident.type] || {};
        const severityColor = this.getSeverityColor(incident.severity);
        
        return `
            <div class="incident-popup">
                <div class="popup-header" style="color: ${severityColor};">
                    <h4><i class="fas fa-exclamation-triangle"></i> ${incident.type.toUpperCase()}</h4>
                </div>
                <div class="popup-content">
                    <p><strong>Severity:</strong> <span style="color: ${severityColor};">${incident.severity}</span></p>
                    <p><strong>Time:</strong> ${incident.time}</p>
                    <p><strong>Risk Level:</strong> ${this.getRiskLevel(incident.severity)}</p>
                    <p><strong>Category Weight:</strong> ${crimeCategory.weight || 'N/A'}</p>
                </div>
                <div class="popup-actions">
                    <button class="btn btn-small btn-primary" onclick="reportIncident('${incident.id}')">
                        Report Update
                    </button>
                    <button class="btn btn-small btn-secondary" onclick="avoidArea([${incident.location.join(',')}])">
                        Avoid Area
                    </button>
                </div>
            </div>
        `;
    }

    // Create safety overlay
    createSafetyOverlay(city) {
        const cityData = this.cityData[city];
        if (!cityData) return;

        const cityConfig = cityData.config;
        const bbox = cityConfig.bbox;
        
        // Create safety grid
        const gridSize = 0.01; // Grid size in degrees
        const safetyGrid = [];
        
        for (let lat = bbox[0]; lat <= bbox[2]; lat += gridSize) {
            for (let lng = bbox[1]; lng <= bbox[3]; lng += gridSize) {
                const safetyScore = this.calculateGridSafetyScore(lat, lng, cityData);
                const color = this.getSafetyColor(safetyScore);
                
                if (safetyScore < 0.8) { // Only show areas with safety concerns
                    const rect = L.rectangle([
                        [lat, lng],
                        [lat + gridSize, lng + gridSize]
                    ], {
                        color: color,
                        fillColor: color,
                        fillOpacity: 0.3,
                        weight: 1
                    });
                    
                    // Add popup with safety information
                    rect.bindPopup(this.createSafetyPopup(lat, lng, safetyScore, cityData));
                    
                    this.safetyLayers[city].addLayer(rect);
                }
            }
        }
    }

    // Calculate safety score for grid cell
    calculateGridSafetyScore(lat, lng, cityData) {
        let score = 1.0; // Base score
        
        // Crime proximity factor
        const crimeFactor = this.calculateCrimeProximity(lat, lng, cityData.crime.incidents);
        score *= (1 - crimeFactor * 0.4);
        
        // Lighting factor
        const lightingFactor = this.calculateLightingFactor(lat, lng, cityData.lighting);
        score *= lightingFactor;
        
        // Weather factor
        const weatherFactor = 1 - cityData.weather.risk;
        score *= weatherFactor;
        
        return Math.max(0, Math.min(1, score));
    }

    // Calculate crime proximity factor
    calculateCrimeProximity(lat, lng, incidents) {
        if (!incidents || incidents.length === 0) return 0;
        
        let totalFactor = 0;
        incidents.forEach(incident => {
            const distance = this.calculateDistance(lat, lng, incident.location[0], incident.location[1]);
            const severity = this.getSeverityValue(incident.severity);
            const factor = severity / (1 + distance * 100); // Distance decay
            totalFactor += factor;
        });
        
        return Math.min(totalFactor, 1);
    }

    // Calculate lighting factor
    calculateLightingFactor(lat, lng, lightingData) {
        // Simplified lighting calculation based on city-wide data
        return lightingData.density;
    }

    // Calculate distance between two points
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    // Create safety popup
    createSafetyPopup(lat, lng, safetyScore, cityData) {
        const scorePercent = Math.round(safetyScore * 100);
        const color = this.getSafetyColor(safetyScore);
        
        return `
            <div class="safety-popup">
                <div class="popup-header">
                    <h4>Safety Assessment</h4>
                </div>
                <div class="popup-content">
                    <p><strong>Location:</strong> ${lat.toFixed(4)}, ${lng.toFixed(4)}</p>
                    <p><strong>Safety Score:</strong> <span style="color: ${color};">${scorePercent}%</span></p>
                    <p><strong>Risk Level:</strong> ${this.getRiskLevelFromScore(safetyScore)}</p>
                    <div class="safety-breakdown">
                        <p><strong>Crime Risk:</strong> ${Math.round((1 - cityData.crime.crimeRate) * 100)}%</p>
                        <p><strong>Lighting Quality:</strong> ${cityData.lighting.quality}</p>
                        <p><strong>Weather Risk:</strong> ${Math.round(cityData.weather.risk * 100)}%</p>
                    </div>
                </div>
            </div>
        `;
    }

    // Update map view for current city
    updateMapView() {
        const cityData = this.cityData[this.currentCity];
        if (!cityData) return;

        const cityConfig = cityData.config;
        
        // Fly to city center
        this.map.flyTo(cityConfig.coordinates, this.mapConfig.defaultZoom, {
            duration: 1.5,
            easeLinearity: 0.25
        });
    }

    // Update safety score display
    updateSafetyScoreDisplay() {
        const cityData = this.cityData[this.currentCity];
        if (!cityData) return;

        const safetyScore = cityData.safetyScore;
        const safetyLabel = this.getSafetyLabel(safetyScore);
        const safetyColor = this.getSafetyColor(safetyScore / 100);

        // Update main safety score
        const scoreElement = document.getElementById('safetyScore');
        const labelElement = document.getElementById('safetyLabel');
        
        if (scoreElement) scoreElement.textContent = safetyScore;
        if (labelElement) {
            labelElement.textContent = safetyLabel;
            labelElement.style.color = safetyColor;
        }

        // Update breakdown scores
        this.updateBreakdownScores();
    }

    // Update breakdown scores
    updateBreakdownScores() {
        const cityData = this.cityData[this.currentCity];
        if (!cityData) return;

        // Crime score
        const crimeScoreElement = document.getElementById('crimeScore');
        if (crimeScoreElement) {
            const crimeScore = Math.round((1 - cityData.crime.crimeRate) * 100);
            crimeScoreElement.textContent = `${crimeScore}%`;
        }

        // Lighting score
        const lightingScoreElement = document.getElementById('lightingScore');
        if (lightingScoreElement) {
            const lightingScore = Math.round(cityData.lighting.density * 100);
            lightingScoreElement.textContent = `${lightingScore}%`;
        }

        // Weather score
        const weatherScoreElement = document.getElementById('weatherScore');
        if (weatherScoreElement) {
            const weatherScore = Math.round((1 - cityData.weather.risk) * 100);
            weatherScoreElement.textContent = `${weatherScore}%`;
        }
    }

    // Handle map click
    handleMapClick(e) {
        const latlng = e.latlng;
        console.log('Map clicked at:', latlng);
        
        // Show safety information for clicked location
        this.showLocationSafetyInfo(latlng);
    }

    // Handle incident click
    handleIncidentClick(incident) {
        console.log('Incident clicked:', incident);
        
        // Show detailed incident information
        this.showIncidentDetails(incident);
        
        // Trigger safety alert if high severity
        if (incident.severity === 'high') {
            this.triggerSafetyAlert(incident);
        }
    }

    // Show location safety information
    showLocationSafetyInfo(latlng) {
        const cityData = this.cityData[this.currentCity];
        if (!cityData) return;

        const safetyScore = this.calculateGridSafetyScore(latlng.lat, latlng.lng, cityData);
        const color = this.getSafetyColor(safetyScore);
        
        // Create temporary popup
        const popup = L.popup()
            .setLatLng(latlng)
            .setContent(this.createSafetyPopup(latlng.lat, latlng.lng, safetyScore, cityData))
            .openOn(this.map);
    }

    // Show incident details
    showIncidentDetails(incident) {
        // Create modal or expand popup with detailed information
        console.log('Showing incident details:', incident);
        
        // You can implement a modal here to show detailed incident information
        // For now, we'll just log it
    }

    // Trigger safety alert
    triggerSafetyAlert(incident) {
        console.log('Triggering safety alert for incident:', incident);
        
        // Show notification
        this.showNotification(`High-risk incident reported in your area: ${incident.type}`, 'warning');
        
        // Update safety score
        this.updateSafetyScoreDisplay();
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `alert alert-${type}`;
        notification.innerHTML = `
            <div class="alert-content">
                <span class="alert-message">${message}</span>
                <button class="alert-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    // Update safety overlay based on zoom level
    updateSafetyOverlay() {
        const zoom = this.map.getZoom();
        
        // Adjust safety overlay visibility based on zoom
        if (zoom < 10) {
            // Hide detailed safety overlay at low zoom
            Object.values(this.safetyLayers).forEach(layer => {
                layer.setStyle({ opacity: 0.1 });
            });
        } else {
            // Show full safety overlay at high zoom
            Object.values(this.safetyLayers).forEach(layer => {
                layer.setStyle({ opacity: 0.3 });
            });
        }
    }

    // Clear map data
    clearMapData() {
        // Clear markers
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];

        // Clear routes
        this.routes.forEach(route => {
            this.map.removeLayer(route);
        });
        this.routes = [];

        // Clear layers
        Object.values(this.incidentLayers).forEach(layer => {
            if (layer) this.map.removeLayer(layer);
        });
        Object.values(this.safetyLayers).forEach(layer => {
            if (layer) this.map.removeLayer(layer);
        });
    }

    // Utility methods
    getSafetyColor(score) {
        if (score >= 0.8) return this.safetyColors.safe;
        if (score >= 0.6) return this.safetyColors.moderate;
        if (score >= 0.4) return this.safetyColors.high;
        return this.safetyColors.veryHigh;
    }

    getSafetyLabel(score) {
        if (score >= 80) return 'Safe';
        if (score >= 60) return 'Moderate';
        if (score >= 40) return 'High Risk';
        return 'Very High Risk';
    }

    getRiskLevel(severity) {
        switch (severity) {
            case 'low': return 'Low Risk';
            case 'medium': return 'Medium Risk';
            case 'high': return 'High Risk';
            default: return 'Unknown';
        }
    }

    getRiskLevelFromScore(score) {
        if (score >= 0.8) return 'Low Risk';
        if (score >= 0.6) return 'Medium Risk';
        if (score >= 0.4) return 'High Risk';
        return 'Very High Risk';
    }

    getSeverityColor(severity) {
        switch (severity) {
            case 'low': return this.safetyColors.safe;
            case 'medium': return this.safetyColors.moderate;
            case 'high': return this.safetyColors.high;
            default: return this.safetyColors.moderate;
        }
    }

    getSeverityValue(severity) {
        switch (severity) {
            case 'low': return 0.3;
            case 'medium': return 0.6;
            case 'high': return 0.9;
            default: return 0.5;
        }
    }

    // Public methods for external use
    getCurrentCity() {
        return this.currentCity;
    }

    getCityData(city = null) {
        const targetCity = city || this.currentCity;
        return this.cityData[targetCity];
    }

    getSafetyScore(city = null) {
        const targetCity = city || this.currentCity;
        return this.cityData[targetCity]?.safetyScore || 50;
    }

    // Destroy map instance
    destroy() {
        if (this.map) {
            this.map.remove();
            this.map = null;
        }
        
        this.markers = [];
        this.routes = [];
        this.cityData = {};
        this.incidentLayers = {};
        this.safetyLayers = {};
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SafetyMap;
} else {
    // Browser environment
    window.SafetyMap = SafetyMap;
} 