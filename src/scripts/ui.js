// ui.js - Visualization and UI management

class CommuteUI {
    constructor() {
        this.canvas = document.getElementById('journey-canvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.animationProgress = 0;
        this.animationId = null;
        this.units = 'miles';
    }

    setUnits(units) {
        this.units = units;
    }

    convertDistance(distance) {
        return this.units === 'km' ? distance * 1.60934 : distance;
    }

    getUnitLabel() {
        return this.units === 'km' ? 'km' : 'mi';
    }

    // Draw the journey visualization
    drawJourney(commuteData) {
        if (!this.ctx) return;

        const { legs } = commuteData.singleCommute;
        const width = this.canvas.width;
        const height = this.canvas.height;
        const totalDistance = legs.drive.distance + legs.train.distance + legs.walk.distance;

        // Calculate proportions
        const driveWidth = (legs.drive.distance / totalDistance) * width * 0.9;
        const trainWidth = (legs.train.distance / totalDistance) * width * 0.9;
        const walkWidth = (legs.walk.distance / totalDistance) * width * 0.9;

        const startX = width * 0.05;
        const midY = height / 2;

        // Clear canvas
        this.ctx.clearRect(0, 0, width, height);

        // Draw segments
        const progress = Math.min(this.animationProgress / 100, 1);

        // Drive segment (car - red/orange)
        if (progress > 0) {
            const driveProgress = Math.min(progress * 3, 1);
            this.drawSegment(startX, midY, driveWidth * driveProgress, '#FF6B6B', '🚗', 'Drive');
        }

        // Train segment (blue)
        if (progress > 0.33) {
            const trainProgress = Math.min((progress - 0.33) * 3, 1);
            this.drawSegment(startX + driveWidth, midY, trainWidth * trainProgress, '#4ECDC4', '🚆', 'Train');
        }

        // Walk segment (green)
        if (progress > 0.66) {
            const walkProgress = Math.min((progress - 0.66) * 3, 1);
            this.drawSegment(startX + driveWidth + trainWidth, midY, walkWidth * walkProgress, '#95E1D3', '🚶', 'Walk');
        }

        // Draw labels
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Home', startX - 20, midY + 35);
        if (progress >= 1) {
            this.ctx.fillText('Work', startX + driveWidth + trainWidth + walkWidth + 20, midY + 35);
        }
    }

    drawSegment(x, y, width, color, emoji, label) {
        const height = 40;
        
        // Draw the bar
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y - height / 2, width, height);
        
        // Draw border
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y - height / 2, width, height);
        
        // Draw emoji and label if segment is wide enough
        if (width > 50) {
            this.ctx.font = '24px Arial';
            this.ctx.fillText(emoji, x + width / 2, y + 8);
            
            this.ctx.font = 'bold 12px Arial';
            this.ctx.fillStyle = '#333';
            this.ctx.fillText(label, x + width / 2, y - height / 2 - 10);
        }
    }

    // Animate the journey
    animateJourney(commuteData) {
        this.animationProgress = 0;
        
        const animate = () => {
            this.animationProgress += 2;
            this.drawJourney(commuteData);
            
            if (this.animationProgress < 100) {
                this.animationId = requestAnimationFrame(animate);
            }
        };
        
        animate();
    }

    // Display journey stats
    displayJourneyStats(commuteData) {
        const { legs, totals } = commuteData.singleCommute;
        const statsContainer = document.getElementById('journey-stats');
        const unit = this.getUnitLabel();
        
        statsContainer.innerHTML = `
            <div class="stat-row">
                <div class="stat-item">
                    <span class="stat-emoji">🚗</span>
                    <span class="stat-label">Drive</span>
                    <span class="stat-value">${this.convertDistance(legs.drive.distance).toFixed(1)} ${unit}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-emoji">🚆</span>
                    <span class="stat-label">Train</span>
                    <span class="stat-value">${this.convertDistance(legs.train.distance).toFixed(1)} ${unit}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-emoji">🚶</span>
                    <span class="stat-label">Walk</span>
                    <span class="stat-value">${this.convertDistance(legs.walk.distance).toFixed(1)} ${unit}</span>
                </div>
            </div>
            <div class="daily-totals">
                <strong>Daily Round Trip:</strong> ${this.convertDistance(totals.distance * 2).toFixed(1)} ${unit} • 
                $${(totals.cost * 2).toFixed(2)} • ${(totals.time * 2).toFixed(0)} minutes
            </div>
        `;
    }

    // Display career impact stats
    displayCareerStats(commuteData) {
        const { career } = commuteData;
        const statsContainer = document.getElementById('career-stats');
        const unit = this.getUnitLabel();
        const unitLabel = this.units === 'km' ? 'Kilometers' : 'Miles';
        
        statsContainer.innerHTML = `
            <div class="stat-card highlight">
                <div class="stat-number">${this.convertDistance(career.distance.total).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div class="stat-label">Total ${unitLabel}</div>
                <div class="stat-detail">over ${career.years} years</div>
            </div>
            <div class="stat-card highlight">
                <div class="stat-number">$${career.cost.total.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div class="stat-label">Total Cost</div>
                <div class="stat-detail">gas + train tickets</div>
            </div>
            <div class="stat-card highlight">
                <div class="stat-number">${career.time.days.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div class="stat-label">Days Spent Commuting</div>
                <div class="stat-detail">${career.time.years.toFixed(1)} years of your life</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${this.convertDistance(career.distance.drive).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div class="stat-label">${unitLabel} Driven</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${this.convertDistance(career.distance.train).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div class="stat-label">${unitLabel} by Train</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${this.convertDistance(career.distance.walk).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div class="stat-label">${unitLabel} Walked</div>
            </div>
        `;
    }

    // Display comparison stats
    displayComparisons(commuteData) {
        const { comparisons } = commuteData;
        const comparisonContainer = document.getElementById('comparison-stats');
        
        comparisonContainer.innerHTML = `
            <div class="comparison-card">
                <div class="comparison-emoji">🌍</div>
                <div class="comparison-number">${comparisons.aroundEarth}</div>
                <div class="comparison-text">times around Earth</div>
            </div>
            <div class="comparison-card">
                <div class="comparison-emoji">🌙</div>
                <div class="comparison-number">${(parseFloat(comparisons.toMoon) * 100).toFixed(0)}%</div>
                <div class="comparison-text">of the way to the Moon</div>
            </div>
            <div class="comparison-card">
                <div class="comparison-emoji">🏃</div>
                <div class="comparison-number">${comparisons.marathons}</div>
                <div class="comparison-text">marathon distances</div>
            </div>
            <div class="comparison-card">
                <div class="comparison-emoji">🚗</div>
                <div class="comparison-number">${comparisons.cars}</div>
                <div class="comparison-text">average new cars</div>
            </div>
            <div class="comparison-card">
                <div class="comparison-emoji">🏖️</div>
                <div class="comparison-number">${comparisons.vacations}</div>
                <div class="comparison-text">week-long vacations</div>
            </div>
            <div class="comparison-card">
                <div class="comparison-emoji">⏰</div>
                <div class="comparison-number">${comparisons.workYears}</div>
                <div class="comparison-text">full work-years of time</div>
            </div>
        `;
    }

    // Show results with animation
    showResults(commuteData) {
        const resultsContainer = document.getElementById('results');
        resultsContainer.classList.remove('hidden');
        
        // Scroll to results
        resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Update all sections
        this.animateJourney(commuteData);
        this.displayJourneyStats(commuteData);
        
        // Stagger the stats display
        setTimeout(() => this.displayCareerStats(commuteData), 300);
        setTimeout(() => this.displayComparisons(commuteData), 600);
    }
}

// Make available globally
window.CommuteUI = CommuteUI;