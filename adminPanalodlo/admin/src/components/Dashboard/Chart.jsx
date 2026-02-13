import React, { useEffect, useState } from 'react';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
    ResponsiveContainer, Tooltip, Legend
} from "recharts";
import { useGetDashboardChartData } from "../../api/internal";

const Chart = () => {
    const { getDashboardChartData, loading, error } = useGetDashboardChartData();
    const [data, setData] = useState([]);
    const [chartType, setChartType] = useState('overview');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const chartData = await getDashboardChartData();
                console.log("Real Chart Data:", chartData);
                setData(chartData);
            } catch (err) {
                console.error("Failed:", err);
            }
        };
        fetchData();
    }, [getDashboardChartData]);

    const formatYAxisTick = (value) => {
        if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
        if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
        return value.toLocaleString();
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <p className="font-bold text-gray-800 mb-2">{label}</p>
                    {payload.map((entry, i) => (
                        <p key={i} className="text-sm">
                            <span className="font-medium" style={{ color: entry.color }}>
                                {entry.name}:
                            </span>{' '}
                            <span className="text-gray-700">
                                {entry.name.includes('PKR') || entry.name.includes('SAR') || entry.name === 'Sales'
                                    ? formatYAxisTick(entry.value)
                                    : entry.value}
                            </span>
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-t-blue-600 border-gray-200 rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-gray-600">Loading real-time data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
                <p className="font-semibold">Error</p>
                <p className="text-sm">{error}</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Toggle */}
            <div className="flex gap-3 mb-6 border-b pb-3">
                <button
                    onClick={() => setChartType('overview')}
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        chartType === 'overview' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setChartType('country')}
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        chartType === 'country' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                    Country Revenue
                </button>
            </div>

            {/* Overview Chart */}
            {chartType === 'overview' && (
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tickFormatter={formatYAxisTick} tick={{ fontSize: 12 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar dataKey="totalUsers" fill="#3B82F6" name="Users" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="totalSales" fill="#10B981" name="Sales" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="totalOrders" fill="#F59E0B" name="Orders" radius={[6, 6, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            )}

            {/* Country Chart */}
            {chartType === 'country' && (
                <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={data} margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tickFormatter={formatYAxisTick} tick={{ fontSize: 12 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Line type="monotone" dataKey="PKR" stroke="#10B981" strokeWidth={3} name="Pakistan" dot={{ fill: '#10B981' }} />
                        <Line type="monotone" dataKey="SAR" stroke="#3B82F6" strokeWidth={3} name="Saudi Arabia" dot={{ fill: '#3B82F6' }} />
                    </LineChart>
                </ResponsiveContainer>
            )}

            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 p-4 bg-gray-50 rounded-lg">
                <div>
                    <p className="text-xs text-gray-600">Total Users</p>
                    <p className="text-2xl font-bold text-blue-600">{data[data.length - 1]?.totalUsers || 0}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-600">Total Sales</p>
                    <p className="text-2xl font-bold text-green-600">{formatYAxisTick(data.reduce((s, i) => s + i.totalSales, 0))}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-600">Pakistan</p>
                    <p className="text-2xl font-bold text-green-600">{formatYAxisTick(data.reduce((s, i) => s + i.PKR, 0))}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-600">Saudi</p>
                    <p className="text-2xl font-bold text-blue-600">{formatYAxisTick(data.reduce((s, i) => s + i.SAR, 0))}</p>
                </div>
            </div>
        </div>
    );
};

export default Chart;