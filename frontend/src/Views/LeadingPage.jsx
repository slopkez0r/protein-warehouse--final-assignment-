import { useEffect, useState } from "react";
import AdvancedFilters from "../components/advancedFilters";
import { SunburstChart } from "../components/sunburst";
import { StatCard } from "../components/cards";
import {useNavigate} from "react-router-dom";

const LeadingPage = () => {
    const navigate = useNavigate();
    const [leadingContent, setLeadingContent] = useState(null);
    const [filterRanges, setFilterRanges] = useState(null);
    const [query, setQuery] = useState("");
    const [filtersAreVisible, setFiltersAreVisible] = useState(false);
    const [filters, setFilters] = useState({
        organism_taxon_id: null,
        reviewed: null,
        protein_existence: null,
        length_range: null,
        mass_range: null,
        annotation_score: null
    });

    useEffect(() => {
        const loadData = async () => {
            const data = await getLeadingContent();
            setLeadingContent(data);
        };

        const loadRanges = async () => {
            const response = await fetch("/api/getFiltersRange");
            if (!response.ok) {
                throw new Error("Failed to load filter ranges");
            }

            const data = await response.json();
            setFilterRanges(data);
            setFilters(prev => ({
                ...prev,
                length_range: [
                    data.lengthRange.min,
                    data.lengthRange.max
                ],
                mass_range: [
                    data.massRange.min,
                    data.massRange.max
                ]
            }));
        };

        loadData();
        loadRanges();
    }, []);

    const handleSearch = async () => {
        try {
            const proteins = await search(filtersAreVisible, query, filters);
            navigate("/proteins", {
                state: {
                    proteins,
                    query,
                    filters
                }
            });
        }catch(error){
            console.error(error);
        }

    };

    return (
        <main className="leading-page">
            <section className="hero-section">
                <p className="eyebrow">RELEASE 2026_08 — UNIPROT COMPATIBLE</p>
                <h1 className="hero-title">Explore animal proteomes</h1>
                <p className="hero-subtitle">
                    Sequence, structure and function — curated across vertebrate and invertebrate taxa
                </p>
            </section>

            <div className="search-wrap">
                <input
                    className="search-input"
                    type="text"
                    placeholder="Taxon, UniProtID, GO description..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />

                <button type="button" className="search-button" onClick={handleSearch}>
                    Search
                </button>
            </div>

            <div className="filters-trigger-wrap">
                <button
                    type="button"
                    className="filters-toggle"
                    onClick={() => setFiltersAreVisible(!filtersAreVisible)}
                >
                    {filtersAreVisible ? "Hide Advanced Filters" : "Advanced Filters"}
                </button>
            </div>

            {filtersAreVisible && (
                <div className="advanced-filters-wrapper">
                    <AdvancedFilters
                        filterRanges={filterRanges}
                        filters={filters}
                        setFilters={setFilters}
                    />
                </div>
            )}

            <div className="stats-grid">
                {Object.entries(leadingContent?.stats ?? {}).map(([key, value]) => (
                    <StatCard
                        key={key}
                        label={key}
                        targetValue={value}
                    />
                ))}
            </div>

            <div className = "sunburstShell">
                <SunburstChart
                    ids={leadingContent?.sunburstData?.ids ?? {}}
                    labels={leadingContent?.sunburstData?.labels ?? {}}
                    parents={leadingContent?.sunburstData?.parents ?? {}}
                    values={leadingContent?.sunburstData?.values ?? {}}
                />
            </div>
        </main>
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

export async function search(filtersAreVisible, query, filters){
    const searchObject = {
        query
    }

    if(filtersAreVisible){
        searchObject.filters = {};
        for(const[key, value] of Object.entries(filters)){
            if(value!=null){
                if(key == "mass_range" || key == "length_range"){
                    searchObject.filters[key] = {
                        min: value[0],
                        max: value[1]
                    }
                }else{
                    searchObject.filters[key] = {
                        operator: "=",
                        value
                    }
                }
            }
        }
    }
    
    const response = await fetch('/api/searchProteins', {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(searchObject)
    });

    if (!response.ok) {
        throw new Error("Failed to fetch protein data");
    }
    return response.json();
}

export default LeadingPage;