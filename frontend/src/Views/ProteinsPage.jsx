import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Group, Loader, Stack } from "@mantine/core";
import ModelTable from "../components/table";
import FiltersSidebar from "../components/filtersSidebar";

const ProteinsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [query, setQuery] = useState(location.state?.query ?? "");
    const [filters, setFilters] = useState(location.state?.filters ?? {});
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [dataLoaded, setDataLoaded] = useState(false);
    const [tableData, setTableData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
    const [filterRanges, setFilterRanges] = useState(null);

    useEffect(() => {
        const loadFilterRanges = async () => {
            try {
                const response = await fetch("/api/getFiltersRange");
                if (!response.ok) {
                    throw new Error("Failed to load filter ranges");
                }
                const data = await response.json();
                setFilterRanges(data);
            } catch (error) {
                console.error("Failed to load filter ranges:", error);
                setFilterRanges(null);
            }
        };

        loadFilterRanges();
    }, []);

    useEffect(() => {
        let isMounted = true;

        const loadData = async () => {
            try {
                const data = await search(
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
    }, [page, pageSize, query, filters]);

    const handlePageSizeChange = (nextSize) => {
        setPageSize(nextSize);
        setPage(1);
    };

    const handleShow = (id) => {
        navigate("/protein-details", {
            state: {
                id
            }
        });
    };

    return (
        <Box p="lg">
            <Group align="flex-start" gap="lg" wrap="nowrap" style={{ width: "100%" }}>
                <Box w={300} miw={260} className="warehouse-sidebar">
                    <h3 style={{ margin: "0 0 16px 0", fontSize: "0.9rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(214, 225, 236, 0.72)" }}>Filters</h3>
                    <FiltersSidebar
                        filterRanges={filterRanges}
                        filters={filters}
                        onFiltersChange={setFilters}
                    />
                </Box>

                <Box style={{ flex: 1, width: "calc(100% - 300px - 16px)" }}>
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
                        <Box p="lg" ta="center"><Loader size={50} /></Box>
                    )}
                </Box>
            </Group>
        </Box>
    );
};

export default ProteinsPage;

export async function search(pagination, order, query, filters) {
    const searchObject = {
        query: query ?? ""
    };
    searchObject.filters = {};
    for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) {
            if (key === "mass_range" || key === "length_range") {
                if (Array.isArray(value)) {
                    searchObject.filters[key] = {
                        min: value[0],
                        max: value[1]
                    };
                }
            } else {
                searchObject.filters[key] = {
                    operator: "=",
                    value
                };
            }
        }
    }

    searchObject.pagination = pagination ?? { limit: 25, offset: 0 };
    searchObject.order = order ?? { field: "entry_name", direction: "asc" };

    console.log(searchObject);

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
