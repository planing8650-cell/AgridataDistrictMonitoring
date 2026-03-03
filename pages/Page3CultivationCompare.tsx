import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { CROP_TYPES, SEASONS, LOCATIONS } from '../types';
import { PageHeader, Select, Input } from '../components/Common';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const getDefaultDateRanges = () => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => {
        const year = currentYear - (4 - i);
        return {
            start: `${year}-01-01`,
            end: `${year}-12-31`,
        };
    });
};

const Page3CultivationCompare = () => {
    const { cultivationData } = useData();
    const [dateRanges, setDateRanges] = useState(getDefaultDateRanges());
    const [season, setSeason] = useState('សរុប');
    const [cropType, setCropType] = useState('សរុប');
    const [location, setLocation] = useState('សរុប');
    const [cropName, setCropName] = useState('សរុប');

    const cropNames = useMemo(() => ['សរុប', ...Array.from(new Set(cultivationData.map(d => d.cropName).filter(Boolean)))], [cultivationData]);

    const handleDateChange = (index, field, value) => {
        const newRanges = [...dateRanges];
        newRanges[index][field] = value;
        setDateRanges(newRanges);
    };

    const formatDate = (dateString) => {
        if (!dateString || isNaN(new Date(dateString).getTime())) {
            return { day: '??', month: '??', year: '????', full: 'Invalid Date' };
        }
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return { day, month, year, full: `${day}/${month}/${year}` };
    };

    const generateLabel = (range) => {
        const start = formatDate(range.start);
        const end = formatDate(range.end);
        
        if (start.year === end.year) {
            if (start.full === 'Invalid Date' || end.full === 'Invalid Date') return `កំឡុងពេល ${new Date(range.start).getFullYear() || ''}`;
            return `${start.day}/${start.month} - ${end.day}/${end.month} ${start.year}`;
        }
        if (start.full === 'Invalid Date' || end.full === 'Invalid Date') return `កំឡុងពេល ${new Date(range.start).getFullYear() || ''}`;
        return `${start.full} - ${end.full}`;
    };

    const comparisonData = useMemo(() => {
        return dateRanges.map((range) => {
            const filtered = cultivationData.filter(d => {
                if (!range.start || !range.end || isNaN(new Date(range.start).getTime()) || isNaN(new Date(range.end).getTime())) {
                    return false;
                }
                const entryDate = new Date(d.date);
                return entryDate >= new Date(range.start) &&
                       entryDate <= new Date(range.end) &&
                       (season === 'សរុប' || d.season === season) &&
                       (cropType === 'សរុប' || d.cropType === cropType) &&
                       (location === 'សរុប' || d.location === location) &&
                       (cropName === 'សរុប' || d.cropName === cropName);
            });
            const totalArea = filtered.reduce((acc, curr) => acc + curr.cultivatedArea, 0);
            return {
                name: generateLabel(range),
                'ផ្ទៃដីដាំដុះ': totalArea,
            };
        });
    }, [cultivationData, dateRanges, season, cropType, location, cropName]);

    return (
        <div>
            <PageHeader title="ប្រៀបធៀបការងារដាំដុះ" subtitle="ប្រៀបធៀបទិន្នន័យដាំដុះសរុបរយៈពេល ៥ ឆ្នាំ" />
            
            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <h3 className="text-xl font-semibold mb-4">តម្រងទិន្នន័យ</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                     <Select label="រដូវ" value={season} onChange={e => setSeason(e.target.value)} options={['សរុប', ...SEASONS]} />
                     <Select label="ប្រភេទដំណាំ" value={cropType} onChange={e => setCropType(e.target.value)} options={['សរុប', ...CROP_TYPES]} />
                     <Select label="ស្រុក/ក្រុង" value={location} onChange={e => setLocation(e.target.value)} options={['សរុប', ...LOCATIONS]} />
                     <Select label="ឈ្មោះដំណាំ" value={cropName} onChange={e => setCropName(e.target.value)} options={cropNames} />
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <h3 className="text-xl font-semibold mb-4">ចន្លោះពេលប្រៀបធៀប</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {dateRanges.map((range, index) => (
                        <div key={index} className="p-4 border rounded-lg">
                             <p className="font-medium mb-2">កំឡុងពេលទី {index + 1}</p>
                             <Input label="ចាប់ពីថ្ងៃ" type="date" value={range.start} onChange={e => handleDateChange(index, 'start', e.target.value)} />
                             <div className="mt-2">
                                <Input label="ដល់ថ្ងៃ" type="date" value={range.end} onChange={e => handleDateChange(index, 'end', e.target.value)} />
                             </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="font-semibold mb-2">ដ្យាក្រាមប្រៀបធៀបការដាំដុះ (ហិចតា)</h3>
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" interval={0} angle={-30} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="ផ្ទៃដីដាំដុះ" fill="#22c55e" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default Page3CultivationCompare;