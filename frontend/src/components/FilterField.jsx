import { Input, Select, RangeSlider, Stack, Rating} from "@mantine/core";

export const TextFilter = ({ label, value, onChange, placeholder }) => {
    return (
        <Stack gap="xs">
            <label>{label}</label>

            <Input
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
            <label>{label}</label>

            <Select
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
            <label>{label}</label>

            <RangeSlider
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
            <label>{label}</label>
            <Rating
                value = {value}
                onChange = {onChange}
                count={5}
            />
        </Stack>
    );
};