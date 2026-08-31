import { Box, Group, Stack } from "@mantine/core";
import {TextFilter, SelectFilter, RangeFilter, RatingFilter} from "./FilterField";

export const filterDefinitions = [
    {
        key: "organism_taxon_id",
        label: "Organism Taxon ID",
        placeholder: "e.g. 9606",
        type: "TextFilter"
    },
    {
        key: "reviewed",
        label: "Review Status",
        placeholder: "Select",
        type: "SelectFilter",
        values: ["0", "1"]
    },
    {
        key: "protein_existence",
        label: "Protein Existence",
        placeholder: "Select",
        type: "SelectFilter",
        values: ["Uncertain", "Evidence at protein level", "Transcript level", "Inferred from homology", "Predicted"]

    },
    {
        key: "length_range",
        label: "Protein Length",
        type: "RangeFilter",
        rangeKey: "lengthRange"
    },
    {
        key: "mass_range",
        label: "Protein mass",
        type: "RangeFilter",
        rangeKey: "massRange"
    },
    {
        key: "annotation_score",
        label: "Annotation Score",
        type: "RatingFilter"
    }
];

const AdvancedFilters = ({filterRanges, filters, setFilters}) => {

    const handleChange = (field, value) => {
        setFilters(prevFilters => ({
            ...prevFilters,
            [field]: value
        }));
    };

    const handleClear = () => {
        setFilters({
            organism_taxon_id: null,
            reviewed: null,
            protein_existence: null,
            length_range: null,
            mass_range: null,
            annotation_score: null
        });
    };

    const renderFilter = (filter) => {
    switch (filter.type) {
        case "TextFilter":
            return (
                <TextFilter
                    label={filter.label}
                    placeholder={filter.placeholder}
                    value = {filters[filter.key]}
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
                    value = {filters[filter.key]}
                    onChange={(value) =>
                        handleChange(filter.key, value)
                    }
                />
            );

        case "RangeFilter":
            const range = filterRanges?.[filter.rangeKey];
            if(!range){
                return null;
            }
            return (
                <RangeFilter
                    label={filter.label}
                    min = {range.min}
                    max = {range.max}
                    value = {filters[filter.key] ?? [range.min, range.max]}
                    onChange={(value) =>
                        handleChange(filter.key, value)
                    }
                />
            );

        case "RatingFilter":
            return (
                <RatingFilter
                    label={filter.label}
                    value = {filters[filter.key]}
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

            <Group justify="flex-start" mt="sm">
                <button type="button" className="filter-button filter-button-ghost" onClick={handleClear}>
                    Clear Filters
                </button>
            </Group>
        </Stack>
    );
};

export default AdvancedFilters;