
import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { CropType, Season, Location, CROP_TYPES, SEASONS, LOCATIONS } from '../types';
import { PageHeader, Input, Select, Button, Modal } from '../components/Common';

declare global {
    interface Window {
        XLSX: any;
    }
}

const initialFormState = {
    cropName: '',
    cropType: CropType.Rice,
    season: Season.Rainy,
    location: Location.Bakan,
    floweringArea: 0,
    ripeningArea: 0,
    harvestedArea: 0,
    yield: 0,
    price: 0,
    damagedArea: 0,
    restoredArea: 0,
    remarks: '',
    date: new Date().toISOString().split('T')[0],
};

const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500 hover:text-blue-700"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 hover:text-red-700"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>;
const BulkDeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;

const Page4HarvestEntry = () => {
    const { harvestData, addHarvestEntry, updateHarvestEntry, deleteHarvestEntry, deleteMultipleHarvestEntries, importHarvestData } = useData();
    const [formData, setFormData] = useState(initialFormState);
    const [filter, setFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);
    const fileInputRef = React.useRef(null);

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
        addHarvestEntry(formData);
        setFormData(initialFormState);
    };

    const handleEditClick = (entry) => {
        setEditingEntry(entry);
        setIsModalOpen(true);
    };

    const handleUpdate = () => {
        if (editingEntry) {
            updateHarvestEntry(editingEntry);
            setIsModalOpen(false);
            setEditingEntry(null);
        }
    };
    
    const handleFileImport = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const data = event.target?.result;
            const workbook = window.XLSX.read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const json = window.XLSX.utils.sheet_to_json(sheet);
            
            const importedEntries = json.map((row) => ({
                id: '', 
                cropName: row['ឈ្មោះដំណាំ'] || '',
                cropType: row['ប្រភេទដំណាំ'] || CropType.Rice,
                season: row['រដូវ'] || Season.Rainy,
                location: row['ទីតាំង'] || Location.Bakan,
                floweringArea: parseFloat(row['ផ្ទៃដីបែកផ្កា']) || 0,
                ripeningArea: parseFloat(row['ផ្ទៃដីទុំ']) || 0,
                harvestedArea: parseFloat(row['ផ្ទៃដីប្រមូលផល']) || 0,
                yield: parseFloat(row['ទិន្នផល (តោន/ហិចតា)']) || 0,
                price: parseFloat(row['តម្លៃស្រូវ (រៀល/គ.ក្រ)']) || 0,
                damagedArea: parseFloat(row['ផ្ទៃដីខូចខាត']) || 0,
                restoredArea: parseFloat(row['ផ្ទៃដីស្តារ']) || 0,
                remarks: row['ផ្សេងៗ'] || '',
                date: row['កាលបរិច្ឆេទ'] ? new Date((row['កាលបរិច្ឆេទ'] - (25567 + 2)) * 86400 * 1000).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            }));
            importHarvestData(importedEntries);
        };
        reader.readAsBinaryString(file);
    };


    const filteredData = useMemo(() => {
        return harvestData.filter(entry =>
            Object.values(entry).some(value =>
                String(value).toLowerCase().includes(filter.toLowerCase())
            )
        );
    }, [harvestData, filter]);

    const handleExport = () => {
        if (!filteredData.length) {
            alert('គ្មានទិន្នន័យសម្រាប់នាំចេញ');
            return;
        }

        const dataToExport = filteredData.map(entry => ({
            'ឈ្មោះដំណាំ': entry.cropName,
            'ប្រភេទដំណាំ': entry.cropType,
            'រដូវ': entry.season,
            'ទីតាំង': entry.location,
            'ផ្ទៃដីបែកផ្កា': entry.floweringArea,
            'ផ្ទៃដីទុំ': entry.ripeningArea,
            'ផ្ទៃដីប្រមូលផល': entry.harvestedArea,
            'ទិន្នផល (តោន/ហិចតា)': entry.yield,
            'តម្លៃស្រូវ (រៀល/គ.ក្រ)': entry.price,
            'ផ្ទៃដីខូចខាត': entry.damagedArea,
            'ផ្ទៃដីស្តារ': entry.restoredArea,
            'ផ្សេងៗ': entry.remarks,
            'កាលបរិច្ឆេទ': entry.date,
        }));

        const worksheet = window.XLSX.utils.json_to_sheet(dataToExport);
        const workbook = window.XLSX.utils.book_new();
        window.XLSX.utils.book_append_sheet(workbook, worksheet, 'Harvest Data');
        
        const today = new Date().toISOString().split('T')[0];
        window.XLSX.writeFile(workbook, `HarvestData_${today}.xlsx`);
    };
    
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(filteredData.map(entry => entry.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (e, id) => {
        if (e.target.checked) {
            setSelectedIds(prev => [...prev, id]);
        } else {
            setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
        }
    };

    const handleDeleteSelected = () => {
       
            deleteMultipleHarvestEntries(selectedIds);
            setSelectedIds([]);
       
    };

    const FormFields =  (
         <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                    <Input label="ឈ្មោះដំណាំ" name="cropName" value={editingEntry?.cropName} onChange={handleInputChange} placeholder="ឧ. ស្រូវផ្ការំដួល" />
                </div>
                <Select label="ប្រភេទដំណាំ" name="cropType" value={editingEntry?.cropType} onChange={handleInputChange} options={CROP_TYPES} />
                <Select label="រដូវ" name="season" value={editingEntry?.season} onChange={handleInputChange} options={SEASONS} />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <Select label="ស្រុក/ក្រុង" name="location" value={editingEntry?.location} onChange={handleInputChange} options={LOCATIONS} />
                 <Input label="កាលបរិច្ឆេទ" name="date" type="date" value={editingEntry?.date} onChange={handleInputChange} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Input label="ផ្ទៃដីបែកផ្កា (ហិចតា)" name="floweringArea" type="number" value={editingEntry?.floweringArea || ''} onChange={handleInputChange} placeholder="0" />
                <Input label="ផ្ទៃដីទុំ (ហិចតា)" name="ripeningArea" type="number" value={editingEntry?.ripeningArea || ''} onChange={handleInputChange} placeholder="0" />
                <Input label="ផ្ទៃដីប្រមូលផល (ហិចតា)" name="harvestedArea" type="number" value={editingEntry?.harvestedArea || ''} onChange={handleInputChange} placeholder="0" />
                <Input label="ទិន្នផល (តោន/ហិចតា)" name="yield" type="number" value={editingEntry?.yield || ''} onChange={handleInputChange} placeholder="0" />
                <Input label="តម្លៃស្រូវ (រៀល/គ.ក្រ)" name="price" type="number" value={editingEntry?.price || ''} onChange={handleInputChange} placeholder="0" />
                <Input label="ផ្ទៃដីខូចខាត (ហិចតា)" name="damagedArea" type="number" value={editingEntry?.damagedArea || ''} onChange={handleInputChange} placeholder="0" />
                <Input label="ផ្ទៃដីស្តារ (ហិចតា)" name="restoredArea" type="number" value={editingEntry?.restoredArea || ''} onChange={handleInputChange} placeholder="0" />
                <Input label="ផ្សេងៗ" name="remarks" value={editingEntry?.remarks || ''} onChange={handleInputChange} placeholder="..." />
            </div>
        </>
    );

    return (
        <div>
            <PageHeader title="ការបញ្ចូលទិន្នន័យប្រមូលផល" subtitle="បន្ថែម និងគ្រប់គ្រងទិន្នន័យការងារប្រមូលផលដំណាំ" />
            
            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <h3 className="text-xl font-semibold mb-4">បញ្ចូលទិន្នន័យថ្មី</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="md:col-span-2">
                                <Input label="ឈ្មោះដំណាំ" name="cropName" value={formData.cropName} onChange={handleInputChange} placeholder="ឧ. ស្រូវផ្ការំដួល" />
                            </div>
                            <Select label="ប្រភេទដំណាំ" name="cropType" value={formData.cropType} onChange={handleInputChange} options={CROP_TYPES} />
                            <Select label="រដូវ" name="season" value={formData.season} onChange={handleInputChange} options={SEASONS} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select label="ស្រុក/ក្រុង" name="location" value={formData.location} onChange={handleInputChange} options={LOCATIONS} />
                            <Input label="កាលបរិច្ឆេទ" name="date" type="date" value={formData.date} onChange={handleInputChange} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Input label="ផ្ទៃដីបែកផ្កា (ហិចតា)" name="floweringArea" type="number" value={formData.floweringArea} onChange={handleInputChange} placeholder="0" />
                            <Input label="ផ្ទៃដីទុំ (ហិចតា)" name="ripeningArea" type="number" value={formData.ripeningArea} onChange={handleInputChange} placeholder="0" />
                            <Input label="ផ្ទៃដីប្រមូលផល (ហិចតា)" name="harvestedArea" type="number" value={formData.harvestedArea} onChange={handleInputChange} placeholder="0" />
                            <Input label="ទិន្នផល (តោន/ហិចតា)" name="yield" type="number" value={formData.yield} onChange={handleInputChange} placeholder="0" />
                            <Input label="តម្លៃស្រូវ (រៀល/គ.ក្រ)" name="price" type="number" value={formData.price} onChange={handleInputChange} placeholder="0" />
                            <Input label="ផ្ទៃដីខូចខាត (ហិចតា)" name="damagedArea" type="number" value={formData.damagedArea} onChange={handleInputChange} placeholder="0" />
                            <Input label="ផ្ទៃដីស្តារ (ហិចតា)" name="restoredArea" type="number" value={formData.restoredArea} onChange={handleInputChange} placeholder="0" />
                            <Input label="ផ្សេងៗ" name="remarks" value={formData.remarks} onChange={handleInputChange} placeholder="..." />
                        </div>
                     </>
                    <div className="flex justify-end pt-2">
                        <Button type="submit">បន្ថែមទិន្នន័យ</Button>
                    </div>
                </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                 <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold">តារាងទិន្នន័យប្រមូលផល</h3>
                    <div className="flex items-center space-x-2 mt-4 md:mt-0">
                         {selectedIds.length > 0 && (
                            <Button variant="danger" onClick={handleDeleteSelected}>
                                <BulkDeleteIcon /> លុប ({selectedIds.length})
                            </Button>
                        )}
                        <input type="text" placeholder="តម្រងទិន្នន័យ..." value={filter} onChange={e => setFilter(e.target.value)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full p-2.5" />
                        <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".xlsx, .xls" />
                        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}><UploadIcon/> នាំចូលពី Excel</Button>
                        <Button variant="secondary" onClick={handleExport}><DownloadIcon /> នាំចេញជា Excel</Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="p-4">
                                     <input 
                                        type="checkbox" 
                                        className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
                                        onChange={handleSelectAll}
                                        checked={filteredData.length > 0 && selectedIds.length === filteredData.length}
                                        ref={el => {
                                            if (el) {
                                                el.indeterminate = selectedIds.length > 0 && selectedIds.length < filteredData.length;
                                            }
                                        }}
                                    />
                                </th>
                                <th scope="col" className="px-6 py-3">ឈ្មោះដំណាំ</th>
                                <th scope="col" className="px-6 py-3">ប្រភេទ</th>
                                <th scope="col" className="px-6 py-3">រដូវ</th>
                                <th scope="col" className="px-6 py-3">បែកផ្កា(ហ)</th>
                                <th scope="col" className="px-6 py-3">ទុំ(ហ)</th>
                                <th scope="col" className="px-6 py-3">ប្រមូលផល(ហ)</th>
                                <th scope="col" className="px-6 py-3">ទិន្នផល(ត/ហ)</th>
                                <th scope="col" className="px-6 py-3">តម្លៃ(រៀល)</th>
                                <th scope="col" className="px-6 py-3">ខូចខាត(ហ)</th>
                                <th scope="col" className="px-6 py-3">ស្តារ(ហ)</th>
                                <th scope="col" className="px-6 py-3">ស្រុក/ក្រុង</th>
                                <th scope="col" className="px-6 py-3">កាលបរិច្ឆេទ</th>
                                <th scope="col" className="px-6 py-3">ផ្សេងៗ</th>
                                <th scope="col" className="px-6 py-3">សកម្មភាព</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map(entry => (
                                <tr key={entry.id} className={`bg-white border-b hover:bg-gray-50 ${selectedIds.includes(entry.id) ? 'bg-green-50' : ''}`}>
                                    <td className="w-4 p-4">
                                        <input 
                                            type="checkbox" 
                                            className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
                                            checked={selectedIds.includes(entry.id)}
                                            onChange={(e) => handleSelectOne(e, entry.id)}
                                        />
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{entry.cropName}</td>
                                    <td className="px-6 py-4">{entry.cropType}</td>
                                    <td className="px-6 py-4">{entry.season}</td>
                                    <td className="px-6 py-4">{entry.floweringArea.toLocaleString()}</td>
                                    <td className="px-6 py-4">{entry.ripeningArea.toLocaleString()}</td>
                                    <td className="px-6 py-4">{entry.harvestedArea.toLocaleString()}</td>
                                    <td className="px-6 py-4">{entry.yield.toLocaleString()}</td>
                                    <td className="px-6 py-4">{(entry.price || 0).toLocaleString()}</td>
                                    <td className="px-6 py-4">{(entry.damagedArea || 0).toLocaleString()}</td>
                                    <td className="px-6 py-4">{(entry.restoredArea || 0).toLocaleString()}</td>
                                    <td className="px-6 py-4">{entry.location}</td>
                                    <td className="px-6 py-4">{entry.date}</td>
                                    <td className="px-6 py-4">{entry.remarks}</td>
                                    <td className="px-6 py-4 flex items-center space-x-3">
                                        <button onClick={() => handleEditClick(entry)} aria-label="កែប្រែ"><EditIcon /></button>
                                        <button onClick={() => deleteHarvestEntry(entry.id)} aria-label="លុប"><DeleteIcon /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 {filteredData.length === 0 && <p className="text-center text-gray-500 py-4">គ្មានទិន្នន័យ</p>}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="កែប្រែទិន្នន័យប្រមូលផល">
                <div className="space-y-4">
                    {FormFields}
                    <div className="flex justify-end pt-2">
                         <Button variant="secondary" onClick={() => setIsModalOpen(false)} className="mr-2">បោះបង់</Button>
                         <Button onClick={handleUpdate}>រក្សាទុកការផ្លាស់ប្តូរ</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Page4HarvestEntry;
