import { Input, Select, RangeSlider, Stack, Rating} from "@mantine/core";

export const TextFilter = ({ label, value, onChange, placeholder }) => {
    return (
        <Stack gap="xs">
            <label className="field-label">{label}</label>

            <Input
                classNames={{
                    input: "dark-input"
                }}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
            />
        </Stack>
    );
};

export const SelectFilter = ({ label, value, onChange, data }) => {
    return (
        <Stack gap="xs">
            <label className="field-label">{label}</label>

            <Select
                classNames={{
                    input: "dark-select-input",
                    dropdown: "dark-select-dropdown",
                    option: "dark-select-option"
                }}
                value={value}
                onChange={onChange}
                data={data}
            />
        </Stack>
    );
};

export const RangeFilter = ({ label, value, onChange, min, max }) => {
    return (
        <Stack gap="xs">
            <label className="field-label">{label}</label>

            <RangeSlider
                classNames={{
                    root: "dark-range-slider",
                    track: "dark-range-track",
                    bar: "dark-range-bar",
                    thumb: "dark-range-thumb"
                }}
                value={value}
                onChange={onChange}
                min={min}
                max={max}
            />
        </Stack>
    );
};

export const RatingFilter = ({label, value, onChange}) => {
    return (
        <Stack gap = "xs">
            <label className="field-label">{label}</label>
            <Rating
                className="dark-rating"
                value = {value}
                onChange = {onChange}
                count={5}
            />
        </Stack>
    );
};