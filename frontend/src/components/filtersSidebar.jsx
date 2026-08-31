import { useState, useEffect } from "react";
import { Box, Group, Stack } from "@mantine/core";
import { TextFilter, SelectFilter, RangeFilter, RatingFilter } from "./FilterField";
import { filterDefinitions } from "./advancedFilters";

const FiltersSidebar = ({ filterRanges, filters, onFiltersChange }) => {
    const [workingFilters, setWorkingFilters] = useState(filters);

    const handleChange = (field, value) => {
        setWorkingFilters(prevFilters => ({
            ...prevFilters,
            [field]: value
        }));
    };

    const handleApply = () => {
        onFiltersChange(workingFilters);
    };

    const handleClear = () => {
        const clearedFilters = {
            organism_taxon_id: null,
            reviewed: null,
            protein_existence: null,
            length_range: null,
            mass_range: null,
            annotation_score: null
        };
        onFiltersChange(clearedFilters);
    };

    const renderFilter = (filter) => {
        switch (filter.type) {
            case "TextFilter":
                return (
                    <TextFilter
                        label={filter.label}
                        placeholder={filter.placeholder}
                        value={workingFilters[filter.key] ?? ""}
                        onChange={(value) =>
                            handleChange(filter.key, value)
                        }
                    />
                );

            case "SelectFilter":
                return (
                    <SelectFilter
                        label={filter.label}
                        data={filter.values}
                        value={workingFilters[filter.key] ?? null}
                        onChange={(value) =>
                            handleChange(filter.key, value)
                        }
                    />
                );

            case "RangeFilter":
                const range = filterRanges?.[filter.rangeKey];
                if (!range) {
                    return null;
                }
                return (
                    <RangeFilter
                        label={filter.label}
                        min={range.min}
                        max={range.max}
                        value={workingFilters[filter.key] ?? [range.min, range.max]}
                        onChange={(value) =>
                            handleChange(filter.key, value)
                        }
                    />
                );

            case "RatingFilter":
                return (
                    <RatingFilter
                        label={filter.label}
                        value={workingFilters[filter.key] ?? null}
                        onChange={(value) =>
                            handleChange(filter.key, value)
                        }
                    />
                );

            default:
                return null;
        }
    };

    return (
        <Stack gap="md" className="warehouse-sidebar-panel">
            {filterDefinitions.map(filter => (
                <Box key={filter.key}>
                    {renderFilter(filter)}
                </Box>
            ))}

            <Group justify="flex-start" gap="sm" mt="md">
                <button type="button" className="filter-button filter-button-primary" onClick={handleApply}>
                    Apply Filters
                </button>
                <button type="button" className="filter-button filter-button-ghost" onClick={handleClear}>
                    Clear
                </button>
            </Group>
        </Stack>
    );
};

export default FiltersSidebar;
