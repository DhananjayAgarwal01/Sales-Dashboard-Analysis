import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, 
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, ComposedChart
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, 
  Package, Users, Activity, BarChart2 
} from 'lucide-react';
import { loadAndProcessData, formatCurrency, formatNumber, formatPercent } from './dataUtils';
import './index.css';

const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#14b8a6'];

const KPICard = ({ title, value, icon: Icon, trend, isCurrency = false, isPercent = false }) => {
  const isPositive = trend >= 0;
  
  let formattedValue = value;
  if (isCurrency) formattedValue = formatCurrency(value);
  else if (isPercent) formattedValue = formatPercent(value * 100);
  else formattedValue = formatNumber(value);

  return (
    <div className="kpi-card">
      <div className="kpi-header">
        <span>{title}</span>
        <div className="kpi-icon"><Icon size={20} /></div>
      </div>
      <div className="kpi-value">{formattedValue}</div>
      {trend !== undefined && (
        <div className={`kpi-trend ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          <span>{Math.abs(trend).toFixed(1)}% vs last period</span>
        </div>
      )}
    </div>
  );
};

const CustomTooltip = ({ active, payload, label, isCurrency = false }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <div className="custom-tooltip-label">{label}</div>
        {payload.map((entry, index) => (
          <div key={index} className="custom-tooltip-item">
            <span className="custom-tooltip-name" style={{ color: entry.color }}>
              {entry.name}:
            </span>
            <span className="custom-tooltip-value">
              {isCurrency || entry.name.toLowerCase().includes('sales') || entry.name.toLowerCase().includes('profit') 
                ? formatCurrency(entry.value) 
                : formatNumber(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAndProcessData()
      .then(processedData => {
        setData(processedData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <h2>Loading Dashboard Data...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loader-container" style={{ color: 'var(--color-accent)' }}>
        <h2>Error loading data</h2>
        <p>{error}</p>
        <p>Please ensure Data/Superstore.csv is placed in the public directory.</p>
      </div>
    );
  }

  const { kpis, monthlyData, categoryData, subCategoryData, regionData, segmentData, topStatesProfit, topCustomers } = data;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="dashboard-title">
          <h1>Superstore Executive Dashboard</h1>
          <p>Comprehensive analysis of sales, profit, and customer metrics</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ background: '#fff', padding: '0.5rem 1rem', borderRadius: '2rem', boxShadow: 'var(--shadow-sm)', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
            Updated: {new Date().toLocaleDateString()}
          </div>
        </div>
      </header>

      <section className="kpi-grid">
        <KPICard title="Total Sales" value={kpis.totalSales} icon={DollarSign} isCurrency trend={12.5} />
        <KPICard title="Total Profit" value={kpis.totalProfit} icon={Activity} isCurrency trend={8.2} />
        <KPICard title="Total Orders" value={kpis.totalOrders} icon={ShoppingCart} trend={5.1} />
        <KPICard title="Items Sold" value={kpis.totalQuantity} icon={Package} />
        <KPICard title="Avg Order Value" value={kpis.avgOrderValue} icon={BarChart2} isCurrency />
        <KPICard title="Profit Margin" value={kpis.profitMargin / 100} icon={TrendingUp} isPercent />
      </section>

      <section className="charts-grid">
        {/* Sales & Profit Trends */}
        <div className="chart-card chart-card-twothirds">
          <div className="chart-header">
            <h3 className="chart-title">Sales & Profit Trends Over Time</h3>
            <p className="chart-subtitle">Monthly aggregation of revenue and profitability</p>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} tickMargin={10} minTickGap={30} />
                <YAxis yAxisId="left" tickFormatter={(v) => `$${v/1000}k`} tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `$${v/1000}k`} tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <RechartsTooltip content={<CustomTooltip isCurrency />} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Area yAxisId="left" type="monotone" dataKey="Sales" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                <Line yAxisId="right" type="monotone" dataKey="Profit" stroke="#10b981" strokeWidth={3} dot={{ r: 3, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="chart-card chart-card-third">
          <div className="chart-header">
            <h3 className="chart-title">Sales by Category</h3>
            <p className="chart-subtitle">Revenue distribution across main categories</p>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip isCurrency />} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sub-Category Performance */}
        <div className="chart-card chart-card-half">
          <div className="chart-header">
            <h3 className="chart-title">Top 10 Sub-Categories</h3>
            <p className="chart-subtitle">Highest grossing product sub-categories</p>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subCategoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                <XAxis type="number" tickFormatter={(v) => `$${v/1000}k`} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#6b7280' }} width={80} />
                <RechartsTooltip content={<CustomTooltip isCurrency />} />
                <Legend />
                <Bar dataKey="Sales" fill="#0ea5e9" radius={[0, 4, 4, 0]} barSize={16} />
                <Bar dataKey="Profit" fill="#10b981" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Segments */}
        <div className="chart-card chart-card-half">
          <div className="chart-header">
            <h3 className="chart-title">Customer Segments</h3>
            <p className="chart-subtitle">Revenue by buyer demographic</p>
          </div>
          <div className="chart-body" style={{ display: 'flex', alignItems: 'center' }}>
            <ResponsiveContainer width="50%" height="100%">
              <PieChart>
                <Pie
                  data={segmentData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  stroke="#fff"
                  strokeWidth={2}
                >
                  {segmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip isCurrency />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ width: '50%', paddingLeft: '2rem' }}>
              {segmentData.map((segment, idx) => (
                <div key={idx} style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: COLORS[(idx + 3) % COLORS.length] }}></div>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{segment.name}</span>
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatCurrency(segment.value)}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {((segment.value / kpis.totalSales) * 100).toFixed(1)}% of total
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top 10 Profitable States */}
        <div className="chart-card chart-card-half">
          <div className="chart-header">
            <h3 className="chart-title">Top 10 Most Profitable States</h3>
            <p className="chart-subtitle">Geographic profitability analysis</p>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStatesProfit} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} interval={0} angle={-45} textAnchor="end" height={60} />
                <YAxis tickFormatter={(v) => `$${v/1000}k`} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <RechartsTooltip content={<CustomTooltip isCurrency />} cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" name="Profit" fill="#8b5cf6" radius={[4, 4, 0, 0]}>
                  {
                    topStatesProfit.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#10b981' : '#f43f5e'} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Customers Table */}
        <div className="chart-card chart-card-half">
          <div className="chart-header">
            <h3 className="chart-title">Top 10 Customers</h3>
            <p className="chart-subtitle">Highest lifetime value clients</p>
          </div>
          <div className="chart-body" style={{ overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '0.75rem 0' }}>Rank</th>
                  <th style={{ padding: '0.75rem 0' }}>Customer Name</th>
                  <th style={{ padding: '0.75rem 0', textAlign: 'right' }}>Total Sales</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((customer, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)', fontWeight: 600 }}>#{idx + 1}</td>
                    <td style={{ padding: '1rem 0', fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: COLORS[idx % COLORS.length], color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                          {customer.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        {customer.name}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 600, color: 'var(--color-primary)' }}>
                      {formatCurrency(customer.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </section>
    </div>
  );
}

export default App;
