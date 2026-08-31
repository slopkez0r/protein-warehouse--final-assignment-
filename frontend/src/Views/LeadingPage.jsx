import { useEffect, useState } from "react";
import AdvancedFilters from "../components/advancedFilters";
import { SunburstChart } from "../components/sunburst";
import { StatCard } from "../components/cards";

const LeadingPage = () => {
    const [leadingContent, setLeadingContent] = useState(null);
    const [filterRanges, setFilterRanges] = useState(null);
    const [query, setQuery] = useState("");
    const [filtersAreVisible, setFiltersAreVisible] = useState(false);
    const [filters, setFilters] = useState({
        organism: "",
        reviewed: null,
        proteinExistence: null,
        length: null,
        mass: null,
        annotationScore: 0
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

        loadData();
        loadRanges();
    }, []);

    const handleSearch = () => {
        console.log("query:", query);
        console.log("filters:", filters);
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
                        onApply={handleSearch}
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

export default LeadingPage;