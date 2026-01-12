# Commute Simulator

## Overview
The Commute Simulator is a single-page web application designed to help users simulate their daily commutes to work. Calculate the true cost and distance of your multi-leg journey (drive + train + walk) over an entire career.

## Features
- 🚗 Multi-leg journey simulation (drive + train + walk)
- 💰 Career-long cost and distance calculations
- 🌍 Real-world comparisons (Earth circumferences, marathons, vacation equivalents)
- 📏 Unit conversion (miles/kilometers)
- 🌙 Dark mode support
- ⚙️ Persistent settings with localStorage
- ✅ Comprehensive test suite with 30+ tests

## Getting Started

### Run the App
```bash
npm start
```

### Run Tests
```bash
npm test
```

Or open `src/tests.html` directly in your browser to view test results.

## Testing
The project includes comprehensive unit tests covering:
- Single commute calculations (distance, cost, time)
- Career impact calculations over multiple years
- Unit conversions (miles ↔ kilometers)
- Comparison calculations (Earth, marathons, cars, vacations)
- Edge cases and validation
- Non-negative value constraints

## Project Structure
```
commute-simulator
├── src
│   ├── index.html          # Main HTML document
│   ├── styles
│   │   └── main.css       # Styles for the application
│   ├── scripts
│   │   ├── app.js         # Main JavaScript file
│   │   ├── simulator.js    # Logic for simulating commutes
│   │   └── ui.js          # User interface interactions
│   └── assets
│       └── .gitkeep       # Keeps the assets directory tracked by Git
├── package.json            # npm configuration file
└── README.md               # Project documentation
```

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd commute-simulator
   ```
3. Install the dependencies:
   ```
   npm install
   ```

## Usage
1. Open `src/index.html` in your web browser.
2. Input your commute parameters in the provided fields.
3. Click on the "Simulate Commute" button to view the results.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.