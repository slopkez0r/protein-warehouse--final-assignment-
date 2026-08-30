import { Grid, Input, Group, Stack, Button } from "@mantine/core";
import FilterField from "./FilterField";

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
        databaseRangeEndpoint: "api/getFiltersRange"
    },
    {
        key: "mass",
        label: "Protein mass",
        type: "RangeFilter",
        databaseRangeEndpoint: ""
    },
    {
        key: "annotationScore",
        label: "Annotation Score",
        type: "rating "
    }
];

const AdvancedFilters = ({ filters, setFilters, onApply }) => {

    const handleChange = (field, value) => {
        setFilters(prevFilters => ({
            ...prevFilters,
            [field]: value
        }));
    };

    const handleClear = () => {
        setFilters({
            organism: "",
            reviewed: "",
            proteinExistence: "",
            lengthMin: "",
            lengthMax: "",
            massMin: "",
            massMax: "",
            annotationScore: ""
        });
    };

    return (
        <Stack>
            <Grid>
                {filterDefinitions.map(filter => (
                    <Grid.Col span={4} key={filter.key}>
                        <FilterField
                            name={filter.label}
                            placeholder={filter.placeholder}
                            value={filters[filter.key]}
                            onChange={(value) =>
                                handleChange(filter.key, value)
                            }
                        />
                    </Grid.Col>
                ))}
            </Grid>

            <Group>
                <Button onClick={onApply}>
                    Apply filters
                </Button>

                <Button onClick={handleClear}>
                    Clear
                </Button>
            </Group>
        </Stack>
    );
};

export default AdvancedFilters;