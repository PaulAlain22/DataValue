# DataValue

**Understand your mobile data. Control your consumption. Make every bundle count.**

DataValue is a mobile data management and consumption-tracking application designed with Cameroonian mobile data users in mind.

It helps users monitor their data purchases, record consumption, understand their usage patterns, and plan how to make their bundles last until their next purchase.

## The Problem

For many mobile data users in Cameroon, the challenge is not that their data expires unused. It is that their data finishes before they are ready to purchase another bundle.

Users often struggle to answer questions such as:

- How much data do I have remaining?
- How quickly am I consuming my data?
- Which activities consume most of my data?
- How much data can I use daily to make my bundle last?
- Am I spending too much on mobile data?

DataValue aims to make these questions easier to answer.

## Features

- **Bundle Management:** Record data purchases, including network provider, bundle size, price and purchase date.
- **Data Consumption Tracking:** Record daily usage or track consumption by activity.
- **Daily Data Allowance:** Calculate a recommended daily allowance based on remaining data and the user's next planned purchase date.
- **Usage History:** Review previously recorded data consumption.
- **Dashboard:** View important data statistics in one place.
- **Local Data Persistence:** Retain recorded information using browser local storage.

## Supported Networks

- MTN Cameroon
- Orange Cameroon
- Camtel
- Nexttel

## Technology Stack

- React.js
- JavaScript
- CSS
- Vite
- Browser Local Storage

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/PaulAlain22/DataValue.git
   ```

2. Navigate into the project directory:

   ```bash
   cd DataValue
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

### Production Build

To generate a production build:

```bash
npm run build
```

## How It Works

Users manually enter their data purchases and record their consumption.

DataValue uses the recorded information to calculate remaining data and recommend a daily usage allowance based on the user's target date for their next purchase.

**Important:** DataValue does not currently access a phone's system-level data usage automatically. Consumption records must be entered by the user.

## Project Status

DataValue is an active development project. Its current focus is providing reliable data tracking, consumption insights and daily usage planning.

## Future Improvements

Potential improvements include:

- More detailed usage analytics.
- Visual consumption reports.
- Improved spending insights.
- Data usage reminders.
- Backend integration and user accounts.
- Investigation of possible automatic data usage monitoring.

## Author

**Paul Alain**

Software Engineering Student | Front-End Developer

GitHub: [@PaulAlain22](https://github.com/PaulAlain22)

## Contributing

Suggestions, feedback and contributions are welcome.

If you find a problem or have an idea for improving DataValue, feel free to open an issue or submit a pull request.

---

*DataValue — Make every megabyte count.*
## Application Screenshot

![DataValue Dashboard](datavalue-dashboard.png)
