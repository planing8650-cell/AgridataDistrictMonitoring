
import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { CropType, Season, Location, CROP_TYPES, SEASONS, LOCATIONS } from '../types';
import { PageHeader, Input, Select, Button, Modal } from '../components/Common';

const initialFormState = {
    cropName: '',
    cropType: CropType.Rice,
    season: Season.Rainy,
    location: Location.Bakan,
    plannedArea: 0,
    date: new Date().toISOString().split('T')[0],
    remarks: '',
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500 hover:text-blue-700"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 hover:text-red-700"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;

const Page9PlanningEntry = () => {
    const { planningData, addPlanningEntry, updatePlanningEntry, deletePlanningEntry, deleteMultiplePlanningEntries, importPlanningData } = useData();
    const [formData, setFormData] = useState(initialFormState);
    const [filter, setFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        const target = e.target;
        const valueToSet = target.type === 'number' ? (value ? parseFloat(value) : '') : value;
        
        if (editingEntry) {
            setEditingEntry(prev => prev ? { ...prev, [name]: valueToSet } : null);
        } else {
            setFormData(prev => ({ ...prev, [name]: valueToSet }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        addPlanningEntry(formData);
        setFormData(initialFormState);
    };

    const handleEditClick = (entry) => {
        setEditingEntry(entry);
        setIsModalOpen(true);
    };

    const handleUpdate = () => {
        if (editingEntry) {
            updatePlanningEntry(editingEntry);
            setIsModalOpen(false);
            setEditingEntry(null);
        }
    };

    const filteredData = useMemo(() => {
        return planningData.filter(entry =>
            Object.values(entry).some(value =>
                String(value).toLowerCase().includes(filter.toLowerCase())
            )
        );
    }, [planningData, filter]);

    const handleExport = () => {
        const dataToExport = filteredData.map(entry => ({
            'កាលបរិច្ឆេទ': entry.date,
            'ឈ្មោះផែនការ/ដំណាំ': entry.cropName,
            'ប្រភេទដំណាំ': entry.cropType,
            'រដូវ': entry.season,
            'ទីតាំង': entry.location,
            'ផ្ទៃដីផែនការ (ហ)': entry.plannedArea,
            'សម្គាល់': entry.remarks,
        }));
        const worksheet = window.XLSX.utils.json_to_sheet(dataToExport);
        const workbook = window.XLSX.utils.book_new();
        window.XLSX.utils.book_append_sheet(workbook, worksheet, 'Planning');
        window.XLSX.writeFile(workbook, `Planning_${new Date().getFullYear()}.xlsx`);
    };

    return (
        <div>
            <PageHeader title="ផែនការដាំដុះដំណាំ" subtitle="កំណត់ និងគ្រប់គ្រងគោលដៅផែនការដាំដុះប្រចាំឆ្នាំ" />
            
            <div className="bg-white p-6 rounded-lg shadow-md mb-6 border-l-4 border-blue-500">
                <h3 className="text-xl font-semibold mb-4 text-blue-700">បញ្ចូលផែនការថ្មី</h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <Input label="កាលបរិច្ឆេទ" name="date" type="date" value={formData.date} onChange={handleInputChange} />
                    <Input label="ឈ្មោះផែនការ/ដំណាំ" name="cropName" value={formData.cropName} onChange={handleInputChange} placeholder="ឧ. ស្រូវវស្សា ២០២៥" />
                    <Select label="ប្រភេទដំណាំ" name="cropType" value={formData.cropType} onChange={handleInputChange} options={CROP_TYPES} />
                    <Select label="រដូវ" name="season" value={formData.season} onChange={handleInputChange} options={SEASONS} />
                    <Select label="ស្រុក/ក្រុង" name="location" value={formData.location} onChange={handleInputChange} options={LOCATIONS} />
                    <Input label="ផ្ទៃដីផែនការ (ហិចតា)" name="plannedArea" type="number" value={formData.plannedArea} onChange={handleInputChange} />
                    <Input label="សម្គាល់" name="remarks" value={formData.remarks} onChange={handleInputChange} />
                    
                    <Button type="submit" className="w-full !bg-blue-600 hover:!bg-blue-700">បន្ថែមផែនការ</Button>
                </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold">តារាងផែនការដាំដុះ</h3>
                    <div className="flex items-center space-x-2 mt-4 md:mt-0">
                        <input type="text" placeholder="តម្រងទិន្នន័យ..." value={filter} onChange={e => setFilter(e.target.value)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5" />
                        <Button variant="secondary" onClick={handleExport}><DownloadIcon /> នាំចេញ</Button>
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 border">កាលបរិច្ឆេទ</th>
                                <th className="px-4 py-3 border">ឈ្មោះផែនការ</th>
                                <th className="px-4 py-3 border">ប្រភេទ</th>
                                <th className="px-4 py-3 border">រដូវ</th>
                                <th className="px-4 py-3 border">ទីតាំង</th>
                                <th className="px-4 py-3 border text-center">ផែនការ (ហ)</th>
                                <th className="px-4 py-3 border">សម្គាល់</th>
                                <th className="px-4 py-3 border text-center">សកម្មភាព</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map(entry => (
                                <tr key={entry.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 border">{entry.date}</td>
                                    <td className="px-4 py-3 border font-medium text-gray-900">{entry.cropName}</td>
                                    <td className="px-4 py-3 border">{entry.cropType}</td>
                                    <td className="px-4 py-3 border">{entry.season}</td>
                                    <td className="px-4 py-3 border">{entry.location}</td>
                                    <td className="px-4 py-3 border text-center font-bold text-blue-600">{entry.plannedArea.toLocaleString()}</td>
                                    <td className="px-4 py-3 border">{entry.remarks}</td>
                                    <td className="px-4 py-3 border text-center">
                                        <div className="flex justify-center space-x-3">
                                            <button onClick={() => handleEditClick(entry)}><EditIcon /></button>
                                            <button onClick={() => deletePlanningEntry(entry.id)}><DeleteIcon /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="កែប្រែទិន្នន័យផែនការ">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="កាលបរិច្ឆេទ" name="date" type="date" value={editingEntry?.date || ''} onChange={handleInputChange} />
                    <Input label="ឈ្មោះផែនការ/ដំណាំ" name="cropName" value={editingEntry?.cropName || ''} onChange={handleInputChange} />
                    <Select label="ប្រភេទដំណាំ" name="cropType" value={editingEntry?.cropType} onChange={handleInputChange} options={CROP_TYPES} />
                    <Select label="រដូវ" name="season" value={editingEntry?.season} onChange={handleInputChange} options={SEASONS} />
                    <Select label="ស្រុក/ក្រុង" name="location" value={editingEntry?.location} onChange={handleInputChange} options={LOCATIONS} />
                    <Input label="ផ្ទៃដីផែនការ (ហិចតា)" name="plannedArea" type="number" value={editingEntry?.plannedArea} onChange={handleInputChange} />
                    <Input label="សម្គាល់" name="remarks" value={editingEntry?.remarks || ''} onChange={handleInputChange} />
                </div>
                <div className="flex justify-end mt-6 space-x-2">
                    <Button variant="secondary" onClick={() => setIsModalOpen(false)}>បោះបង់</Button>
                    <Button onClick={handleUpdate} className="!bg-blue-600">រក្សាទុក</Button>
                </div>
            </Modal>
        </div>
    );
};

export default Page9PlanningEntry;
