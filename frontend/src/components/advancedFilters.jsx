import { Grid, Group, Stack } from "@mantine/core";
import {TextFilter, SelectFilter, RangeFilter, RatingFilter} from "./FilterField";

const filterDefinitions = [
    {
        key: "organism",
        label: "Organism",
        placeholder: "e.g. Human",
        type: "TextFilter"
    },
    {
        key: "reviewed",
        label: "Review Status",
        placeholder: "Select",
        type: "SelectFilter",
        values: ["Reviewed", "Unreviewed", "Any"]
    },
    {
        key: "proteinExistence",
        label: "Protein Existence",
        placeholder: "Select",
        type: "SelectFilter",
        values: ["Uncertain", "Protein level", "Transcript level", "Homology", "Predicted"]

    },
    {
        key: "length",
        label: "Protein Length",
        type: "RangeFilter",
        rangeKey: "lengthRange"
    },
    {
        key: "mass",
        label: "Protein mass",
        type: "RangeFilter",
        rangeKey: "massRange"
    },
    {
        key: "annotationScore",
        label: "Annotation Score",
        type: "RatingFilter"
    }
];

const AdvancedFilters = ({filterRanges, filters, setFilters, onApply }) => {

    const handleChange = (field, value) => {
        setFilters(prevFilters => ({
            ...prevFilters,
            [field]: value
        }));
    };

    const handleClear = () => {
        setFilters({
            organism: "",
            reviewed: null,
            proteinExistence: null,
            length: [0, 10000],
            mass: [0, 10000],
            annotationScore: 0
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
                    value = {filters[filter.key]}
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
        <Stack>
            <Grid>
                {filterDefinitions.map(filter => (
                    <Grid.Col span={4} key={filter.key}>
                        {renderFilter(filter)}
                    </Grid.Col>
                ))}
            </Grid>

            <Group>
                <button type="button" className="filter-button filter-button-primary" onClick={onApply}>
                    Apply filters
                </button>

                <button type="button" className="filter-button filter-button-ghost" onClick={handleClear}>
                    Clear
                </button>
            </Group>
        </Stack>
    );
};

export default AdvancedFilters;