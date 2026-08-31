import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Box, Group, Stack, Text } from "@mantine/core";
import ModelTable from "../components/table";

const ProteinsPage = () => {
    const location = useLocation();
    const query = location.state?.query ?? "";
    const filters = location.state?.filters ?? {};

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const handleShow = (id) => {
        console.log("open protein details", id);
    };

    return (
        <Box p="lg">
            <Stack gap="lg">
                <Group justify="space-between" align="flex-end">
                    <div>
                        <Text size="lg" fw={700}>Proteins</Text>
                        <Text size="sm" c="dimmed">
                            Query: {query || "all entries"}
                        </Text>
                    </div>
                    <Text size="sm" c="dimmed">
                        Active filters: {Object.keys(filters).length || 0}
                    </Text>
                </Group>

                <ModelTable
                    columns={["entry_name", "organism_taxon_id", "length", "mass", "reviewed"]}
                    data={}
                    total={}
                    page={page}
                    pageSize={pageSize}
                    onShow={handleShow}
                    onPageChange={setPage}
                    onPageSizeChange={setPageSize}
                    rowKeyField="entry_id"
                    idField="entry_id"
                />
            </Stack>
        </Box>
    );
};

export default ProteinsPage;

export async function search(filtersAreVisible, query, filters) {
    const searchObject = {
        query
    };

    if (filtersAreVisible) {
        searchObject.filters = {};
        for (const [key, value] of Object.entries(filters)) {
            if (value != null) {
                if (key === "mass_range" || key === "length_range") {
                    searchObject.filters[key] = {
                        min: value[0],
                        max: value[1]
                    };
                } else {
                    searchObject.filters[key] = {
                        operator: "=",
                        value
                    };
                }
            }
        }
    }

    const response = await fetch("/api/searchProteins", {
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

