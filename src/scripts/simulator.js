// simulator.js - Commute calculation engine

class CommuteSimulator {
    constructor(config) {
        this.config = config;
        this.units = config.units || 'miles';
    }

    // Convert distance based on unit system
    convertDistance(distance) {
        // Input is always stored as miles, convert if needed
        return this.units === 'km' ? distance * 1.60934 : distance;
    }

    // Get unit label
    getUnitLabel() {
        return this.units === 'km' ? 'km' : 'mi';
    }

    // Calculate single commute (one way)
    calculateSingleCommute() {
        const driveDistance = parseFloat(this.config.driveDistance) || 0;
        const trainDistance = parseFloat(this.config.trainDistance) || 0;
        const walkDistance = parseFloat(this.config.walkDistance) || 0;
        const mpg = parseFloat(this.config.mpg) || 1;
        const gasPrice = parseFloat(this.config.gasPrice) || 0;
        const trainPrice = parseFloat(this.config.trainPrice) || 0;

        // Distance calculations
        const totalDistance = driveDistance + trainDistance + walkDistance;
        
        // Cost calculations
        const gallonsUsed = driveDistance / mpg;
        const driveCost = gallonsUsed * gasPrice;
        const totalCost = driveCost + trainPrice;

        // Time estimates (rough averages)
        const driveTime = driveDistance / 30; // Assume 30 mph average
        const trainTime = trainDistance / 50; // Assume 50 mph average
        const walkTime = walkDistance / 3; // Assume 3 mph walking
        const totalTime = (driveTime + trainTime + walkTime) * 60; // Convert to minutes

        return {
            legs: {
                drive: { distance: driveDistance, cost: driveCost, time: driveTime * 60 },
                train: { distance: trainDistance, cost: trainPrice, time: trainTime * 60 },
                walk: { distance: walkDistance, cost: 0, time: walkTime * 60 }
            },
            totals: {
                distance: totalDistance,
                cost: totalCost,
                time: totalTime
            }
        };
    }

    // Calculate career totals
    calculateCareerImpact() {
        const years = parseInt(this.config.years) || 0;
        const daysPerYear = parseInt(this.config.daysPerYear) || 0;
        const totalDays = years * daysPerYear;
        const singleCommute = this.calculateSingleCommute();

        // Round trip multiplier
        const roundTripMultiplier = 2;
        const totalCommutes = totalDays * roundTripMultiplier;

        // Career totals
        const totalDistance = singleCommute.totals.distance * totalCommutes;
        const totalCost = singleCommute.totals.cost * totalCommutes;
        const totalTime = singleCommute.totals.time * totalCommutes;
        const totalHours = totalTime / 60;
        const totalDaysTime = totalHours / 24;

        // Per leg totals
        const driveTotalDistance = singleCommute.legs.drive.distance * totalCommutes;
        const trainTotalDistance = singleCommute.legs.train.distance * totalCommutes;
        const walkTotalDistance = singleCommute.legs.walk.distance * totalCommutes;

        const driveTotalCost = singleCommute.legs.drive.cost * totalCommutes;
        const trainTotalCost = singleCommute.legs.train.cost * totalCommutes;

        return {
            singleCommute,
            career: {
                years,
                daysPerYear,
                totalDays,
                totalCommutes,
                distance: {
                    total: totalDistance,
                    drive: driveTotalDistance,
                    train: trainTotalDistance,
                    walk: walkTotalDistance
                },
                cost: {
                    total: totalCost,
                    drive: driveTotalCost,
                    train: trainTotalCost
                },
                time: {
                    minutes: totalTime,
                    hours: totalHours,
                    days: totalDaysTime,
                    years: totalDaysTime / 365
                }
            },
            comparisons: this.generateComparisons(totalDistance, totalCost, totalHours)
        };
    }

    // Generate impressive comparisons
    generateComparisons(miles, cost, hours) {
        // Convert for display
        const distance = this.convertDistance(miles);
        const earthCircumference = this.convertDistance(24901);
        const moonDistance = this.convertDistance(238855);
        const marathonDistance = this.convertDistance(26.2);
        const avgCarCost = 30000; // dollars
        const avgVacationCost = 3000; // dollars per week
        const workYearHours = 2080; // hours

        return {
            aroundEarth: (distance / earthCircumference).toFixed(2),
            toMoon: (distance / moonDistance).toFixed(2),
            marathons: (distance / marathonDistance).toFixed(0),
            cars: (cost / avgCarCost).toFixed(2),
            vacations: (cost / avgVacationCost).toFixed(0),
            workYears: (hours / workYearHours).toFixed(2),
            units: this.getUnitLabel()
        };
    }
}

// Make available globally
window.CommuteSimulator = CommuteSimulator;