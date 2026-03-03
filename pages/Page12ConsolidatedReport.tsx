
import React, { useState, useRef } from 'react';
import { PageHeader, Input, Button } from '../components/Common';
import Page8CultivationReport from './Page8CultivationReport';
import Page10HorticultureReport from './Page10HorticultureReport';
import Page11IndustrialReport from './Page11IndustrialReport';

declare global {
    interface Window {
        html2pdf: any;
    }
}

const CalendarIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
    </svg>
);

const Page12ConsolidatedReport = () => {
    const reportRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    
    const today = new Date();
    const currentYear = today.getFullYear();
    
    const [startDate, setStartDate] = useState(`${currentYear}-01-01`);
    const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);
    
    const [prevStartDate, setPrevStartDate] = useState(`${currentYear - 1}-01-01`);
    const [prevEndDate, setPrevEndDate] = useState(new Date(currentYear - 1, today.getMonth(), today.getDate()).toISOString().split('T')[0]);

    const handleExportPdf = () => {
        const element = reportRef.current;
        if (!element) return;
        setIsExporting(true);
        setTimeout(() => {
            const opt = {
                margin: [5, 5, 5, 5],
                filename: `របាយការណ៍សរុបរួម_${endDate}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, letterRendering: true },
                jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
            };
            window.html2pdf().set(opt).from(element).save().then(() => setIsExporting(false));
        }, 500);
    };

    return (
        <div className="space-y-4">
            <div className="print-hidden">
                <PageHeader title="របាយការណ៍សរុបរួម" subtitle="បូកសរុបរបាយការណ៍ដាំដុះស្រូវ, សាកវប្បកម្ម និងឧស្សាហកម្ម" />
            </div>

            {/* Global Filters */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 p-6 bg-white rounded-2xl border border-gray-200 shadow-sm print:hidden">
                <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm transition-all hover:shadow-md">
                    <div className="flex items-center space-x-3 text-blue-700">
                        <div className="p-2 bg-blue-100 rounded-lg"><CalendarIcon /></div>
                        <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំនេះ (រួម)</label>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="ចាប់ពីថ្ងៃ" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        <Input label="គិតត្រឹមថ្ងៃ" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-4 p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100 shadow-sm transition-all hover:shadow-md">
                    <div className="flex items-center space-x-3 text-orange-700">
                        <div className="p-2 bg-orange-100 rounded-lg"><CalendarIcon /></div>
                        <label className="text-sm font-bold uppercase tracking-wide">កាលបរិច្ឆេទឆ្នាំមុន (រួម)</label>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="ចាប់ពីថ្ងៃ" type="date" value={prevStartDate} onChange={e => setPrevStartDate(e.target.value)} />
                        <Input label="គិតត្រឹមថ្ងៃ" type="date" value={prevEndDate} onChange={e => setPrevEndDate(e.target.value)} />
                    </div>
                </div>

                <div className="lg:col-span-2 flex flex-col justify-end">
                    <Button onClick={handleExportPdf} variant="secondary" className="!w-full !h-[105px] !flex-col !space-y-2 !bg-white !text-red-600 !border-red-200 !rounded-2xl shadow-sm transition-all active:scale-95">
                        <div className="p-2 bg-red-100 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
                        <span className="font-bold text-xs uppercase">ទាញយក PDF សរុប</span>
                    </Button>
                </div>
            </div>

            {/* Report Container */}
            <div ref={reportRef} className="bg-gray-50 p-2 print:p-0">
                <style dangerouslySetInnerHTML={{ __html: `
                    .html2pdf__page-break { page-break-after: always; height: 0; display: block; }
                    @media print {
                        .html2pdf__page-break { page-break-after: always; }
                    }
                `}} />

                {/* Report 1: Rice */}
                <div className="bg-white shadow-sm mb-4 print:shadow-none print:mb-0">
                    <Page8CultivationReport 
                        customStartDate={startDate}
                        customEndDate={endDate}
                        customPrevStartDate={prevStartDate}
                        customPrevEndDate={prevEndDate}
                        hideFilters={true}
                        forceExportMode={true}
                    />
                </div>

                <div className="html2pdf__page-break"></div>

                {/* Report 2: Horticulture */}
                <div className="bg-white shadow-sm mb-4 print:shadow-none print:mb-0">
                    <Page10HorticultureReport
                         customStartDate={startDate}
                         customEndDate={endDate}
                         customPrevStartDate={prevStartDate}
                         customPrevEndDate={prevEndDate}
                         hideFilters={true}
                         forceExportMode={true}
                    />
                </div>

                <div className="html2pdf__page-break"></div>

                {/* Report 3: Industrial */}
                <div className="bg-white shadow-sm mb-4 print:shadow-none print:mb-0">
                    <Page11IndustrialReport
                         customStartDate={startDate}
                         customEndDate={endDate}
                         customPrevStartDate={prevStartDate}
                         customPrevEndDate={prevEndDate}
                         hideFilters={true}
                         forceExportMode={true}
                    />
                </div>
            </div>
        </div>
    );
};

export default Page12ConsolidatedReport;
