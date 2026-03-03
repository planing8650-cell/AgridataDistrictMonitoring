
import React, { createContext, useContext, useState, useEffect } from 'react';
import { CropType, Season, Location, CultivationPreset } from '../types';

// --- STORAGE SERVICE ---
const CULTIVATION_KEY = 'cultivationData';
const HARVEST_KEY = 'harvestData';
const PLANNING_KEY = 'planningData';

const getInitialCultivationData = () => {
    try {
        const item = window.localStorage.getItem(CULTIVATION_KEY);
        const data = item ? JSON.parse(item) : [
            { id: 'c1', cropType: CropType.Rice, season: Season.Rainy, location: Location.Bakan, cultivatedArea: 120, date: '2023-07-15', cropName: 'ស្រូវផ្ការំដួល', plowingByAnimal: 50, plowingByMachine: 70, preset: CultivationPreset.Transplanting, seedlingArea: 10 },
            { id: 'c2', cropType: CropType.Horticulture, season: Season.Dry, location: Location.Krakor, cultivatedArea: 25, date: '2024-02-10', cropName: 'ស្វាយកែវរមៀត', plowingByAnimal: 5, plowingByMachine: 20, preset: CultivationPreset.Transplanting, seedlingArea: 0.5 },
        ];
        return data.map(entry => ({
            ...entry,
            plowingByAnimal: entry.plowingByAnimal ?? 0,
            plowingByMachine: entry.plowingByMachine ?? 0,
            preset: entry.preset ?? CultivationPreset.Transplanting,
            seedlingArea: entry.seedlingArea ?? 0,
        }));
    } catch (error) {
        console.error("Error reading cultivation data", error);
        return [];
    }
};

const getInitialHarvestData = () => {
    try {
        const item = window.localStorage.getItem(HARVEST_KEY);
        return item ? JSON.parse(item) : [];
    } catch (error) {
        console.error("Error reading harvest data", error);
        return [];
    }
};

const getInitialPlanningData = () => {
    try {
        const item = window.localStorage.getItem(PLANNING_KEY);
        return item ? JSON.parse(item) : [
            { id: 'p1', cropName: 'ស្រូវរដូវវស្សា', cropType: CropType.Rice, season: Season.Rainy, location: Location.Bakan, plannedArea: 50000, date: '2025-01-01', remarks: 'ផែនការខេត្ត' }
        ];
    } catch (error) {
        console.error("Error reading planning data", error);
        return [];
    }
};

// --- DATA CONTEXT ---
const DataContext = createContext(undefined);

export const DataProvider = ({ children }: any) => {
    const [cultivationData, setCultivationData] = useState(getInitialCultivationData);
    const [harvestData, setHarvestData] = useState(getInitialHarvestData);
    const [planningData, setPlanningData] = useState(getInitialPlanningData);

    useEffect(() => {
        window.localStorage.setItem(CULTIVATION_KEY, JSON.stringify(cultivationData));
    }, [cultivationData]);

    useEffect(() => {
        window.localStorage.setItem(HARVEST_KEY, JSON.stringify(harvestData));
    }, [harvestData]);

    useEffect(() => {
        window.localStorage.setItem(PLANNING_KEY, JSON.stringify(planningData));
    }, [planningData]);

    // Planning Actions
    const addPlanningEntry = (entry) => {
        setPlanningData(prev => [...prev, { ...entry, id: new Date().toISOString() + Math.random() }]);
    };

    const updatePlanningEntry = (updatedEntry) => {
        setPlanningData(prev => prev.map(entry => entry.id === updatedEntry.id ? updatedEntry : entry));
    };

    const deletePlanningEntry = (id) => {
        setPlanningData(prev => prev.filter(entry => entry.id !== id));
    };

    const deleteMultiplePlanningEntries = (ids) => {
        setPlanningData(prev => prev.filter(entry => !ids.includes(entry.id)));
    };

    const importPlanningData = (data) => {
        const newData = data.map(d => ({...d, id: new Date().toISOString() + Math.random()}));
        setPlanningData(prev => [...prev, ...newData]);
    };

    // Other Actions (Cultivation)
    const addCultivationEntry = (entry) => setCultivationData(prev => [...prev, { ...entry, id: new Date().toISOString() }]);
    const updateCultivationEntry = (updatedEntry) => setCultivationData(prev => prev.map(entry => entry.id === updatedEntry.id ? updatedEntry : entry));
    const deleteCultivationEntry = (id) => setCultivationData(prev => prev.filter(entry => entry.id !== id));
    const deleteMultipleCultivationEntries = (ids) => setCultivationData(prev => prev.filter(entry => !ids.includes(entry.id)));
    const importCultivationData = (data) => setCultivationData(prev => [...prev, ...data.map(d => ({...d, id: new Date().toISOString() + Math.random()}))]);

    // Other Actions (Harvest)
    const addHarvestEntry = (entry) => setHarvestData(prev => [...prev, { ...entry, id: new Date().toISOString() }]);
    const updateHarvestEntry = (updatedEntry) => setHarvestData(prev => prev.map(entry => entry.id === updatedEntry.id ? updatedEntry : entry));
    const deleteHarvestEntry = (id) => setHarvestData(prev => prev.filter(entry => entry.id !== id));
    const deleteMultipleHarvestEntries = (ids) => setHarvestData(prev => prev.filter(entry => !ids.includes(entry.id)));
    const importHarvestData = (data) => setHarvestData(prev => [...prev, ...data.map(d => ({...d, id: new Date().toISOString() + Math.random()}))]);

    return (
        <DataContext.Provider value={{
            cultivationData,
            harvestData,
            planningData,
            addCultivationEntry,
            updateCultivationEntry,
            deleteCultivationEntry,
            deleteMultipleCultivationEntries,
            importCultivationData,
            addHarvestEntry,
            updateHarvestEntry,
            deleteHarvestEntry,
            deleteMultipleHarvestEntries,
            importHarvestData,
            addPlanningEntry,
            updatePlanningEntry,
            deletePlanningEntry,
            deleteMultiplePlanningEntries,
            importPlanningData,
        } as any}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) throw new Error('useData must be used within a DataProvider');
    return context;
};
