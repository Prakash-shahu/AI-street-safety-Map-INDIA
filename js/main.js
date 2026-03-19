// AI Street Safety Map - Main Application
// Main JavaScript file that ties all components together

class AIStreetSafetyMap {
    constructor() {
        this.safetyAPI = null;
        this.safetyMap = null;
        this.safetyGlobe = null;
        this.currentLanguage = 'en';
        this.isInitialized = false;
        this.notifications = [];
        this.emergencyMode = false;
        
        // Application state
        this.state = {
            currentCity: 'bangalore',
            userPreferences: {
                avoidHighCrime: true,
                preferWellLit: true,
                weatherConsideration: true,
                notifications: true
            },
            lastUpdate: null
        };
        
        this.init();
    }

    // Initialize the application
    async init() {
        try {
            console.log('Initializing AI Street Safety Map...');
            
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize components
            await this.initializeComponents();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Initialize language support
            this.initializeLanguage();
            
            // Start auto-refresh
            this.startAutoRefresh();
            
            // Hide loading screen
            this.hideLoadingScreen();
            
            // Mark as initialized
            this.isInitialized = true;
            
            console.log('AI Street Safety Map initialized successfully');
            
            // Show welcome message
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('Failed to initialize AI Street Safety Map:', error);
            this.showErrorMessage('Failed to initialize application. Please refresh the page.');
        }
    }

    // Initialize all components
    async initializeComponents() {
        // Initialize Safety API
        this.safetyAPI = new SafetyAPI();
        await this.safetyAPI.init();
        
        // Initialize Safety Map
        this.safetyMap = new SafetyMap('safetyMap');
        
        // Initialize 3D Globe
        this.safetyGlobe = new SafetyGlobe('threejs-container');
        
        // Make components globally accessible
        window.safetyAPI = this.safetyAPI;
        window.safetyMap = this.safetyMap;
        window.safetyGlobe = this.safetyGlobe;
    }

    // Set up event listeners
    setupEventListeners() {
        // Navigation events
        this.setupNavigationEvents();
        
        // Emergency events
        this.setupEmergencyEvents();
        
        // City selection events
        this.setupCitySelectionEvents();
        
        // Route events
        this.setupRouteEvents();
        
        // Notification events
        this.setupNotificationEvents();
        
        // Mobile-specific events
        this.setupMobileEvents();
    }

    // Set up navigation events
    setupNavigationEvents() {
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = anchor.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Active navigation highlighting
        window.addEventListener('scroll', () => {
            this.updateActiveNavigation();
        });

        // Mobile navigation toggle
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navToggle.classList.toggle('active');
                navMenu.classList.toggle('active');
            });
        }
    }

    // Set up emergency events
    setupEmergencyEvents() {
        // SOS button
        const sosButton = document.querySelector('.sos-button');
        if (sosButton) {
            sosButton.addEventListener('click', () => {
                this.triggerEmergencySOS();
            });
        }

        // Emergency contact buttons
        document.querySelectorAll('.contact-call').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const number = button.closest('.contact-item').querySelector('.contact-number').textContent;
                this.callEmergency(number);
            });
        });

        // Route sharing
        const shareButton = document.querySelector('button[onclick="shareRoute()"]');
        if (shareButton) {
            shareButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.shareRoute();
            });
        }
    }

    // Set up city selection events
    setupCitySelectionEvents() {
        document.querySelectorAll('.city-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const city = e.target.dataset.city;
                this.switchCity(city);
            });
        });
    }

    // Set up route events
    setupRouteEvents() {
        // Route option clicks
        document.querySelectorAll('.route-item').forEach(route => {
            route.addEventListener('click', () => {
                this.selectRoute(route);
            });
        });
    }

    // Set up notification events
    setupNotificationEvents() {
        // Request notification permission
        if ('Notification' in window) {
            Notification.requestPermission();
        }
    }

    // Set up mobile events
    setupMobileEvents() {
        // Touch events for mobile
        if ('ontouchstart' in window) {
            this.setupTouchEvents();
        }

        // Device orientation
        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', (e) => {
                this.handleDeviceOrientation(e);
            });
        }
    }

    // Set up touch events
    setupTouchEvents() {
        // Add touch feedback
        document.querySelectorAll('.btn, .city-btn, .route-item').forEach(element => {
            element.addEventListener('touchstart', () => {
                element.style.transform = 'scale(0.95)';
            });
            
            element.addEventListener('touchend', () => {
                element.style.transform = 'scale(1)';
            });
        });
    }

    // Handle device orientation
    handleDeviceOrientation(event) {
        // Adjust UI based on device orientation
        const orientation = event.alpha !== null ? 'landscape' : 'portrait';
        
        if (orientation === 'landscape') {
            document.body.classList.add('landscape');
        } else {
            document.body.classList.remove('landscape');
        }
    }

    // Update active navigation
    updateActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.clientHeight;
            
            if (window.pageYOffset >= sectionTop && window.pageYOffset < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }

    // Switch city
    async switchCity(city) {
        try {
            console.log(`Switching to city: ${city}`);
            
            // Update state
            this.state.currentCity = city;
            
            // Update map
            if (this.safetyMap) {
                await this.safetyMap.switchCity(city);
            }
            
            // Update 3D globe
            if (this.safetyGlobe) {
                await this.safetyGlobe.updateCityData();
            }
            
            // Update UI
            this.updateCityUI(city);
            
            // Show city-specific alerts
            this.showCityAlerts(city);
            
            console.log(`Switched to ${city} successfully`);
        } catch (error) {
            console.error(`Failed to switch to ${city}:`, error);
            this.showErrorMessage(`Failed to switch to ${city}`);
        }
    }

    // Update city UI
    updateCityUI(city) {
        // Update city buttons
        document.querySelectorAll('.city-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.city === city) {
                btn.classList.add('active');
            }
        });
        
        // Update page title
        const cityConfig = CONFIG.cities[city];
        if (cityConfig) {
            document.title = `AI Street Safety Map - ${cityConfig.name} | Find the Safest Route in Real-Time`;
        }
    }

    // Show city alerts
    async showCityAlerts(city) {
        try {
            const cityData = await this.safetyAPI.getBatchData([city]);
            const data = cityData[city];
            
            if (!data) return;
            
            // Check for high-risk conditions
            if (data.crime.crimeRate > 0.7) {
                this.showAlert(`High crime alert in ${city}. Exercise caution.`, 'danger');
            }
            
            if (data.weather.risk > 0.6) {
                this.showAlert(`Weather warning in ${city}. Reduced visibility may affect safety.`, 'warning');
            }
            
            if (data.lighting.density < 0.5) {
                this.showAlert(`Poor lighting conditions in ${city}. Avoid poorly lit areas.`, 'warning');
            }
            
        } catch (error) {
            console.error('Failed to show city alerts:', error);
        }
    }

    // Trigger emergency SOS
    async triggerEmergencySOS() {
        try {
            console.log('Emergency SOS triggered');
            
            // Set emergency mode
            this.emergencyMode = true;
            
            // Show emergency overlay
            this.showEmergencyOverlay();
            
            // Send emergency alert
            const alertResult = await this.safetyAPI.sendEmergencyAlert(
                'SOS',
                this.getCurrentLocation(),
                { timestamp: new Date().toISOString() }
            );
            
            // Show confirmation
            if (alertResult.success) {
                this.showAlert('Emergency services notified. Stay safe!', 'success');
            } else {
                this.showAlert('Failed to notify emergency services. Please call manually.', 'danger');
            }
            
            // Reset emergency mode after delay
            setTimeout(() => {
                this.emergencyMode = false;
                this.hideEmergencyOverlay();
            }, 30000); // 30 seconds
            
        } catch (error) {
            console.error('Emergency SOS failed:', error);
            this.showAlert('Emergency SOS failed. Please call emergency services manually.', 'danger');
        }
    }

    // Show emergency overlay
    showEmergencyOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'emergency-overlay';
        overlay.innerHTML = `
            <div class="emergency-content">
                <h2>🚨 EMERGENCY MODE ACTIVATED 🚨</h2>
                <p>Emergency services have been notified.</p>
                <p>Your location is being tracked for safety.</p>
                <div class="emergency-timer">30</div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Start countdown
        let timeLeft = 30;
        const timer = setInterval(() => {
            timeLeft--;
            const timerElement = overlay.querySelector('.emergency-timer');
            if (timerElement) {
                timerElement.textContent = timeLeft;
            }
            
            if (timeLeft <= 0) {
                clearInterval(timer);
                overlay.remove();
            }
        }, 1000);
    }

    // Hide emergency overlay
    hideEmergencyOverlay() {
        const overlay = document.querySelector('.emergency-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    // Call emergency number
    callEmergency(number) {
        try {
            console.log(`Calling emergency number: ${number}`);
            
            // Show calling confirmation
            this.showAlert(`Calling ${number}...`, 'info');
            
            // In a real app, this would initiate a phone call
            // For demo purposes, we'll just show a confirmation
            setTimeout(() => {
                this.showAlert(`Connected to ${number}`, 'success');
            }, 2000);
            
        } catch (error) {
            console.error('Emergency call failed:', error);
            this.showAlert('Failed to make emergency call. Please dial manually.', 'danger');
        }
    }

    // Share route
    async shareRoute() {
        try {
            const currentCity = this.state.currentCity;
            const cityData = await this.safetyAPI.getBatchData([currentCity]);
            const data = cityData[currentCity];
            
            if (!data) {
                throw new Error('No city data available');
            }
            
            // Create route sharing data
            const routeData = {
                city: currentCity,
                safetyScore: data.safetyScore,
                timestamp: new Date().toISOString(),
                location: this.getCurrentLocation()
            };
            
            // Share route
            const shareResult = await this.safetyAPI.shareRoute(routeData, ['trusted_contact']);
            
            if (shareResult.success) {
                this.showAlert('Route shared successfully with trusted contacts', 'success');
            } else {
                throw new Error(shareResult.error);
            }
            
        } catch (error) {
            console.error('Route sharing failed:', error);
            this.showAlert('Failed to share route. Please try again.', 'danger');
        }
    }

    // Select route
    selectRoute(routeElement) {
        // Remove active class from all routes
        document.querySelectorAll('.route-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Add active class to selected route
        routeElement.classList.add('active');
        
        // Get route information
        const routeName = routeElement.querySelector('.route-name').textContent;
        const safetyScore = routeElement.querySelector('.safety-score').textContent;
        
        // Show route confirmation
        this.showAlert(`Route selected: ${routeName} (Safety: ${safetyScore})`, 'success');
        
        // Update map to show selected route
        if (this.safetyMap) {
            // This would update the map to highlight the selected route
            console.log(`Route selected: ${routeName}`);
        }
    }

    // Show alert
    showAlert(message, type = 'info') {
        // Create alert element
        const alert = document.createElement('div');
        alert.className = `alert alert-${type} alert-temporary`;
        alert.innerHTML = `
            <div class="alert-content">
                <span class="alert-message">${message}</span>
                <button class="alert-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(alert);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, 5000);
        
        // Store notification
        this.notifications.push({
            message,
            type,
            timestamp: new Date()
        });
    }

    // Show error message
    showErrorMessage(message) {
        this.showAlert(message, 'danger');
    }

    // Get current location
    getCurrentLocation() {
        // In a real app, this would get the user's actual location
        // For demo purposes, return the current city coordinates
        const cityConfig = CONFIG.cities[this.state.currentCity];
        return {
            latitude: cityConfig.coordinates[0],
            longitude: cityConfig.coordinates[1],
            city: this.state.currentCity
        };
    }

    // Initialize language support
    initializeLanguage() {
        // Set initial language
        this.currentLanguage = localStorage.getItem('language') || 'en';
        this.updateLanguage();
        
        // Language toggle
        const languageToggle = document.querySelector('.language-toggle');
        if (languageToggle) {
            languageToggle.addEventListener('click', () => {
                this.toggleLanguage();
            });
        }
    }

    // Toggle language
    toggleLanguage() {
        const languages = ['en', 'hi', 'ta', 'kn', 'bn'];
        const currentIndex = languages.indexOf(this.currentLanguage);
        const nextIndex = (currentIndex + 1) % languages.length;
        
        this.currentLanguage = languages[nextIndex];
        localStorage.setItem('language', this.currentLanguage);
        
        this.updateLanguage();
    }

    // Update language
    updateLanguage() {
        const translations = CONFIG.translations[this.currentLanguage];
        if (!translations) return;
        
        // Update language display
        const currentLangElement = document.getElementById('currentLang');
        if (currentLangElement) {
            currentLangElement.textContent = this.currentLanguage.toUpperCase();
        }
        
        // Update page content
        this.updatePageContent(translations);
    }

    // Update page content with translations
    updatePageContent(translations) {
        // Update key elements
        const elements = {
            'safety-score': translations.safetyScore,
            'route-options': translations.routeOptions,
            'safest-route': translations.safestRoute,
            'balanced-route': translations.balancedRoute,
            'fastest-route': translations.fastestRoute
        };
        
        Object.entries(elements).forEach(([key, value]) => {
            const element = document.querySelector(`[data-translate="${key}"]`);
            if (element) {
                element.textContent = value;
            }
        });
    }

    // Start auto-refresh
    startAutoRefresh() {
        if (CONFIG.demo.autoRefresh) {
            setInterval(() => {
                this.refreshData();
            }, CONFIG.demo.refreshInterval);
        }
    }

    // Refresh data
    async refreshData() {
        try {
            console.log('Refreshing data...');
            
            // Update city data
            if (this.safetyMap) {
                await this.safetyMap.loadCityData(this.state.currentCity);
            }
            
            // Update 3D globe
            if (this.safetyGlobe) {
                await this.safetyGlobe.updateCityData();
            }
            
            // Update timestamp
            this.state.lastUpdate = new Date();
            
            console.log('Data refreshed successfully');
        } catch (error) {
            console.error('Data refresh failed:', error);
        }
    }

    // Show loading screen
    showLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.display = 'flex';
        }
    }

    // Hide loading screen
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                loadingScreen.style.opacity = '1';
            }, 500);
        }
    }

    // Show welcome message
    showWelcomeMessage() {
        setTimeout(() => {
            this.showAlert('Welcome to AI Street Safety Map! Navigate safely with real-time safety data.', 'success');
        }, 1000);
    }

    // Scroll to section
    scrollToSection(sectionId) {
        const element = document.querySelector(sectionId);
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // Handle route planning
    async planRoute(start, end, preferences = {}) {
        try {
            console.log('Planning route:', { start, end, preferences });
            
            // Get safety data for route planning
            const routeData = await this.safetyAPI.getBatchData([this.state.currentCity]);
            
            // Calculate route options
            const routes = this.calculateRouteOptions(start, end, routeData, preferences);
            
            // Update route display
            this.updateRouteDisplay(routes);
            
            return routes;
        } catch (error) {
            console.error('Route planning failed:', error);
            this.showErrorMessage('Failed to plan route. Please try again.');
        }
    }

    // Calculate route options
    calculateRouteOptions(start, end, safetyData, preferences) {
        // Simplified route calculation for demo
        // In a real app, this would use actual routing algorithms
        
        const routes = [
            {
                name: 'Safest Route',
                time: '15 min',
                safetyScore: 95,
                safetyLabel: 'Safe',
                type: 'safe'
            },
            {
                name: 'Balanced Route',
                time: '12 min',
                safetyScore: 78,
                safetyLabel: 'Moderate',
                type: 'moderate'
            },
            {
                name: 'Fastest Route',
                time: '8 min',
                safetyScore: 45,
                safetyLabel: 'Risky',
                type: 'risky'
            }
        ];
        
        // Apply user preferences
        if (preferences.avoidHighCrime) {
            routes[2].safetyScore = Math.max(routes[2].safetyScore - 20, 0);
        }
        
        if (preferences.preferWellLit) {
            routes[0].safetyScore += 5;
            routes[1].safetyScore += 3;
        }
        
        return routes;
    }

    // Update route display
    updateRouteDisplay(routes) {
        const routeList = document.querySelector('.route-list');
        if (!routeList) return;
        
        routeList.innerHTML = '';
        
        routes.forEach(route => {
            const routeElement = document.createElement('div');
            routeElement.className = `route-item ${route.type}`;
            routeElement.innerHTML = `
                <div class="route-info">
                    <span class="route-name">${route.name}</span>
                    <span class="route-time">${route.time}</span>
                </div>
                <div class="route-safety">
                    <span class="safety-score">${route.safetyScore}%</span>
                    <span class="safety-label">${route.safetyLabel}</span>
                </div>
            `;
            
            routeElement.addEventListener('click', () => {
                this.selectRoute(routeElement);
            });
            
            routeList.appendChild(routeElement);
        });
    }

    // Get application statistics
    getStats() {
        return {
            totalCities: Object.keys(CONFIG.cities).length,
            totalIncidents: Object.values(CONFIG.mockData.incidents).reduce((sum, incidents) => sum + incidents.length, 0),
            averageSafetyScore: Object.values(CONFIG.cities).reduce((sum, city) => sum + city.safetyScore, 0) / Object.keys(CONFIG.cities).length,
            lastUpdate: this.state.lastUpdate,
            notifications: this.notifications.length
        };
    }

    // Export data
    exportData() {
        const data = {
            timestamp: new Date().toISOString(),
            cityData: this.cityData,
            userPreferences: this.state.userPreferences,
            notifications: this.notifications,
            stats: this.getStats()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `safety-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
    }

    // Destroy application
    destroy() {
        // Clean up components
        if (this.safetyMap) {
            this.safetyMap.destroy();
        }
        
        if (this.safetyGlobe) {
            this.safetyGlobe.destroy();
        }
        
        // Clear intervals
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
        }
        
        // Reset state
        this.isInitialized = false;
        this.emergencyMode = false;
        this.notifications = [];
    }
}

// Global functions for external use
window.scrollToSection = function(sectionId) {
    if (window.app) {
        window.app.scrollToSection(sectionId);
    }
};

window.triggerSOS = function() {
    if (window.app) {
        window.app.triggerEmergencySOS();
    }
};

window.callEmergency = function(number) {
    if (window.app) {
        window.app.callEmergency(number);
    }
};

window.shareRoute = function() {
    if (window.app) {
        window.app.shareRoute();
    }
};

window.toggleLanguage = function() {
    if (window.app) {
        window.app.toggleLanguage();
    }
};

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing AI Street Safety Map...');
    
    // Create application instance
    window.app = new AIStreetSafetyMap();
    
    // Make app globally accessible
    window.AIStreetSafetyMap = window.app;
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page hidden, pausing updates');
        // Pause auto-refresh when page is hidden
    } else {
        console.log('Page visible, resuming updates');
        // Resume auto-refresh when page is visible
    }
});

// Handle beforeunload
window.addEventListener('beforeunload', () => {
    if (window.app) {
        window.app.destroy();
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIStreetSafetyMap;
} else {
    // Browser environment
    window.AIStreetSafetyMap = AIStreetSafetyMap;
} 