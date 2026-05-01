import Papa from 'papaparse';

export const loadAndProcessData = async () => {
  return new Promise((resolve, reject) => {
    // Vite serves static files from the public folder or root when referenced correctly.
    // However, since Data/Superstore.csv is in the root and not in public, 
    // it's better to fetch it via a relative path if served by Vite or import it if using Vite assets.
    // For local dev, we will assume it's moved to public/Data/Superstore.csv OR we fetch from /Data/Superstore.csv if vite.config allows it.
    // Wait, Vite default serves public/* as /*. So let's move Data to public/Data so it's easily fetchable!
    // We'll assume the file is available at /Data/Superstore.csv
    
    fetch('/Data/Superstore.csv')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.text();
      })
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            const data = results.data;
            const processed = aggregateData(data);
            resolve(processed);
          },
          error: (error) => {
            reject(error);
          }
        });
      })
      .catch(error => reject(error));
  });
};

const aggregateData = (data) => {
  let totalSales = 0;
  let totalProfit = 0;
  let totalQuantity = 0;
  let totalOrders = new Set();
  
  const salesByMonthMap = new Map();
  const salesByCategoryMap = new Map();
  const salesBySubCategoryMap = new Map();
  const salesByRegionMap = new Map();
  const salesBySegmentMap = new Map();
  const profitByStateMap = new Map();
  const topCustomersMap = new Map();

  data.forEach(row => {
    // Handle potential invalid rows
    if (!row['Order Date'] || typeof row.Sales !== 'number') return;

    totalSales += row.Sales;
    totalProfit += row.Profit || 0;
    totalQuantity += row.Quantity || 0;
    totalOrders.add(row['Order ID']);

    // Extract month-year
    const date = new Date(row['Order Date']);
    const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    // Monthly Sales & Profit
    if (!salesByMonthMap.has(monthYear)) {
      salesByMonthMap.set(monthYear, { month: monthYear, Sales: 0, Profit: 0 });
    }
    const monthData = salesByMonthMap.get(monthYear);
    monthData.Sales += row.Sales;
    monthData.Profit += row.Profit;

    // Category
    const category = row.Category;
    if (category) {
      salesByCategoryMap.set(category, (salesByCategoryMap.get(category) || 0) + row.Sales);
    }

    // Sub-Category
    const subCat = row['Sub-Category'];
    if (subCat) {
      if (!salesBySubCategoryMap.has(subCat)) {
        salesBySubCategoryMap.set(subCat, { name: subCat, Sales: 0, Profit: 0 });
      }
      salesBySubCategoryMap.get(subCat).Sales += row.Sales;
      salesBySubCategoryMap.get(subCat).Profit += row.Profit;
    }

    // Region
    const region = row.Region;
    if (region) {
      salesByRegionMap.set(region, (salesByRegionMap.get(region) || 0) + row.Sales);
    }

    // Segment
    const segment = row.Segment;
    if (segment) {
      salesBySegmentMap.set(segment, (salesBySegmentMap.get(segment) || 0) + row.Sales);
    }

    // State Profit
    const state = row.State;
    if (state) {
      profitByStateMap.set(state, (profitByStateMap.get(state) || 0) + row.Profit);
    }

    // Customer
    const customer = row['Customer Name'];
    if (customer) {
      topCustomersMap.set(customer, (topCustomersMap.get(customer) || 0) + row.Sales);
    }
  });

  // Sort and format monthly data
  const monthlyData = Array.from(salesByMonthMap.values()).sort((a, b) => a.month.localeCompare(b.month));

  // Format charts data
  const categoryData = Array.from(salesByCategoryMap.entries()).map(([name, value]) => ({ name, value }));
  const regionData = Array.from(salesByRegionMap.entries()).map(([name, value]) => ({ name, value }));
  const segmentData = Array.from(salesBySegmentMap.entries()).map(([name, value]) => ({ name, value }));
  
  const subCategoryData = Array.from(salesBySubCategoryMap.values())
    .sort((a, b) => b.Sales - a.Sales)
    .slice(0, 10); // Top 10

  const topStatesProfit = Array.from(profitByStateMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10); // Top 10

  const topCustomers = Array.from(topCustomersMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  return {
    kpis: {
      totalSales,
      totalProfit,
      totalQuantity,
      totalOrders: totalOrders.size,
      avgOrderValue: totalOrders.size > 0 ? totalSales / totalOrders.size : 0,
      profitMargin: totalSales > 0 ? (totalProfit / totalSales) * 100 : 0
    },
    monthlyData,
    categoryData,
    subCategoryData,
    regionData,
    segmentData,
    topStatesProfit,
    topCustomers
  };
};

export const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
};

export const formatNumber = (value) => {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value);
};

export const formatPercent = (value) => {
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value / 100);
};
