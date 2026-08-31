import { Box, Stack, Text } from "@mantine/core";
import { IconTree } from "@tabler/icons-react";

const TaxonomyPage = () => {
    return (
        <Box p="lg" ta="center" style={{ marginTop: "15vh" }}>
            <Stack align="center" gap="md">
                <IconTree size={48} color="#5eead4" />
                <Text size="xl" fw={700} style={{ fontSize: "2rem" }}>Taxonomy</Text>
                <Text c="dimmed">Under construction</Text>
            </Stack>
        </Box>
    );
};

export default TaxonomyPage;
