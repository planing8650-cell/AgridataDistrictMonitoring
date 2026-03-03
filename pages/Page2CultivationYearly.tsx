import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { CROP_TYPES, SEASONS, LOCATIONS } from '../types';
import { PageHeader, StatCard, Select } from '../components/Common';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (!percent || percent < 0.05) { // Don't render for small slices to avoid clutter
        return null;
    }
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
        <text
            x={x}
            y={y}
            fill="white"
            textAnchor="middle"
            dominantBaseline="central"
            style={{ fontSize: '14px', fontWeight: 'bold' }}
        >
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};


const Page2CultivationYearly = () => {
    const { cultivationData } = useData();    
    const [year, setYear] = useState(new Date().getFullYear().toString());
    const [season, setSeason] = useState('សរុប');
    const [cropType, setCropType] = useState('សរុប');
    const [location, setLocation] = useState('សរុប');
    const [cropName, setCropName] = useState('សរុប');
    

    const years = useMemo(() => ['សរុប', ...Array.from(new Set(cultivationData.map(d => new Date(d.date).getFullYear().toString()))).sort((a,b) => Number(b) - Number(a))], [cultivationData]);
    const cropNames = useMemo(() => ['សរុប', ...Array.from(new Set(cultivationData.map(d => d.cropName).filter(Boolean)))], [cultivationData]);

    const filteredData = useMemo(() => {
        return cultivationData.filter(d => {
            const dYear = new Date(d.date).getFullYear().toString();
            return (year === 'សរុប' || dYear === year) &&
                   (season === 'សរុប' || d.season === season) &&
                   (cropType === 'សរុប' || d.cropType === cropType) &&
                   (location === 'សរុប' || d.location === location) &&
                   (cropName === 'សរុប' || d.cropName === cropName);
        });
    }, [cultivationData, year, season, cropType, location, cropName]);

    const totalCultivatedArea = useMemo(() => 
        filteredData.reduce((acc, curr) => acc + curr.cultivatedArea, 0),
    [filteredData]);

    const areaByLocation = useMemo(() => {
        const data = filteredData.reduce((acc, curr) => {
            acc[curr.location] = (acc[curr.location] || 0) + curr.cultivatedArea;
            return acc;
        }, {});
        return Object.entries(data).map(([name, value]) => ({ name, value }));
    }, [filteredData]);

    const areaByCropType = useMemo(() => {
        const data = filteredData.reduce((acc, curr) => {
            acc[curr.cropType] = (acc[curr.cropType] || 0) + curr.cultivatedArea;
            return acc;
        }, {});
        return Object.entries(data).map(([name, value]) => ({ name, value }));
    }, [filteredData]);

    const quarterlyData = useMemo(() => {
        const quarters = [
            { name: 'ត្រីមាសទី១', total: 0 },
            { name: 'ត្រីមាសទី២', total: 0 },
            { name: 'ត្រីមាសទី៣', total: 0 },
            { name: 'ត្រីមាសទី៤', total: 0 },
        ];
        filteredData.forEach(d => {
            const month = new Date(d.date).getMonth();
            const quarterIndex = Math.floor(month / 3);
            quarters[quarterIndex].total += d.cultivatedArea;
        });
        return quarters;
    }, [filteredData]);
    
    const monthlyData = useMemo(() => {
        const months = Array.from({ length: 12 }, (_, i) => ({
            name: new Date(0, i).toLocaleString('km-KH', { month: 'short' }),
            total: 0,
        }));
        filteredData.forEach(d => {
            const monthIndex = new Date(d.date).getMonth();
            months[monthIndex].total += d.cultivatedArea;
        });
        return months;
    }, [filteredData]);


    const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: any[]; label?: string; }) => {
        if (active && payload && payload.length) {
            // For Cartesian charts (Bar, Line)
            if (label) {
                 return (
                    <div className="bg-white p-2 border border-gray-300 rounded shadow-lg">
                        <p className="font-bold mb-1">{label}</p>
                        {payload.map((pld, index) => (
                             <p key={index} style={{color: pld.color}}>{`${pld.name} : ${pld.value.toLocaleString()} ហិចតា`}</p>
                        ))}
                    </div>
                );
            }
            // For Pie charts
            const data = payload[0];
            if (data) {
                return (
                    <div className="bg-white p-2 border border-gray-300 rounded shadow-lg">
                        <p className="label">{`${data.name} : ${data.value.toLocaleString()} ហិចតា`}</p>
                    </div>
                );
            }
        }
        return null;
    };
    
    return (
        <div>
            <PageHeader title="តាមដានការងារដាំដុះប្រចាំឆ្នាំ" subtitle="វិភាគទិន្នន័យការដាំដុះតាមរយៈតម្រង និងដ្យាក្រាម" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                <Select label="ជ្រើសរើសឆ្នាំ" value={year} onChange={e => setYear(e.target.value)} options={years} />
                <Select label="រដូវ" value={season} onChange={e => setSeason(e.target.value)} options={['សរុប', ...SEASONS]} />
                <Select label="ប្រភេទដំណាំ" value={cropType} onChange={e => setCropType(e.target.value)} options={['សរុប', ...CROP_TYPES]} />
                <Select label="ស្រុក/ក្រុង" value={location} onChange={e => setLocation(e.target.value)} options={['សរុប', ...LOCATIONS]} />
                <Select label="ឈ្មោះដំណាំ" value={cropName} onChange={e => setCropName(e.target.value)} options={cropNames} />
            </div>   
            <div className="grid grid-cols-1 gap-6 mb-6">
                <StatCard 
                    title="ផ្ទៃដីដាំដុះសរុប" 
                    value={`${totalCultivatedArea.toLocaleString()} ហិចតា`}
                    icon={<svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-white p-4 rounded-lg shadow-md">
                    <h3 className="font-semibold mb-2">ភាគរយដាំដុះតាមស្រុក/ក្រុង</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie 
                                data={areaByLocation} 
                                dataKey="value" 
                                nameKey="name" 
                                cx="50%" 
                                cy="50%" 
                                outerRadius={110} 
                                fill="#8884d8" 
                                labelLine={true}
                                // FIX: Handle potential null/undefined percent value from recharts Pie component.
                                label={({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
                            >
                                {areaByLocation.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                                 <Tooltip content={<CustomTooltip />} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                 <div className="bg-white p-4 rounded-lg shadow-md">
                    <h3 className="font-semibold mb-2">ភាគរយដាំដុះតាមប្រភេទដំណាំ</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie 
                                data={areaByCropType} 
                                dataKey="value" 
                                nameKey="name" 
                                cx="50%" 
                                cy="50%" 
                                outerRadius={110} 
                                fill="#82ca9d" 
                                labelLine={true}
                                // FIX: Handle potential null/undefined percent value from recharts Pie component.
                                label={({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
                            >
                               {areaByCropType.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip content={<CustomTooltip />}/>
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <div className="bg-white p-4 rounded-lg shadow-md">
                    <h3 className="font-semibold mb-2">ការងារដាំដុះតាមត្រីមាស (ហិចតា)</h3>
                     <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={quarterlyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Bar dataKey="total" fill="#8884d8" name="ផ្ទៃដីដាំដុះ" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-md">
                    <h3 className="font-semibold mb-2">ការងារដាំដុះតាមខែ (ហិចតា)</h3>
                     <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip content={<CustomTooltip />}/>
                            <Legend />
                            <Line type="monotone" dataKey="total" stroke="#82ca9d" name="ផ្ទៃដីដាំដុះ" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
    );
};

export default Page2CultivationYearly;