# **App Name**: EcoCampus Insights

## Core Features:

- Data Visualization: Display hourly electricity and water usage data using interactive line and bar charts.
- Predictive Analytics: Forecast future energy and water consumption based on historical data and weather patterns.
- What-If Simulation: Allow users to simulate changes in occupancy or temperature and view the projected impact on consumption in real-time.
- Recommendation Engine: Suggest cost-saving and CO2 reduction measures based on usage patterns, including abnormal usage detection and peak hour identification, implemented as a tool for decision support.
- Building Selector: Enable users to select specific buildings on campus to view detailed energy and water consumption data.
- Summary Reports: Generate summary reports of energy and water consumption for selected buildings and time periods.
- Data Persistence: Persist all data to SQLite and implement auto database migration on startup using Alembic.

## Style Guidelines:

- Primary color: Soft green (#A7D1AB), inspired by concepts of sustainability and campus greenery. It conveys environmental consciousness without being overpowering.
- Background color: Very light green (#F0FAF2), close in hue to the primary but much lighter and desaturated, providing a subtle backdrop that doesn't distract from the data visualizations.
- Accent color: Muted gold (#B3A369), analogous to green but shifted in hue, offering a touch of sophistication and highlighting key elements or interactive components.
- Headline font: 'Space Grotesk' sans-serif; Body font: 'Inter' sans-serif, for a modern, technical look. Space Grotesk works well for headlines because of its visual strength, but in larger quantities is hard to read, and is thus paired with Inter.
- Use simple, outline-style icons to represent different data points and functionalities.
- Implement a responsive layout that adapts to different screen sizes, ensuring optimal viewing on desktops, tablets, and mobile devices.
- Use subtle transitions and animations to enhance user engagement and provide feedback on interactions.