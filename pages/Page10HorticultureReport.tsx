
import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../context/DataContext';
import { LOCATIONS, CropType } from '../types';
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

// Interface for metrics within each crop group
interface CropMetrics {
    plan: number;
    actual: number;
    production: number;
}

// Interface for Horticulture statistics per location
interface LocationStats {
    allVegetables: CropMetrics;
    watermelon: CropMetrics;
    chili: CropMetrics;
    pumpkin: CropMetrics;
    pineapple: CropMetrics;
    sweetPotato: CropMetrics;
    whiteCorn: CropMetrics;
    taro: CropMetrics;
    ginger: CropMetrics;
    sago: CropMetrics;
    turmeric: CropMetrics;
    total: CropMetrics;
}

const createEmptyMetrics = (): CropMetrics => ({ plan: 0, actual: 0, production: 0 });

// Function to convert Latin numerals to Khmer numerals
const toKhmerNumeralFixed = (num: number | string) => {
    const khmerNumerals = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
    return num.toString().split('').map(char => {
        const digit = parseInt(char);
        return isNaN(digit) ? char : khmerNumerals[digit];
    }).join('');
};

// Function to format date in Khmer
const toKhmerDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const months = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
    const day = toKhmerNumeralFixed(date.getDate());
    const year = toKhmerNumeralFixed(date.getFullYear());
    return `ថ្ងៃទី ${day} ខែ${months[date.getMonth()]} ឆ្នាំ${year}`;
};

const CalendarIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
    </svg>
);

const Page10HorticultureReport = ({ 
    customStartDate, 
    customEndDate, 
    customPrevStartDate, 
    customPrevEndDate, 
    hideFilters = false, 
    forceExportMode = false 
}: ReportProps = {}) => {
    const { cultivationData, planningData, harvestData } = useData();
    const reportRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    
    const today = new Date();
    const currentYear = today.getFullYear();
    
    const [localStartDate, setLocalStartDate] = useState(`${currentYear}-01-01`);
    const [localEndDate, setLocalEndDate] = useState(today.toISOString().split('T')[0]);
    
    // Previous Year state for comparison
    const [localPrevStartDate, setLocalPrevStartDate] = useState(`${currentYear - 1}-01-01`);
    const [localPrevEndDate, setLocalPrevEndDate] = useState(new Date(currentYear - 1, today.getMonth(), today.getDate()).toISOString().split('T')[0]);

    const currentStartDate = customStartDate || localStartDate;
    const currentEndDate = customEndDate || localEndDate;
    const prevStartDate = customPrevStartDate || localPrevStartDate;
    const prevEndDate = customPrevEndDate || localPrevEndDate;

    // Calculate Last Week Date
    const lastWeekEndDate = useMemo(() => {
        const date = new Date(currentEndDate);
        date.setDate(date.getDate() - 7);
        return date.toISOString().split('T')[0];
    }, [currentEndDate]);

    // Helper to identify specific crop key
    const getCropKey = (name: string): keyof LocationStats | null => {
        const n = name || '';
        if (n.includes('បន្លែ')) return 'allVegetables';
        if (n.includes('ឪឡឹក') || n.includes('ឳឡឹក')) return 'watermelon';
        if (n.includes('ម្ទេស')) return 'chili';
        if (n.includes('ល្ពៅ')) return 'pumpkin';
        if (n.includes('ម្នាស់')) return 'pineapple';
        if (n.includes('ដំឡូងជ្វា')) return 'sweetPotato';
        if (n.includes('ពោតស')) return 'whiteCorn';
        if (n.includes('ត្រាវ')) return 'taro';
        if (n.includes('ខ្ញី')) return 'ginger';
        if (n.includes('សាគូ')) return 'sago';
        if (n.includes('រមៀត')) return 'turmeric';
        return null;
    };

    // Generic aggregation function for any range
    const aggregateHorticulture = (start: string, end: string): Record<string, LocationStats> => {
        const s = new Date(start);
        const e = new Date(end);
        const yearStr = e.getFullYear().toString();

        const stats = LOCATIONS.reduce((acc, loc) => {
            acc[loc] = { 
                allVegetables: createEmptyMetrics(), watermelon: createEmptyMetrics(), chili: createEmptyMetrics(), 
                pumpkin: createEmptyMetrics(), pineapple: createEmptyMetrics(), sweetPotato: createEmptyMetrics(),
                whiteCorn: createEmptyMetrics(), taro: createEmptyMetrics(), ginger: createEmptyMetrics(), 
                sago: createEmptyMetrics(), turmeric: createEmptyMetrics(), total: createEmptyMetrics()
            };
            return acc;
        }, {} as Record<string, LocationStats>);

        // Plan
        planningData.forEach((p: any) => {
            const pYear = p.date ? new Date(p.date).getFullYear().toString() : '';
            if (p.cropType === CropType.Horticulture && pYear === yearStr) {
                const loc = p.location;
                if (!stats[loc]) return;
                const area = p.plannedArea || 0;
                const key = getCropKey(p.cropName);
                if (key) stats[loc][key].plan += area;
                stats[loc].total.plan += area;
            }
        });

        // Actual (Cultivation)
        cultivationData.forEach((d: any) => {
            if (d.cropType !== CropType.Horticulture) return;
            const entryDate = new Date(d.date);
            if (entryDate < s || entryDate > e) return;
            const loc = d.location;
            if (!stats[loc]) return;
            const area = d.cultivatedArea || 0;
            const key = getCropKey(d.cropName);
            if (key) stats[loc][key].actual += area;
            stats[loc].total.actual += area;
        });

        // Production (Harvest)
        harvestData.forEach((h: any) => {
            if (h.cropType !== CropType.Horticulture) return;
            const entryDate = new Date(h.date);
            if (entryDate < s || entryDate > e) return;
            const loc = h.location;
            if (!stats[loc]) return;
            const production = (h.harvestedArea || 0) * (h.yield || 0);
            const key = getCropKey(h.cropName);
            if (key) stats[loc][key].production += production;
            stats[loc].total.production += production;
        });

        return stats;
    };

    const groupedData = useMemo(() => aggregateHorticulture(currentStartDate, currentEndDate), [cultivationData, planningData, harvestData, currentStartDate, currentEndDate]);
    const lastWeekGroupedData = useMemo(() => aggregateHorticulture(currentStartDate, lastWeekEndDate), [cultivationData, planningData, harvestData, currentStartDate, lastWeekEndDate]);
    const lastYearGroupedData = useMemo(() => aggregateHorticulture(prevStartDate, prevEndDate), [cultivationData, planningData, harvestData, prevStartDate, prevEndDate]);

    const calculateTotals = (data: Record<string, LocationStats>) => {
        const result: LocationStats = {
            allVegetables: createEmptyMetrics(), watermelon: createEmptyMetrics(), chili: createEmptyMetrics(),
            pumpkin: createEmptyMetrics(), pineapple: createEmptyMetrics(), sweetPotato: createEmptyMetrics(),
            whiteCorn: createEmptyMetrics(), taro: createEmptyMetrics(), ginger: createEmptyMetrics(),
            sago: createEmptyMetrics(), turmeric: createEmptyMetrics(), total: createEmptyMetrics()
        };
        Object.values(data).forEach(locData => {
            (Object.keys(result) as Array<keyof LocationStats>).forEach(key => {
                result[key].plan += locData[key].plan;
                result[key].actual += locData[key].actual;
                result[key].production += locData[key].production;
            });
        });
        return result;
    };

    const totals = useMemo(() => calculateTotals(groupedData), [groupedData]);
    const lastWeekTotals = useMemo(() => calculateTotals(lastWeekGroupedData), [lastWeekGroupedData]);
    const lastYearTotals = useMemo(() => calculateTotals(lastYearGroupedData), [lastYearGroupedData]);

    const handleExportPdf = () => {
        const element = reportRef.current;
        if (!element) return;
        setIsExporting(true);
        setTimeout(() => {
            const opt = {
                margin: [5, 5, 5, 5],
                filename: `របាយការណ៍សាកវប្បកម្ម_${currentEndDate}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, letterRendering: true },
                jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' }
            };
            window.html2pdf().set(opt).from(element).save().then(() => setIsExporting(false));
        }, 300);
    };

    const MetricGroupCells = ({ metrics, isTotalGroup = false, textColor = '' }: { metrics: CropMetrics, isTotalGroup?: boolean, textColor?: string }) => (
        <>
            <td className={`text-center w-[52px] ${isTotalGroup ? 'bg-blue-50/20 font-bold' : ''} ${textColor}`}>{metrics.plan.toLocaleString()}</td>
            <td className={`text-center w-[52px] ${isTotalGroup ? 'bg-green-50/20 font-bold' : ''} ${textColor}`}>{metrics.actual.toLocaleString()}</td>
            <td className={`text-center w-[58px] ${isTotalGroup ? 'bg-orange-50/20 font-bold' : ''} ${textColor}`}>{metrics.production.toLocaleString()}</td>
        </>
    );

    const ComparisonCells = ({ current, prev, isTotalGroup = false }: { current: CropMetrics, prev: CropMetrics, isTotalGroup?: boolean }) => {
        const getDiff = (c: number, p: number) => {
            const diff = c - p;
            const sign = diff > 0 ? '+' : '';
            const color = diff > 0 ? 'text-green-700' : diff < 0 ? 'text-red-700' : 'text-black';
            return { text: `${sign}${diff.toLocaleString()}`, color };
        };

        const planDiff = getDiff(current.plan, prev.plan);
        const actualDiff = getDiff(current.actual, prev.actual);
        const prodDiff = getDiff(current.production, prev.production);

        return (
            <>
                <td className={`text-center font-bold ${planDiff.color} ${isTotalGroup ? 'bg-blue-50/20' : ''}`}>{planDiff.text}</td>
                <td className={`text-center font-bold ${actualDiff.color} ${isTotalGroup ? 'bg-green-50/20' : ''}`}>{actualDiff.text}</td>
                <td className={`text-center font-bold ${prodDiff.color} ${isTotalGroup ? 'bg-orange-50/20' : ''}`}>{prodDiff.text}</td>
            </>
        );
    };

    const MetricGroupHeader = ({ label, isBlue = false }: { label: string, isBlue?: boolean }) => (
        <th colSpan={3} className={`text-center ${isBlue ? 'bg-blue-100/40 font-bold text-blue-900 px-1 py-1.5' : 'font-normal px-1 py-1.5'}`}>
            {label}
        </th>
    );

    const SubHeaderRow = ({ count }: { count: number }) => (
        <>
            {Array.from({ length: count }).map((_, i) => (
                <React.Fragment key={i}>
                    <th className="text-center font-bold p-0 border border-gray-500">
                        <div className="th-rotated-wrapper">
                            <span className="rotated-text">ផែនការ (ហ.ត)</span>
                        </div>
                    </th>
                    <th className="text-center font-bold p-0 border border-gray-500">
                        <div className="th-rotated-wrapper">
                            <span className="rotated-text">អនុវត្ត (ហ.ត)</span>
                        </div>
                    </th>
                    <th className="text-center font-bold p-0 border border-gray-500">
                        <div className="th-rotated-wrapper">
                            <span className="rotated-text">បរិមាណផល<br/>(តោន)</span>
                        </div>
                    </th>
                </React.Fragment>
            ))}
        </>
    );

    interface TableConfig {
        title: string;
        columns: { label: string; key: keyof LocationStats; isBlue?: boolean }[];
        showPercentage?: boolean;
    }

    const RenderTable = ({ config }: { config: TableConfig }) => (
        <div className="w-full">
            <h3 className="font-moul text-[18px] mb-4 text-blue-800 uppercase underline decoration-blue-200 underline-offset-4">{config.title}</h3>
            <table className="report-table">
                <thead className="uppercase">
                    <tr>
                        <th rowSpan={2} className="w-[45px] text-center">ល.រ</th>
                        <th rowSpan={2} className="w-[130px] text-left px-3">ស្រុក/ក្រុង</th>
                        {config.columns.map((col, idx) => (
                            <MetricGroupHeader key={idx} label={col.label} isBlue={col.isBlue} />
                        ))}
                        {config.showPercentage && (
                            <th rowSpan={2} className="w-[75px] text-center bg-yellow-100/40 font-bold">ភាគរយ<br/>(%)</th>
                        )}
                    </tr>
                    <tr>
                        <SubHeaderRow count={config.columns.length} />
                    </tr>
                </thead>
                <tbody>
                    {LOCATIONS.map((loc, i) => {
                        const locData = groupedData[loc];
                        const percentage = locData.total.plan > 0 
                            ? (locData.total.actual * 100) / locData.total.plan 
                            : 0;
                        
                        return (
                            <tr key={loc} className="hover:bg-gray-50 transition-colors">
                                <td className="text-center font-medium">{toKhmerNumeralFixed(i + 1)}</td>
                                <td className="text-left px-3 font-bold">{loc}</td>
                                {config.columns.map((col, idx) => (
                                    <MetricGroupCells key={idx} metrics={locData[col.key]} isTotalGroup={col.isBlue} />
                                ))}
                                {config.showPercentage && (
                                    <td className="text-center font-bold text-blue-800 bg-yellow-50/20">
                                        {percentage.toFixed(2)}%
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
                <tfoot className="font-bold border-t-2 border-gray-400">
                    <tr className="bg-gray-100">
                        <td colSpan={2} className="px-3 py-2 text-right uppercase text-blue-900 text-[15px]">សរុប៖</td>
                        {config.columns.map((col, idx) => (
                            <MetricGroupCells key={idx} metrics={totals[col.key]} isTotalGroup={col.isBlue} />
                        ))}
                        {config.showPercentage && (
                            <td className="text-center font-bold text-blue-900 bg-yellow-100/60 text-[15px]">
                                {totals.total.plan > 0 ? ((totals.total.actual * 100) / totals.total.plan).toFixed(2) : '0.00'}%
                            </td>
                        )}
                    </tr>
                    <tr className="bg-white text-gray-500 italic">
                        <td colSpan={2} className="px-3 py-1.5 text-right uppercase text-[12.5px]">តួរលេខសប្តាហ៍មុន៖</td>
                        {config.columns.map((col, idx) => (
                            <MetricGroupCells key={idx} metrics={lastWeekTotals[col.key]} isTotalGroup={col.isBlue} textColor="text-gray-500" />
                        ))}
                        {config.showPercentage && (
                            <td className="text-center text-[12.5px] bg-yellow-50/10">
                                {lastWeekTotals.total.plan > 0 ? ((lastWeekTotals.total.actual * 100) / lastWeekTotals.total.plan).toFixed(2) : '0.00'}%
                            </td>
                        )}
                    </tr>
                    <tr className="bg-white text-gray-700">
                        <td colSpan={2} className="px-3 py-1.5 text-right uppercase text-[13.5px]">តួរលេខឆ្នាំមុន៖</td>
                        {config.columns.map((col, idx) => (
                            <MetricGroupCells key={idx} metrics={lastYearTotals[col.key]} isTotalGroup={col.isBlue} textColor="text-gray-700" />
                        ))}
                        {config.showPercentage && (
                            <td className="text-center text-[13.5px] bg-yellow-50/10">
                                {lastYearTotals.total.plan > 0 ? ((lastYearTotals.total.actual * 100) / lastYearTotals.total.plan).toFixed(2) : '0.00'}%
                            </td>
                        )}
                    </tr>
                    <tr className="bg-green-50/30">
                        <td colSpan={2} className="px-3 py-2 text-right uppercase text-green-900 text-[14.5px]">ប្រៀបធៀបឆ្នាំមុន៖</td>
                        {config.columns.map((col, idx) => (
                            <ComparisonCells key={idx} current={totals[col.key]} prev={lastYearTotals[col.key]} isTotalGroup={col.isBlue} />
                        ))}
                        {config.showPercentage && (
                            <td className="text-center bg-yellow-100/20 text-gray-400">-</td>
                        )}
                    </tr>
                </tfoot>
            </table>
        </div>
    );

    const OfficialHeader = () => (
        <div className="mb-6 text-center text-black">
            <p className="font-moul text-[20px] uppercase">ព្រះរាជាណាចក្រកម្ពុជា</p>
            <p className="font-moul text-[16px]">ជាតិ សាសនា ព្រះមហាក្សត្រ</p>
            <div className="tacteing-symbol my-2 text-[18px]">❃❃❃❃❃</div>
            <div className="text-left font-bold text-[22px] mt-4 leading-tight">
                <p>មន្ទីរកសិកម្ម រុក្ខាប្រមាញ់ និងនេសាទខេត្តពោធិ៍សាត់</p>
                <p>ការិយាល័យក្សេត្រសាស្រ្ត និងផលិតភាពកសិកម្ម</p>
                <p className="tacteing-symbol my-2 text-[14px]">❃❃❃❃❃</p>
            </div>
            <h2 className="text-[20px] font-bold uppercase mt-6 mb-2 font-moul">ល្បឿនការងារបង្កបង្កើនផលដំណាំរដូវវស្សាឆ្នាំ {toKhmerNumeralFixed(currentYear)}</h2>
            <p className="text-[22px] font-medium italic">ដំណាំរួមផ្សំ និងសាកវប្បកម្មគ្រួសារកសិករ</p>
            <p className="text-[22px] font-medium italic">គិតត្រឹម{toKhmerDate(currentEndDate)}</p>
        </div>
    );

    const table1Config: TableConfig = {
        title: "តារាងទី១",
        columns: [
            { label: 'បន្លែគ្រប់មុខ', key: 'allVegetables' },
            { label: 'ឪឡឹក', key: 'watermelon' },
            { label: 'ម្ទេសគ្រប់ប្រភេទ', key: 'chili' },
            { label: 'ល្ពៅ', key: 'pumpkin' },
            { label: 'ម្នាស់', key: 'pineapple' },
            { label: 'ដំឡូងជ្វា', key: 'sweetPotato' },
        ]
    };

    const table2Config: TableConfig = {
        title: "តារាងទី២",
        columns: [
            { label: 'ពោតស', key: 'whiteCorn' },
            { label: 'ត្រាវ', key: 'taro' },
            { label: 'ខ្ញី', key: 'ginger' },
            { label: 'សាគូ', key: 'sago' },
            { label: 'រមៀត', key: 'turmeric' },
            { label: 'សរុបរួម', key: 'total', isBlue: true },
        ],
        showPercentage: true
    };

    return (
        <div className="space-y-4">
            <style dangerouslySetInnerHTML={{ __html: `
                .tacteing-symbol { font-family: 'Tacteing', 'Khmertacteing', cursive; }
                .font-moul { font-family: 'Khmer OS Muol', 'Khmer OS Muol Pali', 'Kantumruy Pro', serif; }
                .report-table { border-collapse: collapse; width: 100%; font-size: 14.5px; background-color: white; }
                .report-table th, .report-table td { border: 1.5px solid #5f6a6b; padding: 4px 3px; color: black; line-height: 1.4; }
                .report-table thead th { background-color: #f8fafc; font-weight: 700; vertical-align: middle; }
                
                /* Rotated Text Styling for PDF Compatibility */
                .th-rotated-wrapper {
                    height: 90px;
                    position: relative;
                    width: 100%;
                }
                .rotated-text {
                    transform: rotate(-90deg);
                    transform-origin: center center;
                    white-space: nowrap;
                    display: block;
                    width: 80px; 
                    text-align: center;
                    position: absolute;
                    bottom: 35px; /* Adjust to ensure text starts from bottom */
                    left: 50%;
                    margin-left: -40px; /* Center based on fixed width */
                    font-size: 13px;
                    font-weight: 700;
                    line-height: 1;
                }

                .vertical-align-bottom {
                    vertical-align: bottom;
                }
                .page-container {
                    background: white;
                    padding: 20px;
                }
                @media print {
                    .print-hidden { display: none !important; }
                    .html2pdf__page-break { page-break-after: always; display: block; height: 0; }
                    .page-container { padding: 0; }
                    .report-table { font-size: 15px; }
                    .rotated-text { font-size: 11px; bottom: 35px; }
                }
                .html2pdf__page-break { page-break-after: always; }
            `}} />
            
            {!hideFilters && (
                <div className="print-hidden">
                    <PageHeader title="របាយការណ៍ដាំដុះដំណាំសាកវប្បកម្ម" subtitle="របាយការណ៍បូកសរុបទិន្នន័យផែនការ អនុវត្ត និងបរិមាណផល តាមប្រភេទដំណាំ" />
                </div>
            )}

            <div className={`bg-white p-4 rounded-xl ${hideFilters ? '' : 'shadow-lg border border-gray-100'} overflow-x-auto`}>
                {/* Date Filters */}
                {!hideFilters && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 p-6 bg-white rounded-2xl border border-gray-200 shadow-sm print:hidden">
                    
                    {/* Current Year Filters */}
                    <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                        <div className="flex items-center space-x-3 text-blue-700">
                            <div className="p-2 bg-blue-100 rounded-lg"><CalendarIcon /></div>
                            <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំនេះ</label>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="ចាប់ពីថ្ងៃ" type="date" value={localStartDate} onChange={e => setLocalStartDate(e.target.value)} />
                            <Input label="គិតត្រឹមថ្ងៃ" type="date" value={localEndDate} onChange={e => setLocalEndDate(e.target.value)} />
                        </div>
                    </div>

                    {/* Previous Year Filters */}
                    <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
                        <div className="flex items-center space-x-3 text-orange-700">
                            <div className="p-2 bg-orange-100 rounded-lg"><CalendarIcon /></div>
                            <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំមុន</label>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="ចាប់ពីថ្ងៃ" type="date" value={localPrevStartDate} onChange={e => setLocalPrevStartDate(e.target.value)} />
                            <Input label="គិតត្រឹមថ្ងៃ" type="date" value={localPrevEndDate} onChange={e => setLocalPrevEndDate(e.target.value)} />
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="lg:col-span-2 flex flex-col justify-end">
                        <Button onClick={handleExportPdf} variant="secondary" className="!w-full !h-[105px] !flex-col !space-y-2 !bg-white !text-red-600 !border-red-200 !rounded-2xl shadow-sm transition-all active:scale-95">
                            <div className="p-2 bg-red-100 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
                            <span className="font-bold text-xs uppercase">ទាញយក PDF</span>
                        </Button>
                    </div>
                </div>
                )}

                <div ref={reportRef} className="page-container min-w-[1300px]">
                    {/* Page 1 */}
                    <div className="mb-10">
                        <div className={`${isExporting || forceExportMode ? 'block' : 'hidden'} print:block`}>
                            <OfficialHeader />
                        </div>
                        <RenderTable config={table1Config} />
                    </div>

                    {/* Page Break for Export/Print */}
                    <div className="html2pdf__page-break"></div>

                    {/* Page 2 */}
                    <div className="mt-10">
                        <div className={`${isExporting || forceExportMode ? 'block' : 'hidden'} print:block`}>
                            <OfficialHeader />
                        </div>
                        <RenderTable config={table2Config} />
                        
                        {/* Footer for Export - Only at end of second page */}
                        <div className={`${isExporting || forceExportMode ? 'flex' : 'hidden'} print:flex justify-between mt-12 text-center text-black px-10`}>
                            <div className="w-1/3 space-y-1">
                                <p className="italic text-[22px]">បញ្ជាក់</p>
                                <p className="italic text-[20px]">ថ្ងៃ....................ខែ................ឆ្នាំ.............ស័ក ព.ស ២៥៦...</p>
                                <p className="italic text-[20px]">ពោធិ៍សាត់,ថ្ងៃទី............ខែ..........ឆ្នាំ២០២..</p>
                                <p className="font-bold mt-2 text-[15px] uppercase font-moul">អភិបាលនៃគណៈអភិបាលខេត្ត</p>
                                <div className="h-20"></div>
                            </div>
                            <div className="w-1/3 space-y-1">
                                <p className="italic text-[22px]">បានឃើញ និងឯកភាព</p>
                                <p className="italic text-[20px]">ថ្ងៃ....................ខែ................ឆ្នាំ.............ស័ក ព.ស ២៥៦...</p>
                                <p className="italic text-[20px]">ពោធិ៍សាត់,ថ្ងៃទី............ខែ..........ឆ្នាំ២០២..</p>
                                <p className="font-bold mt-2 text-[15px] uppercase font-moul">ប្រធានមន្ទីរកសិកម្ម រុក្ខាប្រមាញ់ និងនេសាទខេត្ត</p>
                                <div className="h-20"></div>
                            </div>
                            <div className="w-1/3 space-y-1 text-[13px]">
                                <p className="italic text-[20px]">ថ្ងៃ....................ខែ................ឆ្នាំ.............ស័ក ព.ស ២៥៦...</p>
                                <p className="italic text-[20px]">ពោធិ៍សាត់, {toKhmerDate(today.toISOString().split('T')[0])}</p>
                                <p className="font-bold mt-2 text-[15px] uppercase font-moul">ប្រធានការិយាល័យក្សេត្រសាស្រ្ត និងផលិតភាពកសិកម្ម</p>
                                <div className="h-20"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Page10HorticultureReport;
