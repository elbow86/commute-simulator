// test.js - Comprehensive test suite for CommuteSimulator

class TestRunner {
    constructor() {
        this.tests = [];
        this.results = [];
    }

    test(name, fn) {
        this.tests.push({ name, fn });
    }

    async run() {
        this.results = [];
        for (const test of this.tests) {
            try {
                await test.fn();
                this.results.push({ name: test.name, passed: true });
            } catch (error) {
                this.results.push({ name: test.name, passed: false, error: error.message });
            }
        }
        return this.results;
    }

    getStats() {
        const passed = this.results.filter(r => r.passed).length;
        const failed = this.results.filter(r => !r.passed).length;
        return { passed, failed, total: this.results.length };
    }
}

// Assertion helpers
function assertEquals(actual, expected, message = '') {
    if (actual !== expected) {
        throw new Error(`${message}\nExpected: ${expected}\nActual: ${actual}`);
    }
}

function assertApproxEquals(actual, expected, tolerance = 0.01, message = '') {
    const diff = Math.abs(actual - expected);
    if (diff > tolerance) {
        throw new Error(`${message}\nExpected: ${expected} (±${tolerance})\nActual: ${actual}\nDifference: ${diff}`);
    }
}

function assertTrue(condition, message = 'Expected true') {
    if (!condition) {
        throw new Error(message);
    }
}

function assertGreaterThan(actual, expected, message = '') {
    if (actual <= expected) {
        throw new Error(`${message}\nExpected ${actual} to be greater than ${expected}`);
    }
}

// Test Suite
const runner = new TestRunner();

// ===== Single Commute Calculation Tests =====
runner.test('Single commute: calculates total distance correctly', () => {
    const config = {
        driveDistance: 5,
        trainDistance: 25,
        walkDistance: 0.5,
        mpg: 25,
        gasPrice: 3.50,
        trainPrice: 8.50,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateSingleCommute();
    
    assertApproxEquals(result.totals.distance, 30.5, 0.01, 'Total distance should be sum of all legs');
});

runner.test('Single commute: calculates drive cost correctly', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 4.00,
        trainDistance: 0,
        walkDistance: 0,
        trainPrice: 0,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateSingleCommute();
    
    // 10 miles / 25 mpg = 0.4 gallons * $4.00 = $1.60
    assertApproxEquals(result.legs.drive.cost, 1.60, 0.01, 'Drive cost calculation incorrect');
});

runner.test('Single commute: calculates total cost correctly', () => {
    const config = {
        driveDistance: 5,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 25,
        trainPrice: 8.50,
        walkDistance: 0.5,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateSingleCommute();
    
    // Drive: 5/25 * 3.50 = 0.70, Train: 8.50, Total: 9.20
    assertApproxEquals(result.totals.cost, 9.20, 0.01, 'Total cost should include drive + train');
});

runner.test('Single commute: walk has zero cost', () => {
    const config = {
        driveDistance: 0,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 0,
        trainPrice: 0,
        walkDistance: 5,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateSingleCommute();
    
    assertEquals(result.legs.walk.cost, 0, 'Walking should have zero cost');
});

runner.test('Single commute: calculates time estimates', () => {
    const config = {
        driveDistance: 30,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 50,
        trainPrice: 10,
        walkDistance: 3,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateSingleCommute();
    
    // Drive: 30/30 = 1 hour = 60 min
    // Train: 50/50 = 1 hour = 60 min  
    // Walk: 3/3 = 1 hour = 60 min
    // Total: 180 min
    assertApproxEquals(result.totals.time, 180, 1, 'Time calculation incorrect');
});

// ===== Career Impact Tests =====
runner.test('Career impact: calculates total commutes correctly', () => {
    const config = {
        driveDistance: 5,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 25,
        trainPrice: 8.50,
        walkDistance: 0.5,
        years: 10,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    // 10 years * 240 days * 2 (round trip) = 4800 total commutes
    assertEquals(result.career.totalCommutes, 4800, 'Total commutes calculation incorrect');
});

runner.test('Career impact: calculates total distance correctly', () => {
    const config = {
        driveDistance: 5,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 25,
        trainPrice: 8.50,
        walkDistance: 0.5,
        years: 10,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    // Single commute: 30.5 miles
    // Total: 30.5 * 4800 = 146,400 miles
    assertApproxEquals(result.career.distance.total, 146400, 1, 'Total career distance incorrect');
});

runner.test('Career impact: calculates total cost correctly', () => {
    const config = {
        driveDistance: 5,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 25,
        trainPrice: 8.50,
        walkDistance: 0.5,
        years: 10,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    // Single commute cost: $9.20
    // Total: 9.20 * 4800 = $44,160
    assertApproxEquals(result.career.cost.total, 44160, 1, 'Total career cost incorrect');
});

runner.test('Career impact: breaks down distance by mode', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 20,
        trainPrice: 8.50,
        walkDistance: 1,
        years: 5,
        daysPerYear: 200,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    // 5 years * 200 days * 2 = 2000 commutes
    assertApproxEquals(result.career.distance.drive, 20000, 1, 'Drive distance breakdown incorrect');
    assertApproxEquals(result.career.distance.train, 40000, 1, 'Train distance breakdown incorrect');
    assertApproxEquals(result.career.distance.walk, 2000, 1, 'Walk distance breakdown incorrect');
});

runner.test('Career impact: converts time to different units', () => {
    const config = {
        driveDistance: 15,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 25,
        trainPrice: 8.50,
        walkDistance: 1,
        years: 40,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    assertTrue(result.career.time.minutes > 0, 'Should have time in minutes');
    assertTrue(result.career.time.hours > 0, 'Should have time in hours');
    assertTrue(result.career.time.days > 0, 'Should have time in days');
    assertTrue(result.career.time.years > 0, 'Should have time in years');
    
    // Verify conversion: minutes = hours * 60
    assertApproxEquals(result.career.time.minutes, result.career.time.hours * 60, 1, 'Minutes/hours conversion incorrect');
});

// ===== Unit Conversion Tests =====
runner.test('Unit conversion: miles to kilometers', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 20,
        trainPrice: 8.50,
        walkDistance: 1,
        years: 1,
        daysPerYear: 1,
        units: 'km'
    };
    const simulator = new CommuteSimulator(config);
    
    // 10 miles = 16.0934 km
    assertApproxEquals(simulator.convertDistance(10), 16.0934, 0.01, 'Miles to km conversion incorrect');
});

runner.test('Unit conversion: miles stays as miles', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 20,
        trainPrice: 8.50,
        walkDistance: 1,
        years: 1,
        daysPerYear: 1,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    
    assertEquals(simulator.convertDistance(10), 10, 'Miles should stay as miles');
});

runner.test('Unit conversion: returns correct unit label', () => {
    const configMiles = { units: 'miles' };
    const configKm = { units: 'km' };
    
    const simMiles = new CommuteSimulator(configMiles);
    const simKm = new CommuteSimulator(configKm);
    
    assertEquals(simMiles.getUnitLabel(), 'mi', 'Miles label incorrect');
    assertEquals(simKm.getUnitLabel(), 'km', 'Kilometers label incorrect');
});

// ===== Comparison Tests =====
runner.test('Comparisons: calculates Earth circumferences', () => {
    const config = {
        driveDistance: 12450.5, // Half circumference of Earth
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 0,
        trainPrice: 0,
        walkDistance: 0,
        years: 1,
        daysPerYear: 1,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    // 12450.5 * 2 (round trip) = 24901 = 1 Earth circumference
    assertApproxEquals(parseFloat(result.comparisons.aroundEarth), 1.0, 0.01, 'Earth circumference calculation incorrect');
});

runner.test('Comparisons: calculates marathons', () => {
    const config = {
        driveDistance: 0,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 0,
        trainPrice: 0,
        walkDistance: 26.2,
        years: 10,
        daysPerYear: 100,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    // 26.2 * 10 * 100 * 2 = 52,400 miles / 26.2 = 2000 marathons
    assertApproxEquals(parseFloat(result.comparisons.marathons), 2000, 1, 'Marathon calculation incorrect');
});

runner.test('Comparisons: calculates car equivalents', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 3.00,
        trainDistance: 0,
        trainPrice: 0,
        walkDistance: 0,
        years: 40,
        daysPerYear: 250,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    // 10 miles / 25 mpg * 3.00 = $1.20 per commute
    // 40 years * 250 days * 2 = 20,000 commutes
    // 20,000 * 1.20 = $24,000 / $30,000 = 0.8 cars
    assertApproxEquals(parseFloat(result.comparisons.cars), 0.8, 0.05, 'Car cost comparison incorrect');
});

runner.test('Comparisons: includes unit label', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 20,
        trainPrice: 8.50,
        walkDistance: 1,
        years: 1,
        daysPerYear: 1,
        units: 'km'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    assertEquals(result.comparisons.units, 'km', 'Comparison units should match simulator units');
});

// ===== Edge Cases and Validation Tests =====
runner.test('Edge case: zero distance commute', () => {
    const config = {
        driveDistance: 0,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 0,
        trainPrice: 0,
        walkDistance: 0,
        years: 10,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    assertEquals(result.career.distance.total, 0, 'Zero distance should result in zero total');
    assertEquals(result.career.cost.total, 0, 'Zero distance should result in zero cost');
});

runner.test('Edge case: very high MPG reduces cost', () => {
    const config1 = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 4.00,
        trainDistance: 0,
        trainPrice: 0,
        walkDistance: 0,
        years: 1,
        daysPerYear: 1,
        units: 'miles'
    };
    const config2 = {
        driveDistance: 10,
        mpg: 50,
        gasPrice: 4.00,
        trainDistance: 0,
        trainPrice: 0,
        walkDistance: 0,
        years: 1,
        daysPerYear: 1,
        units: 'miles'
    };
    
    const sim1 = new CommuteSimulator(config1);
    const sim2 = new CommuteSimulator(config2);
    const result1 = sim1.calculateCareerImpact();
    const result2 = sim2.calculateCareerImpact();
    
    assertTrue(result2.career.cost.total < result1.career.cost.total, 'Higher MPG should reduce cost');
    assertApproxEquals(result2.career.cost.total, result1.career.cost.total / 2, 0.01, 'Double MPG should halve cost');
});

runner.test('Edge case: one year career', () => {
    const config = {
        driveDistance: 5,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 25,
        trainPrice: 8.50,
        walkDistance: 0.5,
        years: 1,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    assertEquals(result.career.years, 1, 'Should handle one year career');
    assertEquals(result.career.totalDays, 240, 'Should calculate days correctly for one year');
});

runner.test('Edge case: 50 year career', () => {
    const config = {
        driveDistance: 5,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 25,
        trainPrice: 8.50,
        walkDistance: 0.5,
        years: 50,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    assertEquals(result.career.years, 50, 'Should handle 50 year career');
    assertGreaterThan(result.career.distance.total, 100000, 'Long career should have high total distance');
});

runner.test('Validation: costs are always non-negative', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 20,
        trainPrice: 8.50,
        walkDistance: 1,
        years: 10,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    assertTrue(result.career.cost.total >= 0, 'Total cost should be non-negative');
    assertTrue(result.career.cost.drive >= 0, 'Drive cost should be non-negative');
    assertTrue(result.career.cost.train >= 0, 'Train cost should be non-negative');
});

runner.test('Validation: distances are always non-negative', () => {
    const config = {
        driveDistance: 10,
        mpg: 25,
        gasPrice: 3.50,
        trainDistance: 20,
        trainPrice: 8.50,
        walkDistance: 1,
        years: 10,
        daysPerYear: 240,
        units: 'miles'
    };
    const simulator = new CommuteSimulator(config);
    const result = simulator.calculateCareerImpact();
    
    assertTrue(result.career.distance.total >= 0, 'Total distance should be non-negative');
    assertTrue(result.career.distance.drive >= 0, 'Drive distance should be non-negative');
    assertTrue(result.career.distance.train >= 0, 'Train distance should be non-negative');
    assertTrue(result.career.distance.walk >= 0, 'Walk distance should be non-negative');
});

// ===== Test Runner and Display =====
async function runAllTests() {
    const resultsDiv = document.getElementById('test-results');
    resultsDiv.innerHTML = '<p style="text-align: center; color: #667eea;">Running tests...</p>';
    
    await runner.run();
    const stats = runner.getStats();
    
    // Group tests by category
    const groups = {
        'Single Commute Calculations': [],
        'Career Impact Calculations': [],
        'Unit Conversions': [],
        'Comparison Calculations': [],
        'Edge Cases and Validation': []
    };
    
    runner.results.forEach(result => {
        if (result.name.includes('Single commute:')) {
            groups['Single Commute Calculations'].push(result);
        } else if (result.name.includes('Career impact:')) {
            groups['Career Impact Calculations'].push(result);
        } else if (result.name.includes('Unit conversion:')) {
            groups['Unit Conversions'].push(result);
        } else if (result.name.includes('Comparisons:')) {
            groups['Comparison Calculations'].push(result);
        } else {
            groups['Edge Cases and Validation'].push(result);
        }
    });
    
    // Display results
    let html = `
        <div class="test-summary ${stats.failed === 0 ? 'passing' : 'failing'}">
            <h2>Test Results</h2>
            <div class="stats">
                <div class="stat pass">✓ ${stats.passed} Passed</div>
                <div class="stat fail">✗ ${stats.failed} Failed</div>
                <div class="stat">Total: ${stats.total}</div>
            </div>
        </div>
    `;
    
    Object.entries(groups).forEach(([groupName, tests]) => {
        if (tests.length > 0) {
            const groupPassed = tests.filter(t => t.passed).length;
            const groupFailed = tests.filter(t => !t.passed).length;
            
            html += `
                <div class="test-group">
                    <h2>${groupName} <span style="font-size: 0.7em; color: #999;">(${groupPassed}/${tests.length})</span></h2>
            `;
            
            tests.forEach(test => {
                const icon = test.passed ? '✓' : '✗';
                const className = test.passed ? 'pass' : 'fail';
                const testNameClean = test.name.split(':')[1] || test.name;
                
                html += `
                    <div class="test-case ${className}">
                        <span class="test-icon">${icon}</span>
                        <span class="test-name">${testNameClean}</span>
                    </div>
                `;
                
                if (!test.passed) {
                    html += `<div class="test-error">${test.error}</div>`;
                }
            });
            
            html += '</div>';
        }
    });
    
    resultsDiv.innerHTML = html;
}

// Auto-run tests on page load
window.addEventListener('DOMContentLoaded', runAllTests);
