// app.js - Main application entry point

class SettingsManager {
    constructor() {
        this.settings = this.loadSettings();
    }

    loadSettings() {
        const saved = localStorage.getItem('commuteSettings');
        return saved ? JSON.parse(saved) : {
            units: 'km',
            darkMode: false
        };
    }

    saveSettings() {
        localStorage.setItem('commuteSettings', JSON.stringify(this.settings));
    }

    setUnits(units) {
        this.settings.units = units;
        this.saveSettings();
    }

    setDarkMode(enabled) {
        this.settings.darkMode = enabled;
        this.saveSettings();
    }

    getUnits() {
        return this.settings.units;
    }

    isDarkMode() {
        return this.settings.darkMode;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('commute-form');
    const ui = new CommuteUI();
    const settingsManager = new SettingsManager();

    // Settings panel controls
    const settingsBtn = document.getElementById('settings-btn');
    const settingsPanel = document.getElementById('settings-panel');
    const closeSettingsBtn = document.getElementById('close-settings');
    const unitToggle = document.getElementById('unit-toggle');
    const darkModeToggle = document.getElementById('dark-mode-toggle');

    // Initialize settings
    function applySettings() {
        // Apply units
        const units = settingsManager.getUnits();
        unitToggle.value = units;
        ui.setUnits(units);
        updateUnitLabels(units);

        // Apply dark mode
        const darkMode = settingsManager.isDarkMode();
        darkModeToggle.checked = darkMode;
        document.body.classList.toggle('dark-mode', darkMode);
    }

    function updateUnitLabels(units) {
        const label = units === 'km' ? 'kilometers' : 'miles';
        document.querySelectorAll('.unit-display').forEach(el => {
            el.textContent = label;
        });
    }

    // Settings panel toggle
    settingsBtn.addEventListener('click', () => {
        settingsPanel.classList.toggle('hidden');
    });

    closeSettingsBtn.addEventListener('click', () => {
        settingsPanel.classList.add('hidden');
    });

    // Unit toggle
    unitToggle.addEventListener('change', (e) => {
        const units = e.target.value;
        settingsManager.setUnits(units);
        ui.setUnits(units);
        updateUnitLabels(units);
        
        // Re-calculate if results are visible
        const results = document.getElementById('results');
        if (!results.classList.contains('hidden')) {
            form.dispatchEvent(new Event('submit'));
        }
    });

    // Dark mode toggle
    darkModeToggle.addEventListener('change', (e) => {
        const enabled = e.target.checked;
        settingsManager.setDarkMode(enabled);
        document.body.classList.toggle('dark-mode', enabled);
    });

    // Close settings when clicking outside
    settingsPanel.addEventListener('click', (e) => {
        if (e.target === settingsPanel) {
            settingsPanel.classList.add('hidden');
        }
    });

    // Handle form submission
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        
        // Gather form data
        const config = {
            driveDistance: document.getElementById('drive-distance').value,
            mpg: document.getElementById('mpg').value,
            gasPrice: document.getElementById('gas-price').value,
            trainDistance: document.getElementById('train-distance').value,
            trainPrice: document.getElementById('train-price').value,
            walkDistance: document.getElementById('walk-distance').value,
            years: document.getElementById('years').value,
            daysPerYear: document.getElementById('days-per-year').value,
            units: settingsManager.getUnits()
        };

        // Create simulator and calculate
        const simulator = new CommuteSimulator(config);
        const results = simulator.calculateCareerImpact();
        
        // Display results
        ui.showResults(results);
    });

    // Apply initial settings
    applySettings();

    console.log('Commute Simulator initialized');
});