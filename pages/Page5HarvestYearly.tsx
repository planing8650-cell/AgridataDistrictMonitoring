import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { CROP_TYPES, SEASONS, LOCATIONS } from '../types';
import { PageHeader, StatCard, Select } from '../components/Common';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const Page5HarvestYearly = () => {
    const { harvestData } = useData();
    const [year, setYear] = useState(new Date().getFullYear().toString());
    const [season, setSeason] = useState('សរុប');
    const [cropType, setCropType] = useState('សរុប');
    const [location, setLocation] = useState('សរុប');
    const [cropName, setCropName] = useState('សរុប');
    
    const years = useMemo(() => ['សរុប', ...Array.from(new Set(harvestData.map(d => new Date(d.date).getFullYear().toString()))).sort((a,b) => Number(b) - Number(a))], [harvestData]);
    const cropNames = useMemo(() => ['សរុប', ...Array.from(new Set(harvestData.map(d => d.cropName).filter(Boolean)))], [harvestData]);

    const filteredData = useMemo(() => {
        return harvestData.filter(d => {
            const dYear = new Date(d.date).getFullYear().toString();
            return (year === 'សរុប' || dYear === year) &&
                   (season === 'សរុប' || d.season === season) &&
                   (cropType === 'សរុប' || d.cropType === cropType) &&
                   (location === 'សរុប' || d.location === location) &&
                   (cropName === 'សរុប' || d.cropName === cropName);
        });
    }, [harvestData, year, season, cropType, location, cropName]);

    const stats = useMemo(() => {
        return filteredData.reduce((acc, curr) => {
            acc.floweringArea += curr.floweringArea;
            acc.ripeningArea += curr.ripeningArea;
            acc.harvestedArea += curr.harvestedArea;
            acc.production += curr.harvestedArea * curr.yield;
            return acc;
        }, { floweringArea: 0, ripeningArea: 0, harvestedArea: 0, production: 0 });
    }, [filteredData]);

    const getDataByLocation = (metric) => useMemo(() => {
        const data = filteredData.reduce((acc, curr) => {
            let value = 0;
            if(metric === 'production') value = curr.harvestedArea * curr.yield;
            else if(metric !== 'yield') value = curr[metric];

            acc[curr.location] = (acc[curr.location] || 0) + value;
            return acc;
        }, {});
        return Object.entries(data).map(([name, value]) => ({ name, value }));
    }, [filteredData]);
    
    const timeSeriesData = (period) => useMemo(() => {
        const periods = period === 'quarter' ? 
            Array.from({length: 4}, (_, i) => ({ name: `ត្រីមាសទី${i+1}`})) : 
            Array.from({length: 12}, (_, i) => ({ name: new Date(0, i).toLocaleString('km-KH', { month: 'short' })}));
        
        const initialData = { floweringArea: 0, ripeningArea: 0, harvestedArea: 0, production: 0 };
        const data = periods.map(p => ({...p, ...initialData}));
        
        filteredData.forEach(d => {
            const date = new Date(d.date);
            const index = period === 'quarter' ? Math.floor(date.getMonth() / 3) : date.getMonth();
            if(data[index]){
                data[index].floweringArea += d.floweringArea;
                data[index].ripeningArea += d.ripeningArea;
                data[index].harvestedArea += d.harvestedArea;
                data[index].production += d.harvestedArea * d.yield;
            }
        });
        return data;
    }, [filteredData]);

    const PieChartCard = ({title, data}) => (
        <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="font-semibold mb-2">{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie 
                        data={data} 
                        dataKey="value" 
                        nameKey="name" 
                        cx="50%" 
                        cy="50%" 
                        outerRadius={90} 
                        fill="#8884d8" 
                        // FIX: Handle potential null/undefined percent value from recharts Pie component.
                        label={({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
                    >
                        {data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => `${value.toLocaleString()}`} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
    
    return (
        <div>
            <PageHeader title="តាមដានការងារប្រមូលផលប្រចាំឆ្នាំ" subtitle="វិភាគទិន្នន័យប្រមូលផលតាមប្រភេទ និងទីតាំង" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                <Select label="ជ្រើសរើសឆ្នាំ" value={year} onChange={e => setYear(e.target.value)} options={years} />
                <Select label="រដូវ" value={season} onChange={e => setSeason(e.target.value)} options={['សរុប', ...SEASONS]} />
                <Select label="ប្រភេទដំណាំ" value={cropType} onChange={e => setCropType(e.target.value)} options={['សរុប', ...CROP_TYPES]} />
                <Select label="ស្រុក/ក្រុង" value={location} onChange={e => setLocation(e.target.value)} options={['សរុប', ...LOCATIONS]} />
                <Select label="ឈ្មោះដំណាំ" value={cropName} onChange={e => setCropName(e.target.value)} options={cropNames} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
                <StatCard title="ផ្ទៃដីបែកផ្កា" value={`${stats.floweringArea.toLocaleString()} ហ.`} icon={<div className="text-blue-500">🌸</div>}/>
                <StatCard title="ផ្ទៃដីទុំ" value={`${stats.ripeningArea.toLocaleString()} ហ.`} icon={<div className="text-yellow-500">🌾</div>}/>
                <StatCard title="ផ្ទៃដីប្រមូលផល" value={`${stats.harvestedArea.toLocaleString()} ហ.`} icon={<div className="text-orange-500">🚜</div>}/>
                <StatCard title="បរិមាណផល" value={`${stats.production.toLocaleString()} តោន`} icon={<div className="text-green-500">📦</div>}/>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
               <PieChartCard title="ភាគរយផ្ទៃដីបែកផ្កាតាមស្រុក/ក្រុង" data={getDataByLocation('floweringArea')} />
               <PieChartCard title="ភាគរយផ្ទៃដីទុំតាមស្រុក/ក្រុង" data={getDataByLocation('ripeningArea')} />
               <PieChartCard title="ភាគរយផ្ទៃដីប្រមូលផលតាមស្រុក/ក្រុង" data={getDataByLocation('harvestedArea')} />
               <PieChartCard title="ភាគរយបរិមាណផលតាមស្រុក/ក្រុង" data={getDataByLocation('production')} />
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md mb-6">
                <h3 className="font-semibold mb-2">ការវិវត្តន៍តាមត្រីមាស</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={timeSeriesData('quarter')}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="harvestedArea" fill="#ffc658" name="ផ្ទៃដីប្រមូលផល (ហ)" />
                        <Bar dataKey="production" fill="#82ca9d" name="បរិមាណផល (តោន)" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="font-semibold mb-2">ការវិវត្តន៍តាមខែ</h3>
                 <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={timeSeriesData('month')}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis yAxisId="left" label={{ value: 'ហិចតា', angle: -90, position: 'insideLeft' }}/>
                        <YAxis yAxisId="right" orientation="right" label={{ value: 'តោន', angle: -90, position: 'insideRight' }} />
                        <Tooltip />
                        <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="floweringArea" stroke="#8884d8" name="បែកផ្កា"/>
                        <Line yAxisId="left" type="monotone" dataKey="ripeningArea" stroke="#ffc658" name="ទុំ"/>
                        <Line yAxisId="left" type="monotone" dataKey="harvestedArea" stroke="#ff7300" name="ប្រមូលផល"/>
                        <Line yAxisId="right" type="monotone" dataKey="production" stroke="#387908" name="បរិមាណផល"/>
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default Page5HarvestYearly;