import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Box, Group, Loader, Stack } from "@mantine/core";
import ModelTable from "../components/table";

const ProteinsPage = () => {
    const location = useLocation();
    const [query, setQuery] = useState(location.state?.query ?? "");
    const [filters, setFilters] = useState(location.state?.filters ?? {});
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [dataLoaded, setDataLoaded] = useState(false);
    const [tableData, setTableData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });

    useEffect(() => {
        let isMounted = true;

        const loadData = async () => {
            try {
                const data = await search(
                    Boolean(location.state?.filtersAreVisible),
                    {
                        limit: pageSize,
                        offset: (page - 1) * pageSize
                    },
                    {
                        field: "entry_name",
                        direction: "asc"
                    },
                    query,
                    filters
                );

                if (isMounted) {
                    setTableData(data);
                    setDataLoaded(true);
                }
            } catch (error) {
                console.error("Failed to load proteins:", error);
                if (isMounted) {
                    setTableData({ items: [], total: 0, page: 1, totalPages: 1 });
                    setDataLoaded(true);
                }
            }
        };

        loadData();

        return () => {
            isMounted = false;
        };
    }, [location.state?.filtersAreVisible, page, pageSize, query, filters]);

    const handlePageSizeChange = (nextSize) => {
        setPageSize(nextSize);
        setPage(1);
    };

    const handleShow = (id) => {
        console.log("open protein details", id);
    };

    return (
        <Box p="lg">
            <Stack gap="lg">
                <Group justify="space-between" align="flex-end">
                    {dataLoaded ? (
                        <ModelTable
                            columns={["entry_name", "organism_taxon_id", "length", "mass", "reviewed"]}
                            data={tableData.items ?? []}
                            total={tableData.total ?? 0}
                            page={tableData.page ?? 1}
                            pageSize={pageSize}
                            onShow={handleShow}
                            onPageChange={setPage}
                            onPageSizeChange={handlePageSizeChange}
                            rowKeyField="entry_id"
                            idField="entry_id"
                        />
                    ) : (
                        <Loader size={50} />
                    )}
                </Group>
            </Stack>
        </Box>
    );
};

export default ProteinsPage;

export async function search(filtersAreVisible, pagination, order, query, filters) {
    const searchObject = {
        query: query ?? ""
    };

    if (filtersAreVisible) {
        searchObject.filters = {};
        for (const [key, value] of Object.entries(filters ?? {})) {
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

    searchObject.pagination = pagination ?? { limit: 25, offset: 0 };
    searchObject.order = order ?? { field: "entry_name", direction: "asc" };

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
