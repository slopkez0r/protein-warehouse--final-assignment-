import { useEffect, useState } from "react";
import {Group, Button, Input} from "@mantine/core";
import AdvancedFilters from "../components/advancedFilters";

const LeadingPage = () => {
    const [leadingContent, setLeadingContent] = useState(null);

    const [query, setQuery] = useState("");

    const [filtersAreVisible, setFiltersAreVisible] = useState(false);

    const [filters, setFilters] = useState({
        organism: "",
        reviewed: "",
        proteinExistence: "",
        lengthMin: "",
        lengthMax: "",
        massMin: "",
        massMax: "",
        annotationScore: ""
    });

    useEffect(() => {
        const loadData = async () => {
            const data = await getLeadingContent();
            setLeadingContent(data);
        };

        loadData();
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

            <pre>
                {JSON.stringify(leadingContent?.stats, null, 2)}
            </pre>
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