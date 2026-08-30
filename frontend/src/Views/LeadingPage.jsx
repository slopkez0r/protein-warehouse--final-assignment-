import { useEffect, useState } from "react";
import {Group, Button, Input, Card} from "@mantine/core";
import AdvancedFilters from "../components/advancedFilters";
import { SunburstChart } from "../components/sunburst";

import { StatCard } from "../components/cards";

const LeadingPage = () => {
    //define states

    const [leadingContent, setLeadingContent] = useState(null);

    const [filterRanges, setFilterRanges] = useState(null);

    const [query, setQuery] = useState("");

    const [filtersAreVisible, setFiltersAreVisible] = useState(false);

    const [filters, setFilters] = useState({
        organism: "",
        reviewed: null,
        proteinExistence: null,
        length:null,
        mass:null,
        annotationScore: 0
    });

    //inital rendering
    useEffect(() => {
        
        const loadData = async () => {
            const data = await getLeadingContent();
            setLeadingContent(data);
        };

        const loadRanges = async () => {
            const response = await fetch("/api/getFiltersRange");
            if(!response.ok){
                throw new Error("Failed to load filter ranges");
            }

            const data = await response.json();
            setFilterRanges(data);
            setFilters(prev => ({
                ...prev,
                length: [
                    data.lengthRange.min,
                    data.lengthRange.max
                ],
                mass: [
                    data.massRange.min,
                    data.massRange.max
                ]
            }));
        };

        loadData()
        loadRanges();
    }, []);

    const handleSearch = () => {
        console.log("query:", query);
        console.log("filters:", filters);

        // позже здесь:
        // fetch("/api/search?...")

        // или navigate("/proteins?...")
    };

    return (
        <div>
            <div>
                <p>RELEASE 2026_08 - based on actual UniProt data</p>
                <h1>Explore Animal Proteomes</h1>
                <p>Sequence, structure and function - curated across taxa</p>
            </div>

            <Group>
                <Input
                    placeholder="Taxon, UniProtID, GO Description..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />

                <Button onClick={handleSearch}>
                    Search
                </Button>
            </Group>

            {filtersAreVisible && <AdvancedFilters
                filterRanges = {filterRanges}
                filters={filters}
                setFilters={setFilters}
                onApply={handleSearch}
            />}

            <Button onClick={()=> setFiltersAreVisible(!filtersAreVisible)}>
                <Group>
                    <div>
                        {!filtersAreVisible ? "Show Advanced Filters": "Hide Advanced Filters"}
                    </div>
                </Group>
            </Button>

            <Group>
                {Object.entries(leadingContent?.stats ?? {}).map(([key, value]) => (
                    <StatCard 
                        key = {key}
                        label = {key}
                        startValue={0}
                        targetValue = {value}
                    />
                ))}
            </Group>

            <SunburstChart
                ids = {leadingContent?.sunburstData?.ids ?? {}}
                labels = {leadingContent?.sunburstData?.labels ?? {}}
                parents = {leadingContent?.sunburstData?.parents ?? {}}
                values = {leadingContent?.sunburstData?.values ?? {}}
            />
        </div>
    );
};

export async function getLeadingContent() {
    const response = await fetch("/api/leadingContent");
    console.log("fetch started");

    if (!response.ok) {
        throw new Error("Failed to fetch leading content");
    }

    return response.json();
}

export default LeadingPage;