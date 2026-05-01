# Superstore Sales Executive Dashboard

A modern, high-performance, and vibrant Sales Dashboard built to analyze and visualize the Superstore dataset. 

This project provides an interactive and highly visual breakdown of key performance indicators (KPIs), sales trends, customer demographics, and regional profitability using a sleek, glass-morphic light mode aesthetic.

## 🚀 Features

- **Instant Insights (KPIs)**: Total Sales, Total Profit, Items Sold, Total Orders, Average Order Value, and Profit Margin.
- **Dynamic Visuals**:
  - 📈 Composed Area & Line Charts for tracking Sales and Profit trends over time.
  - 🍩 Doughnut and Pie Charts for Category and Customer Segment breakdowns.
  - 📊 Horizontal Stacked Bar Charts highlighting top-performing Sub-Categories.
  - 🗺️ Vertical Bar Charts showcasing the most and least profitable states.
- **Top Performers**: A dedicated data table listing the top 10 customers by lifetime value.
- **Vibrant Light Mode**: Custom Vanilla CSS styling with a premium glass-morphic design system.
- **Fast Client-Side Parsing**: Uses PapaParse to ingest and process CSV data directly in the browser.

## 🛠️ Tech Stack

- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: Vanilla CSS (CSS Variables for theming)
- **Data Visualization**: [Recharts](https://recharts.org/)
- **Data Parsing**: [PapaParse](https://www.papaparse.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 📂 Project Structure

```text
📦 Sales Dashboard Analysis
 ┣ 📂 public
 ┃ ┗ 📂 Data
 ┃   ┗ 📜 Superstore.csv      # The raw dataset powering the dashboard
 ┣ 📂 src
 ┃ ┣ 📜 App.jsx               # Main React Dashboard Component
 ┃ ┣ 📜 dataUtils.js          # PapaParse logic & aggregation functions
 ┃ ┣ 📜 index.css             # Vibrant light mode styling
 ┃ ┗ 📜 main.jsx              # Application Entry Point
 ┗ 📜 vite.config.js          # Vite Configuration
```

## 💻 Running Locally

To run this dashboard locally on your machine, follow these steps:

1. **Install dependencies**:
   Ensure you have Node.js installed, then run:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **View the Dashboard**:
   Open your browser and navigate to the URL provided in your terminal (typically `http://localhost:5173`).

## 📊 Data Source

The dashboard relies on a standard `Superstore.csv` dataset, which should be located inside the `public/Data/` folder. The data parsing utility (`src/dataUtils.js`) processes rows from this file asynchronously upon page load to generate the required visual data structures.
