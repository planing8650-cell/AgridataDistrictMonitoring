
import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../context/DataContext';
import { LOCATIONS, CropType, Season } from '../types';
import { PageHeader, Input, Button } from '../components/Common';

declare global {
    interface Window {
        XLSX: any;
        html2pdf: any;
    }
}

interface ReportProps {
    customStartDate?: string;
    customEndDate?: string;
    customPrevStartDate?: string;
    customPrevEndDate?: string;
    hideFilters?: boolean;
    forceExportMode?: boolean;
}

// Interface for Rice cultivation statistics
interface RiceStats {
    earlyRice: number;
    mediumRice: number;
    heavyRice: number;
    upland: number;
    floating: number;
    doubleCrop: number;
    totalArea: number;
    seedling: number;
    animal: number;
    machine: number;
}

// មុខងារបម្លែងលេខឡាតាំងទៅជាលេខខ្មែរ
const toKhmerNumeral = (num: number | string) => {
    const khmerNumerals = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
    return num.toString().split('').map(digit => {
        const d = parseInt(digit);
        return d >= 0 && d <= 9 ? khmerNumerals[d] : digit;
    }).join('');
};

// មុខងារបម្លែងកាលបរិច្ឆេទជាខ្មែរ (ប្រើលេខខ្មែរ)
const toKhmerDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const months = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
    const day = toKhmerNumeral(date.getDate());
    const year = toKhmerNumeral(date.getFullYear());
    return `ថ្ងៃទី ${day} ខែ${months[date.getMonth()]} ឆ្នាំ${year}`;
};

const PdfIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2-2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>;

const CalendarIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
    </svg>
);

const Page8CultivationReport = ({ 
    customStartDate, 
    customEndDate, 
    customPrevStartDate, 
    customPrevEndDate, 
    hideFilters = false, 
    forceExportMode = false 
}: ReportProps = {}) => {
    const { cultivationData, planningData } = useData();
    const reportRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    
    // Default dates
    const today = new Date();
    const currentYear = today.getFullYear();
    
    const [localStartDate, setLocalStartDate] = useState(`${currentYear}-01-01`);
    const [localEndDate, setLocalEndDate] = useState(today.toISOString().split('T')[0]);
    
    const [localPrevStartDate, setLocalPrevStartDate] = useState(`${currentYear - 1}-01-01`);
    const [localPrevEndDate, setLocalPrevEndDate] = useState(new Date(currentYear - 1, today.getMonth(), today.getDate()).toISOString().split('T')[0]);

    const currentStartDate = customStartDate || localStartDate;
    const currentEndDate = customEndDate || localEndDate;
    const prevStartDate = customPrevStartDate || localPrevStartDate;
    const prevEndDate = customPrevEndDate || localPrevEndDate;

    // Calculate Last Week Date (current end date minus 7 days)
    const lastWeekEndDate = useMemo(() => {
        const date = new Date(currentEndDate);
        date.setDate(date.getDate() - 7);
        return date.toISOString().split('T')[0];
    }, [currentEndDate]);

    // Function to aggregate Rice data for a specific date range
    const categorizeDataRange = (data: any[], start: string, end: string): Record<string, RiceStats> => {
        const locationsMap = LOCATIONS.reduce((acc, loc) => {
            acc[loc] = {
                earlyRice: 0,
                mediumRice: 0,
                heavyRice: 0,
                upland: 0,
                floating: 0,
                doubleCrop: 0,
                totalArea: 0,
                seedling: 0,
                animal: 0,
                machine: 0
            };
            return acc;
        }, {} as Record<string, RiceStats>);

        const startDateStr = start;
        const endDateStr = end;

        data.forEach(d => {
            if (d.cropType !== CropType.Rice) return;
            
            // Allow cross-year data: Strict Date Comparison using Strings
            if (d.date < startDateStr || d.date > endDateStr) return;

            const loc = d.location;
            if (!locationsMap[loc]) return;

            const name = d.cropName || '';
            const area = d.cultivatedArea || 0;

            if (name.includes('បង្កើនរដូវ') || name.includes('វស្សា')) {
                locationsMap[loc].doubleCrop += area;
            } else if (name.includes('ឡើងទឹក')) {
                locationsMap[loc].floating += area;
            } else if (name.includes('ចម្ការ')) {
                locationsMap[loc].upland += area;
            } else if (name.includes('កណ្តាល')) {
                locationsMap[loc].mediumRice += area;
            } else if (name.includes('ធ្ងន់')) {
                locationsMap[loc].heavyRice += area;
            } else {
                locationsMap[loc].earlyRice += area;
            }

            locationsMap[loc].seedling += d.seedlingArea || 0;
            locationsMap[loc].animal += d.plowingByAnimal || 0;
            locationsMap[loc].machine += d.plowingByMachine || 0;
        });

        Object.keys(locationsMap).forEach(loc => {
            const l = locationsMap[loc];
            l.totalArea = l.earlyRice + l.mediumRice + l.heavyRice + l.upland + l.floating + l.doubleCrop;
        });

        return locationsMap;
    };

    const groupedData = useMemo(() => {
        return categorizeDataRange(cultivationData, currentStartDate, currentEndDate);
    }, [cultivationData, currentStartDate, currentEndDate]);

    const prevYearGroupedData = useMemo(() => {
        return categorizeDataRange(cultivationData, prevStartDate, prevEndDate);
    }, [cultivationData, prevStartDate, prevEndDate]);

    const lastWeekGroupedData = useMemo(() => {
        return categorizeDataRange(cultivationData, currentStartDate, lastWeekEndDate);
    }, [cultivationData, currentStartDate, lastWeekEndDate]);

    const forecastData = useMemo(() => {
        const map = LOCATIONS.reduce((acc, loc) => {
            acc[loc] = 0;
            return acc;
        }, {} as Record<string, number>);

        planningData.forEach((p: any) => {
            // Filter by Rice and ensure Date is within range
            if (p.cropType === CropType.Rice && p.date >= currentStartDate && p.date <= currentEndDate) {
                if (map[p.location] !== undefined) {
                    map[p.location] += p.plannedArea || 0;
                }
            }
        });
        return map;
    }, [planningData, currentStartDate, currentEndDate]);

    const forecastTotal = useMemo(() => {
        return Object.values(forecastData).reduce((acc: number, curr: number) => acc + (Number(curr) || 0), 0);
    }, [forecastData]);

    const prevYearForecastTotal = useMemo(() => {
        return planningData.reduce((acc: number, p: any) => {
             // Filter by Rice and ensure Date is within previous range
             if (p.cropType === CropType.Rice && p.date >= prevStartDate && p.date <= prevEndDate) {
                 return acc + (p.plannedArea || 0);
             }
             return acc;
        }, 0);
    }, [planningData, prevStartDate, prevEndDate]);

    const totals = useMemo<RiceStats>(() => {
        const initial: RiceStats = {
            earlyRice: 0, mediumRice: 0, heavyRice: 0, upland: 0, floating: 0,
            doubleCrop: 0, totalArea: 0, seedling: 0, animal: 0, machine: 0
        };
        return Object.values(groupedData).reduce((acc, curr) => {
            acc.earlyRice += curr.earlyRice;
            acc.mediumRice += curr.mediumRice;
            acc.heavyRice += curr.heavyRice;
            acc.upland += curr.upland;
            acc.floating += curr.floating;
            acc.doubleCrop += curr.doubleCrop;
            acc.totalArea += curr.totalArea;
            acc.seedling += curr.seedling;
            acc.animal += curr.animal;
            acc.machine += curr.machine;
            return acc;
        }, initial);
    }, [groupedData]);

    const lastYearTotals = useMemo<RiceStats>(() => {
        const initial: RiceStats = {
            earlyRice: 0, mediumRice: 0, heavyRice: 0, upland: 0, floating: 0,
            doubleCrop: 0, totalArea: 0, seedling: 0, animal: 0, machine: 0
        };
        return Object.values(prevYearGroupedData).reduce((acc, curr) => {
            acc.earlyRice += curr.earlyRice;
            acc.mediumRice += curr.mediumRice;
            acc.heavyRice += curr.heavyRice;
            acc.upland += curr.upland;
            acc.floating += curr.floating;
            acc.doubleCrop += curr.doubleCrop;
            acc.totalArea += curr.totalArea;
            acc.seedling += curr.seedling;
            acc.animal += curr.animal;
            acc.machine += curr.machine;
            return acc;
        }, initial);
    }, [prevYearGroupedData]);

    const lastWeekTotals = useMemo<RiceStats>(() => {
        const initial: RiceStats = {
            earlyRice: 0, mediumRice: 0, heavyRice: 0, upland: 0, floating: 0,
            doubleCrop: 0, totalArea: 0, seedling: 0, animal: 0, machine: 0
        };
        return Object.values(lastWeekGroupedData).reduce((acc, curr) => {
            acc.earlyRice += curr.earlyRice;
            acc.mediumRice += curr.mediumRice;
            acc.heavyRice += curr.heavyRice;
            acc.upland += curr.upland;
            acc.floating += curr.floating;
            acc.doubleCrop += curr.doubleCrop;
            acc.totalArea += curr.totalArea;
            acc.seedling += curr.seedling;
            acc.animal += curr.animal;
            acc.machine += curr.machine;
            return acc;
        }, initial);
    }, [lastWeekGroupedData]);

    const calculatePercent = (current: number, forecast: number) => {
        if (!forecast || forecast === 0) return 0;
        return (current * 100) / forecast;
    };

    const handleExportPdf = () => {
        const element = reportRef.current;
        if (!element) return;
        
        setIsExporting(true);
        
        setTimeout(() => {
            const opt = {
                margin: [5, 5, 5, 5],
                filename: `របាយការណ៍ដាំដុះស្រូវ_${currentEndDate}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, letterRendering: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
            };
            
            window.html2pdf().set(opt).from(element).save().then(() => {
                setIsExporting(false);
            });
        }, 300);
    };

    const ComparisonCell = ({current, prev, isBold = false, decimals}: {current: number, prev: number, isBold?: boolean, decimals?: number}) => {
        const diff = current - prev;
        const colorClass = diff > 0 ? 'text-green-700' : diff < 0 ? 'text-red-700' : 'text-black';
        const sign = diff > 0 ? '+' : '';
        const val = decimals !== undefined ? diff.toFixed(decimals) : diff.toLocaleString();
        return (
            <td className={`px-1 py-1 border border-gray-300 text-center whitespace-nowrap ${isBold ? 'font-bold' : ''} ${colorClass}`}>
                {sign}{val}
            </td>
        );
    };

    return (
        <div className="space-y-4">
            <style dangerouslySetInnerHTML={{ __html: `
                @font-face {
                    font-family: 'Tacteing';
                    src: local('Tacteing'), local('Khmertacteing');
                }
                .tacteing-symbol {
                    font-family: 'Tacteing', 'Khmertacteing', cursive;
                    font-size: 15px;
                }
                .font-moul {
                    font-family: 'Khmer OS Muol', 'Khmer OS Muol Pali', 'Kantumruy Pro', serif;
                    font-weight: normal;
                }
                @media print {
                    @page { size: landscape; margin: 5mm; }
                    body { -webkit-print-color-adjust: exact; background-color: white !important; }
                    .print-hidden { display: none !important; }
                    .report-table { font-size: 10px !important; }
                }
                .report-table {
                    border-collapse: collapse;
                    width: 100%;
                    font-size: 10.5px;
                    background-color: white;
                }
                .report-table th, .report-table td {
                    border: 1px solid #9ca3af;
                    padding: 4px 2px;
                    color: black;
                    line-height: 1.3;
                }
                .report-table thead th {
                    background-color: #f3f4f6;
                    font-weight: 700;
                    vertical-align: middle;
                }
                .export-container {
                    padding: 10px;
                    background: white;
                }
            `}} />
            
            {!hideFilters && (
                <div className="print-hidden">
                    <PageHeader title="របាយការណ៍ដាំដុះស្រូវសង្ខេប" subtitle="របាយការណ៍បូកសរុបទិន្នន័យការងារដាំដុះស្រូវតាមប្រភេទ" />
                </div>
            )}

            <div className={`bg-white p-4 rounded-xl ${hideFilters ? '' : 'shadow-lg border border-gray-100'} print:shadow-none min-h-screen overflow-x-auto print:overflow-visible`}>
                {/* Filters Section - Redesigned for Beauty & Size */}
                {!hideFilters && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 p-6 bg-white rounded-2xl border border-gray-200 shadow-sm print:hidden">
                    
                    {/* This Year Filter Box */}
                    <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm transition-all hover:shadow-md">
                        <div className="flex items-center space-x-3 text-blue-700">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <CalendarIcon />
                            </div>
                            <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំនេះ</label>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-[10px] text-blue-600 font-bold uppercase ml-1">ចាប់ផ្ដើម</span>
                                <Input label="" type="date" value={localStartDate} onChange={e => setLocalStartDate(e.target.value)} className="!h-12 !text-base border-blue-200 focus:ring-blue-500 rounded-xl shadow-sm" />
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] text-blue-600 font-bold uppercase ml-1">គិតត្រឹម</span>
                                <Input label="" type="date" value={localEndDate} onChange={e => setLocalEndDate(e.target.value)} className="!h-12 !text-base border-blue-200 focus:ring-blue-500 rounded-xl shadow-sm" />
                            </div>
                        </div>
                    </div>
                    
                    {/* Last Year Filter Box */}
                    <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100 shadow-sm transition-all hover:shadow-md">
                        <div className="flex items-center space-x-3 text-orange-700">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <CalendarIcon />
                            </div>
                            <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំមុន</label>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-[10px] text-orange-600 font-bold uppercase ml-1">ចាប់ផ្ដើម</span>
                                <Input label="" type="date" value={localPrevStartDate} onChange={e => setLocalPrevStartDate(e.target.value)} className="!h-12 !text-base border-orange-200 focus:ring-orange-500 rounded-xl shadow-sm" />
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] text-orange-600 font-bold uppercase ml-1">គិតត្រឹម</span>
                                <Input label="" type="date" value={localPrevEndDate} onChange={e => setLocalPrevEndDate(e.target.value)} className="!h-12 !text-base border-orange-200 focus:ring-orange-500 rounded-xl shadow-sm" />
                            </div>
                        </div>
                    </div>

                    {/* Action Button Box */}
                    <div className="lg:col-span-2 flex flex-col justify-end">
                         <Button onClick={handleExportPdf} variant="secondary" className="!w-full !h-[105px] !flex-col !space-y-2 !bg-white !text-red-600 !border-red-200 !rounded-2xl hover:!bg-red-50 hover:!border-red-300 shadow-sm transition-all active:scale-95">
                            <div className="p-3 bg-red-100 rounded-full text-red-600">
                                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                            </div>
                            <span className="font-bold text-sm">ទាញយក PDF</span>
                         </Button>
                    </div>
                </div>
                )}

                <div ref={reportRef} className={`bg-white ${isExporting ? 'export-container' : ''}`}>
                    
                    {/* Header for PDF/Print */}
                    <div className={`${isExporting || forceExportMode ? 'block' : 'hidden'} print:block mb-4`}>
                        <div className="flex flex-col items-center justify-center text-center space-y-0.5 mb-2 text-black">
                            <p className="font-moul text-[16px]">ព្រះរាជាណាចក្រកម្ពុជា</p>
                            <p className="font-moul text-[13px]">ជាតិ សាសនា ព្រះមហាក្សត្រ</p>
                            <div className="flex items-center space-x-1 text-black tacteing-symbol">
                                <span>❃</span><span>❃</span><span>❃</span><span>❃</span><span>❃</span>
                            </div>
                        </div>
                        
                        <div className="flex justify-between items-start w-full">
                            <div className="text-left font-bold text-[14px] leading-tight text-black">
                                <p>មន្ទីរកសិកម្ម រុក្ខាប្រមាញ់ និងនេសាទខេត្តពោធិ៍សាត់</p>
                                <p>ការិយាល័យក្សេត្រសាស្រ្ត និងផលិតភាពកសិកម្ម</p>
                                <div className="flex items-center space-x-1 text-black tacteing-symbol mt-0.5">
                                    <span>❃</span><span>❃</span><span>❃</span><span>❃</span><span>❃</span>
                                </div>
                            </div>
                        </div>

                        <div className="text-center mt-3 mb-3">
                            <h2 className="text-[14px] font-bold uppercase mb-1 text-black leading-tight font-moul">ល្បឿនការងារបង្កបង្កើនផលស្រូវឆ្នាំ {toKhmerNumeral(currentYear)}</h2>
                            <p className="text-[17px] font-medium italic text-black uppercase">
                                គិតត្រឹម{toKhmerDate(currentEndDate)}
                            </p>
                        </div>
                    </div>

                    <div className="w-full">
                        <table className="report-table">
                            <thead className="uppercase">
                                <tr>
                                    <th rowSpan={2} className="w-[30px] text-center">ល.រ</th>
                                    <th rowSpan={2} className="w-[100px] text-left">ស្រុក/ក្រុង</th>
                                    <th rowSpan={2} className="text-center bg-blue-50/30 w-[60px]">ព្យាករណ៍</th>
                                    <th colSpan={3} className="text-center bg-green-50/30">ផ្ទៃដីភ្ជួររាស់ (ហ.ត)</th>
                                    <th rowSpan={2} className="text-center bg-purple-50/30 w-[60px]">ផ្ទៃសាប<br/>(ហ.ត)</th>
                                    <th colSpan={7} className="text-center bg-blue-50/20">ផ្ទៃដីព្រោះ ស្ទូង និងបុកដាំ (ហ.ត)</th>
                                    <th rowSpan={2} className="text-center bg-yellow-50/30 w-[55px]">ភាគរយ<br/>%</th>
                                    <th rowSpan={2} className="text-center bg-orange-50/30 w-[60px]">តួរលេខ<br/>ឆ្នាំមុន</th>
                                </tr>
                                <tr>
                                    <th className="text-center font-normal w-[50px]">គោ-ក្របី</th>
                                    <th className="text-center font-normal w-[50px]">គ្រឿងយន្ត</th>
                                    <th className="text-center font-bold w-[50px]">សរុប</th>
                                                                        
                                    <th className="text-center font-normal w-[50px]">ស្រាល</th>
                                    <th className="text-center font-normal w-[50px]">កណ្តាល</th>
                                    <th className="text-center font-normal w-[50px]">ធ្ងន់</th>
                                    <th className="text-center font-normal w-[50px]">ចម្ការ</th>
                                    <th className="text-center font-normal w-[50px]">ឡើងទឹក</th>
                                    <th className="text-center font-normal w-[50px]">បង្កើនរដូវ</th>
                                    <th className="text-center font-bold bg-blue-100/30 w-[50px]">សរុប</th>
                                </tr>
                            </thead>
                            <tbody>
                                {LOCATIONS.map((loc, i) => (
                                    <tr key={loc} className="hover:bg-gray-50 transition-colors">
                                        <td className="text-center">{toKhmerNumeral(i + 1)}</td>
                                        <td className="text-left font-medium">{loc}</td>
                                        <td className="text-center font-semibold bg-blue-50/5">{forecastData[loc].toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].animal || 0).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].machine || 0).toLocaleString()}</td>
                                        <td className="text-center font-bold bg-green-50/5">{(groupedData[loc].animal + groupedData[loc].machine).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].seedling || 0).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].earlyRice || 0).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].mediumRice || 0).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].heavyRice || 0).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].upland || 0).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].floating || 0).toLocaleString()}</td>
                                        <td className="text-center">{(groupedData[loc].doubleCrop || 0).toLocaleString()}</td>
                                        <td className="text-center font-bold bg-blue-50/10">{(groupedData[loc].totalArea || 0).toLocaleString()}</td>
                                        <td className="text-center font-bold text-blue-800 bg-yellow-50/10">
                                            {calculatePercent(groupedData[loc].totalArea, forecastData[loc]).toFixed(2)}%
                                        </td>
                                        <td className="text-center font-medium text-gray-600 bg-orange-50/10">{(prevYearGroupedData[loc].totalArea || 0).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="font-bold border-t-2 border-gray-400 bg-gray-50">
                                <tr className="bg-gray-100">
                                    <td colSpan={2} className="px-2 py-2 text-right uppercase text-blue-900">សរុប៖</td>
                                    <td className="text-center bg-blue-100/30">{forecastTotal.toLocaleString()}</td>
                                    <td className="text-center">{totals.animal.toLocaleString()}</td>
                                    <td className="text-center">{totals.machine.toLocaleString()}</td>
                                    <td className="text-center font-bold bg-green-100/30">{(totals.animal + totals.machine).toLocaleString()}</td>
                                    <td className="text-center font-bold">{totals.seedling.toLocaleString()}</td>
                                    <td className="text-center">{totals.earlyRice.toLocaleString()}</td>
                                    <td className="text-center">{totals.mediumRice.toLocaleString()}</td>
                                    <td className="text-center">{totals.heavyRice.toLocaleString()}</td>
                                    <td className="text-center">{totals.upland.toLocaleString()}</td>
                                    <td className="text-center">{totals.floating.toLocaleString()}</td>
                                    <td className="text-center">{totals.doubleCrop.toLocaleString()}</td>
                                    <td className="text-center font-bold bg-blue-100/40">{totals.totalArea.toLocaleString()}</td>
                                    <td className="text-center bg-yellow-100">
                                        {calculatePercent(totals.totalArea, forecastTotal).toFixed(2)}%
                                    </td>
                                    <td className="text-center bg-orange-100/40">{lastYearTotals.totalArea.toLocaleString()}</td>
                                </tr>
                                
                                <tr className="italic font-normal text-[10px] bg-white text-gray-600 border-t border-gray-200">
                                    <td colSpan={2} className="px-2 py-1.5 text-right uppercase">សប្តាហ៍មុន៖</td>
                                    <td className="text-center">-</td>
                                    <td className="text-center">{lastWeekTotals.animal.toLocaleString()}</td>
                                    <td className="text-center">{lastWeekTotals.machine.toLocaleString()}</td>
                                    <td className="text-center font-bold">{(lastWeekTotals.animal + lastWeekTotals.machine).toLocaleString()}</td>
                                    <td className="text-center font-bold">{lastWeekTotals.seedling.toLocaleString()}</td>
                                    <td className="text-center">{lastWeekTotals.earlyRice.toLocaleString()}</td>
                                    <td className="text-center">{lastWeekTotals.mediumRice.toLocaleString()}</td>
                                    <td className="text-center">{lastWeekTotals.heavyRice.toLocaleString()}</td>
                                    <td className="text-center">{lastWeekTotals.upland.toLocaleString()}</td>
                                    <td className="text-center">{lastWeekTotals.floating.toLocaleString()}</td>
                                    <td className="text-center">{lastWeekTotals.doubleCrop.toLocaleString()}</td>
                                    <td className="text-center font-bold">{lastWeekTotals.totalArea.toLocaleString()}</td>
                                    <td className="text-center">
                                        {calculatePercent(lastWeekTotals.totalArea, forecastTotal).toFixed(2)}%
                                    </td>
                                    <td className="text-center">-</td>
                                </tr>
                                <tr className="italic font-normal text-[10px] bg-white text-gray-600 border-t border-gray-200">
                                    <td colSpan={2} className="px-2 py-1.5 text-right uppercase">ឆ្នាំមុន៖</td>
                                    <td className="text-center">{prevYearForecastTotal.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.animal.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.machine.toLocaleString()}</td>
                                    <td className="text-center font-bold">{(lastYearTotals.animal + lastYearTotals.machine).toLocaleString()}</td>
                                    <td className="text-center font-bold">{lastYearTotals.seedling.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.earlyRice.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.mediumRice.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.heavyRice.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.upland.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.floating.toLocaleString()}</td>
                                    <td className="text-center">{lastYearTotals.doubleCrop.toLocaleString()}</td>
                                    <td className="text-center font-bold">{lastYearTotals.totalArea.toLocaleString()}</td>
                                    <td className="text-center">
                                        {calculatePercent(lastYearTotals.totalArea, prevYearForecastTotal).toFixed(2)}%
                                    </td>
                                    <td className="text-center">-</td>
                                </tr>
                                <tr className="bg-green-50/30">
                                    <td colSpan={2} className="px-2 py-1.5 text-right uppercase text-green-900">ប្រៀបធៀបឆ្នាំមុន៖</td>
                                    <ComparisonCell current={forecastTotal} prev={prevYearForecastTotal} isBold />
                                    <ComparisonCell current={totals.animal} prev={lastYearTotals.animal} isBold />
                                    <ComparisonCell current={totals.machine} prev={lastYearTotals.machine} isBold />
                                    <ComparisonCell current={totals.animal + totals.machine} prev={lastYearTotals.animal + lastYearTotals.machine} isBold />
                                    <ComparisonCell current={totals.seedling} prev={lastYearTotals.seedling} isBold />
                                    <ComparisonCell current={totals.earlyRice} prev={lastYearTotals.earlyRice} isBold />
                                    <ComparisonCell current={totals.mediumRice} prev={lastYearTotals.mediumRice} isBold />
                                    <ComparisonCell current={totals.heavyRice} prev={lastYearTotals.heavyRice} isBold />
                                    <ComparisonCell current={totals.upland} prev={lastYearTotals.upland} isBold />
                                    <ComparisonCell current={totals.floating} prev={lastYearTotals.floating} isBold />
                                    <ComparisonCell current={totals.doubleCrop} prev={lastYearTotals.doubleCrop} isBold />
                                    <ComparisonCell current={totals.totalArea} prev={lastYearTotals.totalArea} isBold />
                                    <ComparisonCell current={calculatePercent(totals.totalArea, forecastTotal)} prev={calculatePercent(lastYearTotals.totalArea, prevYearForecastTotal)} isBold decimals={2} />
                                    <td className="text-center bg-gray-100">-</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Footer / Signatures */}
                    <div className={`${isExporting || forceExportMode ? 'flex' : 'hidden'} print:flex justify-between mt-8 text-center items-start px-4 leading-tight text-black`}>
                        <div className="w-1/3 space-y-1">
                            <p className="font-bold text-[14px]">បញ្ជាក់</p>
                            <p className="font-medium text-[12px]">ថ្ងៃ................ខែ...............ឆ្នាំ...................ព.ស {toKhmerNumeral(256)}....</p>
                            <p className="font-medium text-[12px]">ធ្វើនៅពោធិ៍សាត់, ថ្ងៃទី..........ខែ...........ឆ្នាំ{toKhmerNumeral(202)}....</p>
                            <p className="font-moul text-[12px] mt-2 uppercase">អភិបាលនៃគណៈអភិបាលខេត្ត</p>
                            <div className="h-16"></div>
                        </div>
                        
                        <div className="w-1/3 space-y-1">
                            <p className="font-bold text-[14px]">បានឃើញ និង ឯកភាព</p>
                            <p className="font-medium text-[12px]">ថ្ងៃ................ខែ..............ឆ្នាំ.................ព.ស {toKhmerNumeral(256)}....</p>
                            <p className="font-medium text-[12px]">ធ្វើនៅពោធិ៍សាត់, ថ្ងៃទី............ខែ............ឆ្នាំ{toKhmerNumeral(202)}....</p>
                            <p className="font-moul text-[12px] mt-2 uppercase">ប្រធានមន្ទីរកសិកម្ម រុក្ខាប្រមាញ់ និងនេសាទខេត្ត</p>
                            <div className="h-16"></div>
                        </div>
                        
                        <div className="w-1/3 space-y-1">
                            <p className="font-medium text-[12px]">ថ្ងៃ...............ខែ..............ឆ្នាំ..................ព.ស {toKhmerNumeral(256)}..</p>
                            <p className="font-medium text-[12px] italic mb-0.5">ធ្វើនៅពោធិ៍សាត់, {toKhmerDate(today.toISOString().split('T')[0])}</p>
                            <p className="font-moul text-[12px] mt-2 leading-tight uppercase">ប្រធានការិយាល័យក្សេត្រសាស្រ្តនិងផលិតភាពកសិកម្ម</p>
                            <div className="h-16"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Page8CultivationReport;
