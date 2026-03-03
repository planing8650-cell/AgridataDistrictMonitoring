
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

// Interface for Rice Harvest statistics including Damage/Restore
interface RiceHarvestStats {
    // Flowering
    earlyRiceFlowering: number;
    mediumRiceFlowering: number;
    heavyRiceFlowering: number;
    uplandFlowering: number;
    floatingFlowering: number;
    doubleCropFlowering: number;
    totalFloweringArea: number;

    // Ripening
    earlyRiceRipening: number;
    mediumRiceRipening: number;
    heavyRiceRipening: number;
    uplandRipening: number;
    floatingRipening: number;
    doubleCropRipening: number;
    totalRipeningArea: number;

    // Harvesting Breakdown
    earlyRiceHarvested: number;
    mediumRiceHarvested: number;
    heavyRiceHarvested: number;
    uplandHarvested: number;
    floatingHarvested: number;
    doubleCropHarvested: number;
    totalHarvestedBreakdown: number;
    
    // Production for Yield Calculation
    totalProduction: number; // accumulated (area * yield)

    damagedArea: number; 
    restoredArea: number; 
}

const toKhmerNumeral = (num: number | string) => {
    if (num === undefined || num === null || isNaN(Number(num))) return '០';
    const khmerNumerals = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
    return num.toString().split('').map(digit => {
        if (digit === '.') return '.';
        const d = parseInt(digit);
        return d >= 0 && d <= 9 ? khmerNumerals[d] : digit;
    }).join('');
};

const toKhmerDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const months = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
    const day = toKhmerNumeral(date.getDate());
    const year = toKhmerNumeral(date.getFullYear());
    return `ថ្ងៃទី ${day} ខែ${months[date.getMonth()]} ឆ្នាំ${year}`;
};

const CalendarIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
    </svg>
);

const Page17DryRiceHarvestReport = ({ 
    customStartDate, 
    customEndDate, 
    customPrevStartDate, 
    customPrevEndDate, 
    hideFilters = false, 
    forceExportMode = false 
}: ReportProps = {}) => {
    const { harvestData, cultivationData } = useData();
    const reportRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    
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

    // Calculate Last Week Date
    const lastWeekEndDate = useMemo(() => {
        const date = new Date(currentEndDate);
        date.setDate(date.getDate() - 7);
        return date.toISOString().split('T')[0];
    }, [currentEndDate]);

    const categorizeDataRange = (data: any[], start: string, end: string): Record<string, RiceHarvestStats> => {
        const locationsMap = LOCATIONS.reduce((acc, loc) => {
            acc[loc] = {
                earlyRiceFlowering: 0, mediumRiceFlowering: 0, heavyRiceFlowering: 0, uplandFlowering: 0, floatingFlowering: 0, doubleCropFlowering: 0, totalFloweringArea: 0,
                earlyRiceRipening: 0, mediumRiceRipening: 0, heavyRiceRipening: 0, uplandRipening: 0, floatingRipening: 0, doubleCropRipening: 0, totalRipeningArea: 0,
                earlyRiceHarvested: 0, mediumRiceHarvested: 0, heavyRiceHarvested: 0, uplandHarvested: 0, floatingHarvested: 0, doubleCropHarvested: 0, totalHarvestedBreakdown: 0,
                totalProduction: 0,
                damagedArea: 0, restoredArea: 0
            };
            return acc;
        }, {} as Record<string, RiceHarvestStats>);

        data.forEach(d => {
            if (d.cropType !== CropType.Rice) return;
            if (d.season !== Season.Dry) return; // Strict Filter for Dry Season
            
            // Use string comparison for dates to support cross-year
            if (d.date < start || d.date > end) return;

            const loc = d.location;
            if (!locationsMap[loc]) return;

            // Aggregating Damage and Restore
            locationsMap[loc].damagedArea += d.damagedArea || 0;
            locationsMap[loc].restoredArea += d.restoredArea || 0;

            const name = d.cropName || '';
            const flowering = d.floweringArea || 0; 
            const ripening = d.ripeningArea || 0;
            const harvested = d.harvestedArea || 0;
            const yieldVal = d.yield || 0;
            
            // Accumulate Production for Yield Calculation
            locationsMap[loc].totalProduction += harvested * yieldVal;

            if (name.includes('បង្កើនរដូវ') || name.includes('ប្រាំង')) {
                locationsMap[loc].doubleCropFlowering += flowering;
                locationsMap[loc].doubleCropRipening += ripening;
                locationsMap[loc].doubleCropHarvested += harvested;
            } else if (name.includes('ឡើងទឹក')) {
                locationsMap[loc].floatingFlowering += flowering;
                locationsMap[loc].floatingRipening += ripening;
                locationsMap[loc].floatingHarvested += harvested;
            } else if (name.includes('ចម្ការ')) {
                locationsMap[loc].uplandFlowering += flowering;
                locationsMap[loc].uplandRipening += ripening;
                locationsMap[loc].uplandHarvested += harvested;
            } else if (name.includes('កណ្តាល')) {
                locationsMap[loc].mediumRiceFlowering += flowering;
                locationsMap[loc].mediumRiceRipening += ripening;
                locationsMap[loc].mediumRiceHarvested += harvested;
            } else if (name.includes('ធ្ងន់')) {
                locationsMap[loc].heavyRiceFlowering += flowering;
                locationsMap[loc].heavyRiceRipening += ripening;
                locationsMap[loc].heavyRiceHarvested += harvested;
            } else {
                locationsMap[loc].earlyRiceFlowering += flowering;
                locationsMap[loc].earlyRiceRipening += ripening;
                locationsMap[loc].earlyRiceHarvested += harvested;
            }
        });

        // Calculate Totals per location
        Object.keys(locationsMap).forEach(loc => {
            const l = locationsMap[loc];
            l.totalFloweringArea = l.earlyRiceFlowering + l.mediumRiceFlowering + l.heavyRiceFlowering + l.uplandFlowering + l.floatingFlowering + l.doubleCropFlowering;
            l.totalRipeningArea = l.earlyRiceRipening + l.mediumRiceRipening + l.heavyRiceRipening + l.uplandRipening + l.floatingRipening + l.doubleCropRipening;
            l.totalHarvestedBreakdown = l.earlyRiceHarvested + l.mediumRiceHarvested + l.heavyRiceHarvested + l.uplandHarvested + l.floatingHarvested + l.doubleCropHarvested;
        });

        return locationsMap;
    };

    const groupedData = useMemo(() => categorizeDataRange(harvestData, currentStartDate, currentEndDate), [harvestData, currentStartDate, currentEndDate]);
    const prevYearGroupedData = useMemo(() => categorizeDataRange(harvestData, prevStartDate, prevEndDate), [harvestData, prevStartDate, prevEndDate]);
    const lastWeekGroupedData = useMemo(() => categorizeDataRange(harvestData, currentStartDate, lastWeekEndDate), [harvestData, currentStartDate, lastWeekEndDate]);

    // Calculate Cultivated Area for context (Total Planting) - Current Year
    const cultivatedTotals = useMemo(() => {
        const map = LOCATIONS.reduce((acc, loc) => {
            acc[loc] = 0;
            return acc;
        }, {} as Record<string, number>);

        cultivationData.forEach((d: any) => {
            if (d.cropType !== CropType.Rice) return;
            if (d.season !== Season.Dry) return; // Dry Season Filter
            // String comparison
            if (d.date < currentStartDate || d.date > currentEndDate) return;
            
            if (map[d.location] !== undefined) {
                map[d.location] += d.cultivatedArea || 0;
            }
        });
        return map;
    }, [cultivationData, currentStartDate, currentEndDate]);

    // Calculate Cultivated Area - Previous Year
    const prevYearCultivatedTotals = useMemo(() => {
        const map = LOCATIONS.reduce((acc, loc) => {
            acc[loc] = 0;
            return acc;
        }, {} as Record<string, number>);

        cultivationData.forEach((d: any) => {
            if (d.cropType !== CropType.Rice) return;
            if (d.season !== Season.Dry) return; // Dry Season Filter
            // String comparison
            if (d.date < prevStartDate || d.date > prevEndDate) return;
            
            if (map[d.location] !== undefined) {
                map[d.location] += d.cultivatedArea || 0;
            }
        });
        return map;
    }, [cultivationData, prevStartDate, prevEndDate]);

    // Calculate Cultivated Area - Last Week
    const lastWeekCultivatedTotalsMap = useMemo(() => {
        const map = LOCATIONS.reduce((acc, loc) => {
            acc[loc] = 0;
            return acc;
        }, {} as Record<string, number>);

        cultivationData.forEach((d: any) => {
            if (d.cropType !== CropType.Rice) return;
            if (d.season !== Season.Dry) return; // Dry Season Filter
            // String comparison
            if (d.date < currentStartDate || d.date > lastWeekEndDate) return;
            
            if (map[d.location] !== undefined) {
                map[d.location] += d.cultivatedArea || 0;
            }
        });
        return map;
    }, [cultivationData, currentStartDate, lastWeekEndDate]);

    const calculateTotals = (data: Record<string, RiceHarvestStats>) => {
        const initial: RiceHarvestStats = {
            earlyRiceFlowering: 0, mediumRiceFlowering: 0, heavyRiceFlowering: 0, uplandFlowering: 0, floatingFlowering: 0, doubleCropFlowering: 0, totalFloweringArea: 0,
            earlyRiceRipening: 0, mediumRiceRipening: 0, heavyRiceRipening: 0, uplandRipening: 0, floatingRipening: 0, doubleCropRipening: 0, totalRipeningArea: 0,
            earlyRiceHarvested: 0, mediumRiceHarvested: 0, heavyRiceHarvested: 0, uplandHarvested: 0, floatingHarvested: 0, doubleCropHarvested: 0, totalHarvestedBreakdown: 0,
            totalProduction: 0,
            damagedArea: 0, restoredArea: 0
        };
        const res = Object.values(data).reduce((acc, curr) => {
            acc.earlyRiceFlowering += curr.earlyRiceFlowering;
            acc.mediumRiceFlowering += curr.mediumRiceFlowering;
            acc.heavyRiceFlowering += curr.heavyRiceFlowering;
            acc.uplandFlowering += curr.uplandFlowering;
            acc.floatingFlowering += curr.floatingFlowering;
            acc.doubleCropFlowering += curr.doubleCropFlowering;
            acc.totalFloweringArea += curr.totalFloweringArea;

            acc.earlyRiceRipening += curr.earlyRiceRipening;
            acc.mediumRiceRipening += curr.mediumRiceRipening;
            acc.heavyRiceRipening += curr.heavyRiceRipening;
            acc.uplandRipening += curr.uplandRipening;
            acc.floatingRipening += curr.floatingRipening;
            acc.doubleCropRipening += curr.doubleCropRipening;
            acc.totalRipeningArea += curr.totalRipeningArea;

            acc.earlyRiceHarvested += curr.earlyRiceHarvested;
            acc.mediumRiceHarvested += curr.mediumRiceHarvested;
            acc.heavyRiceHarvested += curr.heavyRiceHarvested;
            acc.uplandHarvested += curr.uplandHarvested;
            acc.floatingHarvested += curr.floatingHarvested;
            acc.doubleCropHarvested += curr.doubleCropHarvested;
            acc.totalHarvestedBreakdown += curr.totalHarvestedBreakdown;
            
            acc.totalProduction += curr.totalProduction;

            acc.damagedArea += curr.damagedArea;
            acc.restoredArea += curr.restoredArea;
            return acc;
        }, initial);
        
        return res;
    };

    const totals = useMemo(() => calculateTotals(groupedData), [groupedData]);
    const prevYearTotals = useMemo(() => calculateTotals(prevYearGroupedData), [prevYearGroupedData]);
    const lastWeekTotals = useMemo(() => calculateTotals(lastWeekGroupedData), [lastWeekGroupedData]);

    const totalCultivated = useMemo(() => Object.values(cultivatedTotals).reduce((a, b) => a + b, 0), [cultivatedTotals]);
    const totalPrevCultivated = useMemo(() => Object.values(prevYearCultivatedTotals).reduce((a, b) => a + b, 0), [prevYearCultivatedTotals]);
    const totalLastWeekCultivated = useMemo(() => Object.values(lastWeekCultivatedTotalsMap).reduce((a, b) => a + b, 0), [lastWeekCultivatedTotalsMap]);

    // Calculations for the column (Cultivated - Damaged + Restored)
    const totalCalculatedHarvested = totalCultivated - totals.damagedArea + totals.restoredArea;
    const totalPrevCalculatedHarvested = totalPrevCultivated - prevYearTotals.damagedArea + prevYearTotals.restoredArea;
    const totalLastWeekCalculatedHarvested = totalLastWeekCultivated - lastWeekTotals.damagedArea + lastWeekTotals.restoredArea;

    const handleExportPdf = () => {
        const element = reportRef.current;
        if (!element) return;
        setIsExporting(true);
        setTimeout(() => {
            const opt = {
                margin: [5, 5, 5, 5],
                filename: `របាយការណ៍ប្រមូលផលស្រូវរដូវប្រាំង_${currentEndDate}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, letterRendering: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
            };
            window.html2pdf().set(opt).from(element).save().then(() => setIsExporting(false));
        }, 300);
    };

    const ComparisonCell = ({current, prev, isBold = false, decimals = 0}: {current: number, prev: number, isBold?: boolean, decimals?: number}) => {
        const diff = current - prev;
        const colorClass = diff > 0 ? 'text-green-700' : diff < 0 ? 'text-red-700' : 'text-black';
        const sign = diff > 0 ? '+' : '';
        const val = decimals > 0 ? diff.toFixed(decimals) : Math.round(diff).toLocaleString();
        return (
            <td className={`px-1 py-1 border border-gray-300 text-center whitespace-nowrap ${isBold ? 'font-bold' : ''} ${colorClass}`}>
                {sign}{val}
            </td>
        );
    };

    const calculatePercentage = (numerator: number, denominator: number) => {
        if (!denominator || denominator === 0) return 0;
        return (numerator / denominator) * 100;
    };
    
    const calculateAvgYield = (production: number, area: number) => {
        if (!area || area === 0) return 0;
        return production / area;
    };

    const TableComponent = ({ 
        title,
        className = "mb-8"
    }: { 
        title: string,
        className?: string
    }) => {
        const totalKey = 'totalHarvestedBreakdown';

        return (
            <div className={`w-full ${className}`}>
                 <h3 className="font-moul text-[16px] mb-3 text-blue-800 underline decoration-blue-300 underline-offset-4">{title}</h3>
                 <table className="report-table">
                    <thead className="uppercase">
                        <tr>
                            <th className="w-[20px] text-center">ល.រ</th>
                            <th className="w-[80px] text-left">ស្រុក/ក្រុង</th>
                            
                            <th className="text-center bg-blue-50/30 w-[50px]">អនុវត្តបាន<br/>(ហ.ត)</th>
                            <th className="text-center bg-red-50/30 w-[50px]">ខូចខាត<br/>(ហ.ត)</th>
                            <th className="text-center bg-green-50/30 w-[50px]">ផ្ទៃដីស្តារ<br/>ឡើងវិញ(ហ.ត)</th>
                            
                            <th className="text-center bg-blue-100/30 w-[60px]">ផ្ទៃដីប្រមូលផល<br/>(ហ.ត)</th>
                            
                            {/* New Added Columns */}
                            <th className="text-center w-[50px]">បែកផ្កា<br/>ហ.ត</th>
                            <th className="text-center w-[50px]">ទុំ<br/>(ហ.ត)</th>
                            <th className="text-center w-[60px] bg-yellow-50/20">ច្រូតកាត់<br/>(ហ.ត)</th>

                            {/* Swapped Columns */}
                            <th className="text-center bg-orange-50/30 w-[50px] whitespace-pre-line">ភាគរយ<br/>%</th>
                            <th className="text-center bg-green-50/30 w-[60px]">ទិន្នផល<br/>ស្រូវសើម<br/>(ត/ហ.ត)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {LOCATIONS.map((loc, i) => {
                            const calculatedHarvested = cultivatedTotals[loc] - groupedData[loc].damagedArea + groupedData[loc].restoredArea;
                            const stats = groupedData[loc];
                            
                            const lastColValue = `${calculatePercentage(stats[totalKey], calculatedHarvested).toFixed(2)}%`;
                            
                            const avgYield = calculateAvgYield(stats.totalProduction, stats.totalHarvestedBreakdown);

                            return (
                                <tr key={loc} className="hover:bg-gray-50 transition-colors">
                                    <td className="text-center">{i + 1}</td>
                                    <td className="text-left font-medium">{loc}</td>
                                    
                                    <td className="text-center font-semibold bg-blue-50/5">{cultivatedTotals[loc].toLocaleString()}</td>
                                    <td className="text-center text-red-600 font-medium bg-red-50/10">{stats.damagedArea.toLocaleString()}</td>
                                    <td className="text-center text-green-700 font-medium bg-green-50/10">{stats.restoredArea.toLocaleString()}</td>
                                    
                                    <td className="text-center font-bold bg-blue-100/30">{calculatedHarvested.toLocaleString()}</td>
                                    
                                    {/* New Data Cells */}
                                    <td className="text-center">{stats.totalFloweringArea.toLocaleString()}</td>
                                    <td className="text-center">{stats.totalRipeningArea.toLocaleString()}</td>
                                    <td className="text-center font-bold bg-yellow-50/10">{stats.totalHarvestedBreakdown.toLocaleString()}</td>

                                    <td className="text-center font-bold text-blue-900 bg-orange-50/10">{lastColValue}</td>
                                    <td className="text-center font-bold text-green-700 bg-green-50/10">
                                        {avgYield.toFixed(3)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot className="font-bold border-t-2 border-gray-400 bg-gray-50">
                        <tr className="bg-gray-100">
                            <td colSpan={2} className="px-2 py-2 text-right uppercase text-blue-900">សរុប៖</td>
                            
                            <td className="text-center bg-blue-100/30">{totalCultivated.toLocaleString()}</td>
                            <td className="text-center text-red-700 bg-red-100/30">{totals.damagedArea.toLocaleString()}</td>
                            <td className="text-center text-green-800 bg-green-100/30">{totals.restoredArea.toLocaleString()}</td>
                            
                            <td className="text-center font-bold bg-blue-100/40">{totalCalculatedHarvested.toLocaleString()}</td>
                            
                            <td className="text-center">{totals.totalFloweringArea.toLocaleString()}</td>
                            <td className="text-center">{totals.totalRipeningArea.toLocaleString()}</td>
                            <td className="text-center font-bold bg-yellow-50/10">{totals.totalHarvestedBreakdown.toLocaleString()}</td>

                            <td className="text-center bg-orange-100/40">
                                {`${calculatePercentage(totals[totalKey], totalCalculatedHarvested).toFixed(2)}%`}
                            </td>
                            <td className="text-center font-bold text-green-700 bg-green-100/30">
                                {calculateAvgYield(totals.totalProduction, totals.totalHarvestedBreakdown).toFixed(3)}
                            </td>
                        </tr>

                        <tr className="italic font-normal text-[10px] bg-white text-gray-600 border-t border-gray-200">
                            <td colSpan={2} className="px-2 py-1.5 text-right uppercase">តួរលេខសប្តាហ៍មុន៖</td>
                            
                            <td className="text-center">{totalLastWeekCultivated.toLocaleString()}</td>
                            <td className="text-center">{lastWeekTotals.damagedArea.toLocaleString()}</td>
                            <td className="text-center">{lastWeekTotals.restoredArea.toLocaleString()}</td>
                            
                            <td className="text-center font-bold">{totalLastWeekCalculatedHarvested.toLocaleString()}</td>
                            
                            <td className="text-center">{lastWeekTotals.totalFloweringArea.toLocaleString()}</td>
                            <td className="text-center">{lastWeekTotals.totalRipeningArea.toLocaleString()}</td>
                            <td className="text-center font-bold">{lastWeekTotals.totalHarvestedBreakdown.toLocaleString()}</td>

                            <td className="text-center">
                                 {`${calculatePercentage(lastWeekTotals[totalKey], totalLastWeekCalculatedHarvested).toFixed(2)}%`}
                            </td>
                            <td className="text-center font-bold">
                                {calculateAvgYield(lastWeekTotals.totalProduction, lastWeekTotals.totalHarvestedBreakdown).toFixed(3)}
                            </td>
                        </tr>

                        <tr className="italic font-normal text-[10px] bg-white text-gray-600 border-t border-gray-200">
                            <td colSpan={2} className="px-2 py-1.5 text-right uppercase">តួរលេខឆ្នាំមុន៖</td>
                            
                            <td className="text-center">{totalPrevCultivated.toLocaleString()}</td>
                            <td className="text-center">{prevYearTotals.damagedArea.toLocaleString()}</td>
                            <td className="text-center">{prevYearTotals.restoredArea.toLocaleString()}</td>
                            
                            <td className="text-center font-bold">{totalPrevCalculatedHarvested.toLocaleString()}</td>
                            
                            <td className="text-center">{prevYearTotals.totalFloweringArea.toLocaleString()}</td>
                            <td className="text-center">{prevYearTotals.totalRipeningArea.toLocaleString()}</td>
                            <td className="text-center font-bold">{prevYearTotals.totalHarvestedBreakdown.toLocaleString()}</td>

                            <td className="text-center">
                                {`${calculatePercentage(prevYearTotals[totalKey], totalPrevCalculatedHarvested).toFixed(2)}%`}
                            </td>
                            <td className="text-center font-bold">
                                {calculateAvgYield(prevYearTotals.totalProduction, prevYearTotals.totalHarvestedBreakdown).toFixed(3)}
                            </td>
                        </tr>

                        <tr className="bg-green-50/30">
                            <td colSpan={2} className="px-2 py-1.5 text-right uppercase text-green-900">ប្រៀបធៀបឆ្នាំមុន៖</td>
                            
                            <ComparisonCell current={totalCultivated} prev={totalPrevCultivated} /> 
                            <ComparisonCell current={totals.damagedArea} prev={prevYearTotals.damagedArea} />
                            <ComparisonCell current={totals.restoredArea} prev={prevYearTotals.restoredArea} />
                            
                            <ComparisonCell current={totals[totalKey]} prev={prevYearTotals[totalKey]} isBold />
                            
                            <ComparisonCell current={totals.totalFloweringArea} prev={prevYearTotals.totalFloweringArea} />
                            <ComparisonCell current={totals.totalRipeningArea} prev={prevYearTotals.totalRipeningArea} />
                            <ComparisonCell current={totals.totalHarvestedBreakdown} prev={prevYearTotals.totalHarvestedBreakdown} isBold />

                            <td className="text-center bg-gray-100">
                                {(() => {
                                    const currentPercent = calculatePercentage(totals[totalKey], totalCalculatedHarvested);
                                    const prevPercent = calculatePercentage(prevYearTotals[totalKey], totalPrevCalculatedHarvested);
                                    const diff = currentPercent - prevPercent;
                                    const sign = diff > 0 ? '+' : '';
                                    const color = diff > 0 ? 'text-green-700' : diff < 0 ? 'text-red-700' : 'text-black';
                                    return <span className={`font-bold ${color}`}>{sign}{diff.toFixed(2)}%</span>;
                                })()}
                            </td>
                            <ComparisonCell 
                                current={calculateAvgYield(totals.totalProduction, totals.totalHarvestedBreakdown)}
                                prev={calculateAvgYield(prevYearTotals.totalProduction, prevYearTotals.totalHarvestedBreakdown)}
                                isBold
                                decimals={3}
                            />
                        </tr>
                    </tfoot>
                </table>
            </div>
        );
    };

    return (
        <div className="space-y-4">
             <style dangerouslySetInnerHTML={{ __html: `
                @font-face { font-family: 'Tacteing'; src: local('Tacteing'), local('Khmertacteing'); }
                .tacteing-symbol { font-family: 'Tacteing', 'Khmertacteing', cursive; font-size: 15px; }
                .font-moul { font-family: 'Khmer OS Muol', 'Khmer OS Muol Pali', 'Kantumruy Pro', serif; font-weight: normal; }
                @media print {
                    @page { size: landscape; margin: 5mm; }
                    body { -webkit-print-color-adjust: exact; background-color: white !important; }
                    .print-hidden { display: none !important; }
                    .report-table { font-size: 9px !important; }
                    .html2pdf__page-break { page-break-after: always; display: block; height: 0; }
                }
                .report-table { border-collapse: collapse; width: 100%; font-size: 10px; background-color: white; }
                .report-table th, .report-table td { border: 1px solid #9ca3af; padding: 1.5px 1px; color: black; line-height: 1.2; }
                .report-table thead th { background-color: #f3f4f6; font-weight: 700; vertical-align: middle; }
                .export-container { padding: 10px; background: white; }
                .html2pdf__page-break { page-break-after: always; }
            `}} />
            
            {!hideFilters && (
                <div className="print-hidden">
                    <PageHeader title="របាយការណ៍ប្រមូលផល និងខូចខាត (រដូវប្រាំង)" subtitle="របាយការណ៍បូកសរុបការងារប្រមូលផល និងផលប៉ះពាល់ស្រូវរដូវប្រាំង" />
                </div>
            )}

            <div className={`bg-white p-4 rounded-xl ${hideFilters ? '' : 'shadow-lg border border-gray-100'} print:shadow-none min-h-screen overflow-x-auto print:overflow-visible`}>
                {!hideFilters && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 p-6 bg-white rounded-2xl border border-gray-200 shadow-sm print:hidden">
                        <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm">
                            <div className="flex items-center space-x-3 text-blue-700">
                                <div className="p-2 bg-blue-100 rounded-lg"><CalendarIcon /></div>
                                <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំនេះ</label>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Input label="ចាប់ពីថ្ងៃ" type="date" value={localStartDate} onChange={e => setLocalStartDate(e.target.value)} />
                                <Input label="គិតត្រឹមថ្ងៃ" type="date" value={localEndDate} onChange={e => setLocalEndDate(e.target.value)} />
                            </div>
                        </div>
                        <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100 shadow-sm">
                            <div className="flex items-center space-x-3 text-orange-700">
                                <div className="p-2 bg-orange-100 rounded-lg"><CalendarIcon /></div>
                                <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំមុន</label>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Input label="ចាប់ពីថ្ងៃ" type="date" value={localPrevStartDate} onChange={e => setLocalPrevStartDate(e.target.value)} />
                                <Input label="គិតត្រឹមថ្ងៃ" type="date" value={localPrevEndDate} onChange={e => setLocalPrevEndDate(e.target.value)} />
                            </div>
                        </div>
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
                    <div className={`${isExporting || forceExportMode ? 'block' : 'hidden'} print:block mb-4`}>
                        <div className="flex flex-col items-center justify-center text-center space-y-0.5 mb-2 text-black">
                            <p className="font-moul text-[16px]">ព្រះរាជាណាចក្រកម្ពុជា</p>
                            <p className="font-moul text-[13px]">ជាតិ សាសនា ព្រះមហាក្សត្រ</p>
                            <div className="flex items-center space-x-1 text-black tacteing-symbol"><span>❃</span><span>❃</span><span>❃</span><span>❃</span><span>❃</span></div>
                        </div>
                        <div className="flex justify-between items-start w-full">
                            <div className="text-left font-bold text-[14px] leading-tight text-black">
                                <p>មន្ទីរកសិកម្ម រុក្ខាប្រមាញ់ និងនេសាទខេត្តពោធិ៍សាត់</p>
                                <p>ការិយាល័យក្សេត្រសាស្រ្ត និងផលិតភាពកសិកម្ម</p>
                                <div className="flex items-center space-x-1 text-black tacteing-symbol mt-0.5"><span>❃</span><span>❃</span><span>❃</span><span>❃</span><span>❃</span></div>
                            </div>
                        </div>
                        <div className="text-center mt-3 mb-3">
                            <h2 className="text-[14px] font-bold uppercase mb-1 text-black leading-tight font-moul">ល្បឿនការងារប្រមូលផលស្រូវរដូវប្រាំងឆ្នាំ ២០២.....-២០២.....</h2>
                            <p className="text-[17px] font-medium italic text-black uppercase">គិតត្រឹម{toKhmerDate(currentEndDate)}</p>
                        </div>
                    </div>

                    <TableComponent title="" className="mb-2" />
                    
                    <div className="mt-2 mb-4 text-[10px] text-black font-kantumruy leading-relaxed px-1">
                         <p className="mb-1">
                            <span className="font-bold">បញ្ជាក់៖</span> ទិន្នផលស្រូវស្ងួត(អាត្រាសំណើម១៤%=(ទំងន់ស្រូវសើម(100-20)/86)= <span className="font-bold">{(calculateAvgYield(totals.totalProduction, totals.totalHarvestedBreakdown) * 0.93).toFixed(3)}</span> តោន/ហិកតា 
                        </p>
                        {useMemo(() => {
                            // 1. Get all relevant entries with remarks within range using string comparison
                            let filtered = harvestData.filter(d => {
                                return d.cropType === CropType.Rice && d.season === Season.Dry && d.date >= currentStartDate && d.date <= currentEndDate && d.remarks && d.remarks.trim() !== '';
                            });

                            if (filtered.length === 0) return null;

                            // 2. Find the latest date among them
                            filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                            const latestDate = filtered[0].date;

                            // 3. Keep only remarks from the latest date
                            const latestItems = filtered.filter(item => item.date === latestDate);

                            // 4. Sort by location for consistent display order
                            latestItems.sort((a, b) => LOCATIONS.indexOf(a.location) - LOCATIONS.indexOf(b.location));

                            return (
                                <div className="mt-2">
                                    
                                    <span className="ml-1">
                                        {latestItems.map((item, index) => (
                                            <span key={item.id}>
                                                {index > 0 && '; '}
                                                <span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{item.remarks}</span>
                                            </span>
                                        ))}
                                    </span>
                                </div>
                            );
                        }, [harvestData, currentStartDate, currentEndDate])}
                    </div>
                    
                    {/* Footer / Signatures */}
                    <div className="mt-8 text-black px-4">
                        <div className="flex justify-between items-start">
                           
                            {/* Bottom Right: Director */}
                           
                            <div className="text-center w-[33%]">
                                 <p className="font-bold text-[11px] font-moul mb-1">បានឃើញ និងឯកភាព</p>
                                 <p className="font-bold text-[11px] font-moul">ប្រធានមន្ទីរ</p>
                                 <p className="font-bold text-[11px] font-moul">កសិកម្ម រុក្ខាប្រមាញ់ និងនេសាទខេត្តពោធិ៍សាត់</p>
                                 <div className="h-20"></div> 
                                
                             </div>
                             {/* Left: Office Chief */}
                            <div className="text-center w-[33%]">
                                <p className="font-bold text-[11px] font-moul mb-1">បានពិនិត្យត្រឹមត្រូវ</p>
                                <p className="font-bold text-[11px] font-moul">ប្រធាន<br/>ការិយាល័យក្សេត្រសាស្រ្ត និងផលិតភាពកសិកម្ម</p>
                                <div className="h-20"></div> 
                               
                            </div>

                            {/* Right: Table Maker */}
                            <div className="text-center w-[33%]">
                                <p className="font-medium text-[12px] mb-1">ថ្ងៃ...........ខែ...........ឆ្នាំ...........ស័ក ព.ស ២៥៦..</p>
                                <p className="font-medium text-[12px] mb-2">ខេត្តពោធិ៍សាត់, {toKhmerDate(currentEndDate)}</p>
                                <p className="font-bold text-[11px] font-moul">អ្នកធ្វើតារាង</p>
                                <div className="h-20"></div> 
                               
                            </div>

                        </div>

                        
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Page17DryRiceHarvestReport;
