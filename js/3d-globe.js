// AI Street Safety Map - 3D Globe Visualization
// Interactive 3D globe using Three.js for safety data visualization

class SafetyGlobe {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = null;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.globe = null;
        this.cityPoints = [];
        this.controls = null;
        this.animationId = null;
        this.safetyAPI = null;
        this.cityData = {};
        
        // Globe configuration
        this.config = {
            radius: 100,
            segments: 32,
            rotationSpeed: 0.001,
            cityPointSize: 5,
            animationDuration: 2000,
            colors: {
                safe: 0x4CAF50,
                moderate: 0xFF9800,
                high: 0xF44336,
                veryHigh: 0xD32F2F,
                ocean: 0x1976D2,
                land: 0x388E3C
            }
        };
        
        this.init();
    }

    // Initialize the 3D globe
    async init() {
        try {
            console.log('Initializing 3D Safety Globe...');
            
            // Initialize Safety API
            this.safetyAPI = new SafetyAPI();
            await this.safetyAPI.init();
            
            // Get container
            this.container = document.getElementById(this.containerId);
            if (!this.container) {
                throw new Error(`3D container not found: ${this.containerId}`);
            }
            
            // Create Three.js scene
            this.createScene();
            
            // Create globe geometry
            this.createGlobe();
            
            // Add city points
            this.addCityPoints();
            
            // Set up controls
            this.setupControls();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Start animation loop
            this.animate();
            
            console.log('3D Safety Globe initialized successfully');
        } catch (error) {
            console.error('Failed to initialize 3D Safety Globe:', error);
        }
    }

    // Create Three.js scene
    createScene() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1e3c72);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 200);
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Add renderer to container
        this.container.appendChild(this.renderer.domElement);
        
        // Add lighting
        this.addLighting();
        
        // Add atmosphere effect
        this.addAtmosphere();
    }

    // Add lighting to the scene
    addLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);
        
        // Directional light (sun)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(100, 100, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 500;
        this.scene.add(directionalLight);
        
        // Point light for city points
        const pointLight = new THREE.PointLight(0xffffff, 0.5, 300);
        pointLight.position.set(0, 0, 0);
        this.scene.add(pointLight);
    }

    // Add atmosphere effect
    addAtmosphere() {
        // Create atmospheric glow
        const atmosphereGeometry = new THREE.SphereGeometry(this.config.radius + 2, 32, 32);
        const atmosphereMaterial = new THREE.ShaderMaterial({
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                varying vec3 vNormal;
                void main() {
                    float intensity = pow(0.7 - dot(vNormal, vec3(0, 0, 1.0)), 2.0);
                    gl_FragColor = vec4(0.3, 0.6, 1.0, 1.0) * intensity;
                }
            `,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide
        });
        
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        this.scene.add(atmosphere);
    }

    // Create globe geometry
    createGlobe() {
        // Create sphere geometry for Earth
        const geometry = new THREE.SphereGeometry(this.config.radius, this.config.segments, this.config.segments);
        
        // Create Earth texture
        const textureLoader = new THREE.TextureLoader();
        const earthTexture = this.createEarthTexture();
        
        // Create material with Earth texture
        const material = new THREE.MeshPhongMaterial({
            map: earthTexture,
            bumpMap: earthTexture,
            bumpScale: 0.5,
            specularMap: earthTexture,
            specular: new THREE.Color(0x333333),
            shininess: 5
        });
        
        // Create globe mesh
        this.globe = new THREE.Mesh(geometry, material);
        this.globe.castShadow = true;
        this.globe.receiveShadow = true;
        
        // Add to scene
        this.scene.add(this.globe);
        
        // Add grid lines
        this.addGridLines();
        
        // Add country borders (simplified)
        this.addCountryBorders();
    }

    // Create Earth texture
    createEarthTexture() {
        // Create a canvas for Earth texture
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        // Fill with ocean color
        ctx.fillStyle = `rgb(${this.config.colors.ocean >> 16}, ${(this.config.colors.ocean >> 8) & 255}, ${this.config.colors.ocean & 255})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add simplified land masses (India focus)
        ctx.fillStyle = `rgb(${this.config.colors.land >> 16}, ${(this.config.colors.land >> 8) & 255}, ${this.config.colors.land & 255})`;
        
        // India (simplified)
        ctx.fillRect(200, 100, 60, 40);
        
        // Other continents (simplified)
        ctx.fillRect(50, 80, 80, 60);   // Europe/Asia
        ctx.fillRect(300, 80, 100, 60); // Americas
        ctx.fillRect(150, 180, 120, 40); // Africa
        ctx.fillRect(400, 150, 80, 50);  // Australia
        
        // Create texture from canvas
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        
        return texture;
    }

    // Add grid lines
    addGridLines() {
        const gridMaterial = new THREE.LineBasicMaterial({ 
            color: 0x444444, 
            transparent: true, 
            opacity: 0.3 
        });
        
        // Latitude lines
        for (let lat = -80; lat <= 80; lat += 20) {
            const points = [];
            for (let lon = -180; lon <= 180; lon += 5) {
                const phi = (90 - lat) * Math.PI / 180;
                const theta = (lon + 180) * Math.PI / 180;
                const x = -(this.config.radius + 1) * Math.sin(phi) * Math.cos(theta);
                const y = (this.config.radius + 1) * Math.cos(phi);
                const z = (this.config.radius + 1) * Math.sin(phi) * Math.sin(theta);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, gridMaterial);
            this.scene.add(line);
        }
        
        // Longitude lines
        for (let lon = -180; lon <= 180; lon += 30) {
            const points = [];
            for (let lat = -90; lat <= 90; lat += 5) {
                const phi = (90 - lat) * Math.PI / 180;
                const theta = (lon + 180) * Math.PI / 180;
                const x = -(this.config.radius + 1) * Math.sin(phi) * Math.cos(theta);
                const y = (this.config.radius + 1) * Math.cos(phi);
                const z = (this.config.radius + 1) * Math.sin(phi) * Math.sin(theta);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, gridMaterial);
            this.scene.add(line);
        }
    }

    // Add country borders
    addCountryBorders() {
        const borderMaterial = new THREE.LineBasicMaterial({ 
            color: 0x666666, 
            transparent: true, 
            opacity: 0.5 
        });
        
        // India border (simplified)
        const indiaPoints = [];
        const indiaCoords = [
            [37.0, 68.0], [37.0, 97.0], [8.0, 97.0], [8.0, 68.0], [37.0, 68.0]
        ];
        
        indiaCoords.forEach(coord => {
            const phi = (90 - coord[0]) * Math.PI / 180;
            const theta = (coord[1] + 180) * Math.PI / 180;
            const x = -(this.config.radius + 0.5) * Math.sin(phi) * Math.cos(theta);
            const y = (this.config.radius + 0.5) * Math.cos(phi);
            const z = (this.config.radius + 0.5) * Math.sin(phi) * Math.sin(theta);
            indiaPoints.push(new THREE.Vector3(x, y, z));
        });
        
        const indiaGeometry = new THREE.BufferGeometry().setFromPoints(indiaPoints);
        const indiaBorder = new THREE.Line(indiaGeometry, borderMaterial);
        this.scene.add(indiaBorder);
    }

    // Add city points to the globe
    async addCityPoints() {
        try {
            // Get city data
            const cities = Object.keys(CONFIG.cities);
            
            for (const city of cities) {
                const cityConfig = CONFIG.cities[city];
                const cityPoint = await this.createCityPoint(city, cityConfig);
                
                if (cityPoint) {
                    this.cityPoints.push(cityPoint);
                    this.scene.add(cityPoint);
                }
            }
            
            console.log(`Added ${this.cityPoints.length} city points to the globe`);
        } catch (error) {
            console.error('Failed to add city points:', error);
        }
    }

    // Create individual city point
    async createCityPoint(city, cityConfig) {
        try {
            // Get safety data for the city
            const cityData = await this.safetyAPI.getBatchData([city]);
            const safetyScore = cityData[city]?.safetyScore || 50;
            
            // Convert coordinates to 3D position
            const position = this.coordinatesToPosition(
                cityConfig.coordinates[0],
                cityConfig.coordinates[1]
            );
            
            // Create city point geometry
            const geometry = new THREE.SphereGeometry(this.config.cityPointSize, 8, 8);
            
            // Get color based on safety score
            const color = this.getSafetyColor(safetyScore);
            
            // Create material with glow effect
            const material = new THREE.MeshPhongMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.3,
                transparent: true,
                opacity: 0.8
            });
            
            // Create city point mesh
            const cityPoint = new THREE.Mesh(geometry, material);
            cityPoint.position.copy(position);
            cityPoint.castShadow = true;
            
            // Store city data
            cityPoint.userData = {
                city: city,
                cityConfig: cityConfig,
                safetyScore: safetyScore,
                position: position
            };
            
            // Add click event
            cityPoint.userData.onClick = () => this.handleCityClick(city, cityData[city]);
            
            // Add hover effect
            cityPoint.userData.onHover = () => this.handleCityHover(cityPoint);
            
            // Add pulse animation
            this.addPulseAnimation(cityPoint);
            
            return cityPoint;
        } catch (error) {
            console.error(`Failed to create city point for ${city}:`, error);
            return null;
        }
    }

    // Convert coordinates to 3D position
    coordinatesToPosition(lat, lon) {
        const phi = (90 - lat) * Math.PI / 180;
        const theta = (lon + 180) * Math.PI / 180;
        
        const x = -(this.config.radius + 10) * Math.sin(phi) * Math.cos(theta);
        const y = (this.config.radius + 10) * Math.cos(phi);
        const z = (this.config.radius + 10) * Math.sin(phi) * Math.sin(theta);
        
        return new THREE.Vector3(x, y, z);
    }

    // Add pulse animation to city point
    addPulseAnimation(cityPoint) {
        const originalScale = cityPoint.scale.clone();
        
        // Create pulse animation
        const pulse = () => {
            const time = Date.now() * 0.001;
            const scale = 1 + 0.2 * Math.sin(time * 2);
            cityPoint.scale.setScalar(scale);
        };
        
        cityPoint.userData.pulseAnimation = pulse;
    }

    // Set up controls
    setupControls() {
        // Orbit controls for camera movement
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enableZoom = true;
        this.controls.enablePan = false;
        this.controls.minDistance = 150;
        this.controls.maxDistance = 400;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.5;
        
        // Set initial camera position
        this.camera.position.set(0, 0, 200);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }

    // Set up event listeners
    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Handle mouse events for city points
        this.renderer.domElement.addEventListener('click', (event) => this.onMouseClick(event));
        this.renderer.domElement.addEventListener('mousemove', (event) => this.onMouseMove(event));
        
        // Handle control inputs
        this.setupControlInputs();
    }

    // Set up control inputs
    setupControlInputs() {
        // Rotation speed control
        const rotationSpeedInput = document.getElementById('rotationSpeed');
        if (rotationSpeedInput) {
            rotationSpeedInput.addEventListener('input', (e) => {
                this.controls.autoRotateSpeed = parseFloat(e.target.value);
            });
        }
        
        // Zoom level control
        const zoomLevelInput = document.getElementById('zoomLevel');
        if (zoomLevelInput) {
            zoomLevelInput.addEventListener('input', (e) => {
                const zoom = parseFloat(e.target.value);
                this.camera.position.setLength(200 / zoom);
                this.controls.update();
            });
        }
    }

    // Handle window resize
    onWindowResize() {
        if (!this.container) return;
        
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(width, height);
    }

    // Handle mouse click
    onMouseClick(event) {
        const mouse = new THREE.Vector2();
        mouse.x = (event.clientX / this.renderer.domElement.clientWidth) * 2 - 1;
        mouse.y = -(event.clientY / this.renderer.domElement.clientHeight) * 2 + 1;
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);
        
        const intersects = raycaster.intersectObjects(this.cityPoints);
        
        if (intersects.length > 0) {
            const cityPoint = intersects[0].object;
            if (cityPoint.userData.onClick) {
                cityPoint.userData.onClick();
            }
        }
    }

    // Handle mouse move
    onMouseMove(event) {
        const mouse = new THREE.Vector2();
        mouse.x = (event.clientX / this.renderer.domElement.clientWidth) * 2 - 1;
        mouse.y = -(event.clientY / this.renderer.domElement.clientHeight) * 2 + 1;
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);
        
        const intersects = raycaster.intersectObjects(this.cityPoints);
        
        // Reset all city points
        this.cityPoints.forEach(point => {
            point.scale.setScalar(1);
            point.material.opacity = 0.8;
        });
        
        // Highlight hovered city point
        if (intersects.length > 0) {
            const cityPoint = intersects[0].object;
            cityPoint.scale.setScalar(1.5);
            cityPoint.material.opacity = 1.0;
            
            if (cityPoint.userData.onHover) {
                cityPoint.userData.onHover();
            }
        }
    }

    // Handle city click
    handleCityClick(city, cityData) {
        console.log(`City clicked: ${city}`, cityData);
        
        // Update city info panel
        this.updateCityInfoPanel(city, cityData);
        
        // Show city details
        this.showCityDetails(city, cityData);
        
        // Fly to city on map if available
        if (window.safetyMap) {
            window.safetyMap.switchCity(city);
        }
    }

    // Handle city hover
    handleCityHover(cityPoint) {
        const city = cityPoint.userData.city;
        const safetyScore = cityPoint.userData.safetyScore;
        
        // Show tooltip or update info
        this.showCityTooltip(city, safetyScore);
    }

    // Update city info panel
    updateCityInfoPanel(city, cityData) {
        const cityInfoElement = document.getElementById('cityInfo');
        if (!cityInfoElement) return;
        
        const cityConfig = CONFIG.cities[city];
        const safetyScore = cityData?.safetyScore || 50;
        const safetyLabel = this.getSafetyLabel(safetyScore);
        const safetyColor = this.getSafetyColor(safetyScore);
        
        cityInfoElement.innerHTML = `
            <div class="city-details">
                <h4 style="color: ${safetyColor};">${cityConfig.name}</h4>
                <div class="city-stats">
                    <div class="stat-row">
                        <span class="stat-label">Safety Score:</span>
                        <span class="stat-value" style="color: ${safetyColor};">${safetyScore}%</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">Risk Level:</span>
                        <span class="stat-value">${safetyLabel}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">Population:</span>
                        <span class="stat-value">${cityConfig.population}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">State:</span>
                        <span class="stat-value">${cityConfig.state}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">Smart City:</span>
                        <span class="stat-value">${cityConfig.smartCity ? 'Yes' : 'No'}</span>
                    </div>
                </div>
                <div class="city-actions">
                    <button class="btn btn-small btn-primary" onclick="viewCityOnMap('${city}')">
                        View on Map
                    </button>
                    <button class="btn btn-small btn-secondary" onclick="viewCityDetails('${city}')">
                        Details
                    </button>
                </div>
            </div>
        `;
    }

    // Show city tooltip
    showCityTooltip(city, safetyScore) {
        // Create or update tooltip
        let tooltip = document.getElementById('city-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'city-tooltip';
            tooltip.className = 'city-tooltip';
            document.body.appendChild(tooltip);
        }
        
        const cityConfig = CONFIG.cities[city];
        const safetyLabel = this.getSafetyLabel(safetyScore);
        const safetyColor = this.getSafetyColor(safetyScore);
        
        tooltip.innerHTML = `
            <div class="tooltip-header">
                <h5>${cityConfig.name}</h5>
            </div>
            <div class="tooltip-content">
                <p><strong>Safety:</strong> <span style="color: ${safetyColor};">${safetyScore}%</span></p>
                <p><strong>Risk:</strong> ${safetyLabel}</p>
            </div>
        `;
        
        tooltip.style.display = 'block';
    }

    // Show city details
    showCityDetails(city, cityData) {
        // Create modal with detailed city information
        console.log(`Showing details for ${city}:`, cityData);
        
        // You can implement a modal here to show detailed city information
        // For now, we'll just log it
    }

    // Animation loop
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Update controls
        if (this.controls) {
            this.controls.update();
        }
        
        // Update city point animations
        this.cityPoints.forEach(cityPoint => {
            if (cityPoint.userData.pulseAnimation) {
                cityPoint.userData.pulseAnimation();
            }
        });
        
        // Render scene
        this.renderer.render(this.scene, this.camera);
    }

    // Utility methods
    getSafetyColor(score) {
        if (score >= 80) return '#4CAF50';
        if (score >= 60) return '#FF9800';
        if (score >= 40) return '#F44336';
        return '#D32F2F';
    }

    getSafetyLabel(score) {
        if (score >= 80) return 'Safe';
        if (score >= 60) return 'Moderate';
        if (score >= 40) return 'High Risk';
        return 'Very High Risk';
    }

    // Public methods for external use
    resetCamera() {
        if (this.controls) {
            this.camera.position.set(0, 0, 200);
            this.controls.target.set(0, 0, 0);
            this.controls.update();
        }
    }

    setRotationSpeed(speed) {
        if (this.controls) {
            this.controls.autoRotateSpeed = speed;
        }
    }

    setZoomLevel(level) {
        if (this.controls) {
            this.camera.position.setLength(200 / level);
            this.controls.update();
        }
    }

    // Update city data
    async updateCityData() {
        try {
            // Refresh city data
            const cities = Object.keys(CONFIG.cities);
            const cityData = await this.safetyAPI.getBatchData(cities);
            
            // Update city points
            this.cityPoints.forEach(cityPoint => {
                const city = cityPoint.userData.city;
                const newData = cityData[city];
                
                if (newData) {
                    const safetyScore = newData.safetyScore;
                    const color = this.getSafetyColor(safetyScore);
                    
                    // Update material color
                    cityPoint.material.color.setHex(parseInt(color.replace('#', '0x')));
                    cityPoint.material.emissive.setHex(parseInt(color.replace('#', '0x')));
                    
                    // Update user data
                    cityPoint.userData.safetyScore = safetyScore;
                }
            });
            
            console.log('City data updated successfully');
        } catch (error) {
            console.error('Failed to update city data:', error);
        }
    }

    // Destroy globe instance
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.renderer) {
            this.renderer.dispose();
            if (this.renderer.domElement && this.renderer.domElement.parentElement) {
                this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
            }
        }
        
        if (this.controls) {
            this.controls.dispose();
        }
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.globe = null;
        this.cityPoints = [];
        this.controls = null;
        this.animationId = null;
    }
}

// Global functions for external use
window.viewCityOnMap = function(city) {
    if (window.safetyMap) {
        window.safetyMap.switchCity(city);
    }
};

window.viewCityDetails = function(city) {
    console.log(`Viewing details for ${city}`);
    // Implement city details view
};

window.resetCamera = function() {
    if (window.safetyGlobe) {
        window.safetyGlobe.resetCamera();
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SafetyGlobe;
} else {
    // Browser environment
    window.SafetyGlobe = SafetyGlobe;
} 