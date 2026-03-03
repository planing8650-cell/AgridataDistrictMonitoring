
import React from 'react';
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom';
import Page1CultivationEntry from './pages/Page1CultivationEntry';
import Page2CultivationYearly from './pages/Page2CultivationYearly';
import Page3CultivationCompare from './pages/Page3CultivationCompare';
import Page4HarvestEntry from './pages/Page4HarvestEntry';
import Page5HarvestYearly from './pages/Page5HarvestYearly';
import Page6HarvestCompare from './pages/Page6HarvestCompare';
import Page7CombinedCompare from './pages/Page7CombinedCompare';
import Page8CultivationReport from './pages/Page8CultivationReport';
import Page9PlanningEntry from './pages/Page9PlanningEntry';
import Page10HorticultureReport from './pages/Page10HorticultureReport';
import Page11IndustrialReport from './pages/Page11IndustrialReport';
import Page13DryRiceReport from './pages/Page13DryRiceReport';
import Page14DryHorticultureReport from './pages/Page14DryHorticultureReport';
import Page15DryIndustrialReport from './pages/Page15DryIndustrialReport';
import Page16RiceHarvestReport from './pages/Page16RiceHarvestReport';
import Page17DryRiceHarvestReport from './pages/Page17DryRiceHarvestReport';

const NavItem = ({ to, children, icon }: any) => (
  <li>
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group transition-all ${
          isActive ? 'bg-green-50 text-green-700 dark:bg-gray-700 dark:text-green-400 font-bold border-r-4 border-green-600' : ''
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className={`${isActive ? 'text-green-600' : 'text-gray-500'}`}>
            {icon}
          </span>
          <span className="ms-3">{children}</span>
        </>
      )}
    </NavLink>
  </li>
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <div className="text-[20px] font-bold text-green-400 uppercase px-4 mt-6 mb-2 tracking-widest">
        {children}
    </div>
);

const Sidebar = () => (
    <aside className="w-64 h-screen print:hidden" aria-label="Sidebar">
        <div className="h-full px-3 py-4 overflow-y-auto bg-white dark:bg-gray-800 shadow-xl border-r border-gray-100">
            <div className="flex items-center ps-2.5 mb-8">
                <div className="bg-green-600 p-1.5 rounded-lg shadow-lg shadow-green-200">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.085a2 2 0 00-1.736.93L5.5 8m7 2H5.5m0 0v5.5m0-5.5L7 20m0-12H2.5" /></svg>
                </div>
                <span className="self-center text-lg font-bold whitespace-nowrap dark:text-white ms-3 text-green-800">ប្រព័ន្ធកសិកម្ម</span>
            </div>

            <ul className="space-y-1 font-medium">
                {/* Section: Planning */}
                <NavItem to="/planning-entry" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>}>
                    ផែនការដាំដុះដំណាំ
                </NavItem>

                {/* Section: Cultivation */}
                <NavItem to="/" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>}>
                    បញ្ចូលទិន្នន័យដាំដុះ
                </NavItem>
                <NavItem to="/cultivation-yearly" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" /><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" /></svg>}>
                    តាមដានការដាំដុះ (ឆ្នាំ)
                </NavItem>
                <NavItem to="/cultivation-compare" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5zm9 4a1 1 0 10-2 0v6a1 1 0 102 0V7zm-3 2a1 1 0 10-2 0v4a1 1 0 102 0V9zm-3 3a1 1 0 10-2 0v1a1 1 0 102 0v-1z" /></svg>}>
                    ប្រៀបធៀបការដាំដុះ
                </NavItem>

                {/* Section: Harvest */}
                <NavItem to="/harvest-entry" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>}>
                    បញ្ចូលទិន្នន័យប្រមូលផល
                </NavItem>
                <NavItem to="/harvest-yearly" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" /><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" /></svg>}>
                    តាមដានការប្រមូលផល (ឆ្នាំ)
                </NavItem>
                <NavItem to="/harvest-compare" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5zm9 4a1 1 0 10-2 0v6a1 1 0 102 0V7zm-3 2a1 1 0 10-2 0v4a1 1 0 102 0V9zm-3 3a1 1 0 10-2 0v1a1 1 0 102 0v-1z" /></svg>}>
                    ប្រៀបធៀបការប្រមូលផល
                </NavItem>

                {/* Section: Reports & Analysis */}
                <SectionLabel>របាយការណ៍រដូវវស្សា</SectionLabel>
                <NavItem to="/cultivation-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍ដាំដុះស្រូវ
                </NavItem>
                <NavItem to="/rice-harvest-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍ប្រមូលផលស្រូវ
                </NavItem>
                <NavItem to="/horticulture-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍សាកវប្បកម្ម
                </NavItem>
                 <NavItem to="/industrial-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍ឧស្សាហកម្ម
                </NavItem>

                <SectionLabel>របាយការណ៍រដូវប្រាំង</SectionLabel>
                <NavItem to="/dry-rice-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍ដាំដុះស្រូវ
                </NavItem>
                <NavItem to="/dry-rice-harvest-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍ប្រមូលផលស្រូវ
                </NavItem>
                <NavItem to="/dry-horticulture-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍សាកវប្បកម្ម
                </NavItem>
                <NavItem to="/dry-industrial-report" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>}>
                    របាយការណ៍ឧស្សាហកម្ម
                </NavItem>
                
                 <SectionLabel>ផ្សេងៗ</SectionLabel>
                <NavItem to="/combined-compare" icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a1 1 0 011-1h14a1 1 0 110 2H3a1 1 0 01-1-1z" /></svg>}>
                    វិភាគប្រៀបធៀបសរុប
                </NavItem>
            </ul>
        </div>
    </aside>
);

const App = () => {
    return (
        <HashRouter>
            <div className="flex bg-gray-100 dark:bg-gray-900">
                <Sidebar />
                <main className="flex-1 p-4 md:p-6 h-screen overflow-y-auto print:p-0 print:h-auto print:overflow-visible print:bg-white transition-all">
                    <Routes>
                        <Route path="/" element={<Page1CultivationEntry />} />
                        <Route path="/planning-entry" element={<Page9PlanningEntry />} />
                        <Route path="/cultivation-yearly" element={<Page2CultivationYearly />} />
                        <Route path="/cultivation-compare" element={<Page3CultivationCompare />} />
                        <Route path="/cultivation-report" element={<Page8CultivationReport />} />
                        <Route path="/rice-harvest-report" element={<Page16RiceHarvestReport />} />
                        <Route path="/horticulture-report" element={<Page10HorticultureReport />} />
                        <Route path="/industrial-report" element={<Page11IndustrialReport />} />
                        
                        <Route path="/dry-rice-report" element={<Page13DryRiceReport />} />
                        <Route path="/dry-rice-harvest-report" element={<Page17DryRiceHarvestReport />} />
                        <Route path="/dry-horticulture-report" element={<Page14DryHorticultureReport />} />
                        <Route path="/dry-industrial-report" element={<Page15DryIndustrialReport />} />
                        
                        <Route path="/harvest-entry" element={<Page4HarvestEntry />} />
                        <Route path="/harvest-yearly" element={<Page5HarvestYearly />} />
                        <Route path="/harvest-compare" element={<Page6HarvestCompare />} />
                        <Route path="/combined-compare" element={<Page7CombinedCompare />} />
                    </Routes>
                </main>
            </div>
        </HashRouter>
    );
};

export default App;
