import { Stack, Card, RollingNumber } from "@mantine/core";
import { useEffect, useState } from "react";

export const StatCard = ({ label, targetValue }) => {
    const [value, setValue] = useState(0.0);

    return (
        <Card className="stat-card" padding="lg" radius="md" withBorder>
            <Stack gap="xs" className="stat-card-stack">
                <h2>{label}</h2>
                <RollingNumber
                    value={targetValue}
                    thousandSeparator
                    fz="32px"
                    animationDuration={3000}
                    className="stat-value"
                />
            </Stack>
        </Card>
    );
};

/*
LeadingPage
    │
    │ render
    │ targetValue = 150000
    ↓
<StatCard targetValue={150000} />
    │
    │ useState(0)
    ↓
value = 0
    │
    │ первый render
    ↓
RollingNumber показывает 0
    │
    │ после render
    ↓
useEffect срабатывает
    │
    │ setTimeout(..., 300)
    ↓
ждём 300 ms
    │
    ↓
setValue(150000)
    │
    │ state изменился
    ↓
StatCard rerender
    │
    ↓
value = 150000
    │
    ↓
RollingNumber получает 150000
*/