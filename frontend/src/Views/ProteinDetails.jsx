import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Stack, Group, Text, Button, Textarea, ActionIcon, Tooltip, Rating, CopyButton, Loader } from "@mantine/core";
import { IconArrowLeft, IconCopy, IconCheck, IconEdit, IconTrash } from "@tabler/icons-react";

const ProteinDetails = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const entryId = location.state?.id ?? "";
    
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [protein, setProtein] = useState(null);
    const [fields, setFields] = useState({});

    useEffect(() => {
        if (!entryId) return;
        
        const loadProtein = async () => {
            try {
                setIsLoading(true);
                const data = await getProteinDetails(entryId);
                setProtein(data);
                setFields({
                    function: data.function || "",
                    pathway: data.pathway || "",
                    catalytic_activity: data.catalytic_activity || "",
                    domain: data.domain || "",
                    subcellular_location: data.subcellular_location || ""
                });
            } catch (error) {
                console.error("Failed to load protein:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadProtein();
    }, [entryId]);

    const handleFieldChange = (key, value) => {
        setFields(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const handleSubmit = async () => {
        try {
            const updatePayload = {
                entry_id: entryId,
                ...fields
            };
            await updateProtein(updatePayload);
            setProtein(prev => ({ ...prev, ...fields }));
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to update protein:", error);
        }
    };

    const handleDelete = async () => {
        if (window.confirm("Are you sure you want to delete this protein?")) {
            try {
                await deleteProtein(entryId);
                navigate("/proteins");
            } catch (error) {
                console.error("Failed to delete protein:", error);
            }
        }
    };

    if (isLoading || !protein) {
        return <Box p="lg" ta="center"><Loader size={50} /></Box>;
    }

    return (
        <Box p="lg">
            <Stack gap="lg" style={{ maxWidth: 720, margin: "0 auto" }}>
                {/* Back Button */}
                <Group gap="sm">
                    <ActionIcon variant="subtle" onClick={() => navigate("/proteins")}>
                        <IconArrowLeft size={20} />
                    </ActionIcon>
                    <Text size="sm" c="dimmed">Back to proteins</Text>
                </Group>

                {/* Header Section */}
                <Box>
                    <Group justify="space-between" align="flex-end">
                        <div>
                            <Text size="xl" fw={700} style={{ fontSize: "2rem" }}>
                                {protein.protein_names}
                            </Text>
                            <Text c="dimmed" size="sm">
                                {protein.entry_id}
                            </Text>
                        </div>
                        {protein.reviewed && (
                            <Group gap="xs">
                                <div style={{ 
                                    width: 12, 
                                    height: 12, 
                                    borderRadius: "50%", 
                                    background: "#5eead4"
                                }}></div>
                                <Text size="sm">Reviewed</Text>
                            </Group>
                        )}
                    </Group>
                </Box>

                {/* Organism Section */}
                {protein.organism && (
                    <Group justify="space-between">
                        <Box>
                            <Text size="sm" c="dimmed" tt="uppercase" fw={600}>Organism</Text>
                            <Text>{protein.organism.scientific_name}</Text>
                            {protein.organism.common_name && (
                                <Text size="sm" c="dimmed">({protein.organism.common_name})</Text>
                            )}
                        </Box>
                        <Box>
                            <Text size="sm" c="dimmed" tt="uppercase" fw={600}>Taxon ID</Text>
                            <Text>{protein.organism_taxon_id}</Text>
                        </Box>
                    </Group>
                )}

                {/* General Section */}
                <Box className="warehouse-table-card">
                    <Text size="sm" fw={700} tt="uppercase" mb="md" c="rgba(214, 225, 236, 0.72)">
                        General
                    </Text>
                    <Stack gap="md">
                        <Group justify="space-between">
                            <Box>
                                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Entry name</Text>
                                <Text>{protein.entry_name}</Text>
                            </Box>
                            <Box>
                                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Gene</Text>
                                <Text>{protein.gene_names || "-"}</Text>
                            </Box>
                        </Group>

                        <Group justify="space-between">
                            <Box>
                                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Length</Text>
                                <Text>{protein.length} aa</Text>
                            </Box>
                            <Box>
                                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Mass</Text>
                                <Text>{protein.mass} Da</Text>
                            </Box>
                            <Box>
                                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Protein existence</Text>
                                <Text>{protein.protein_existence || "-"}</Text>
                            </Box>
                        </Group>

                        <Group justify="space-between">
                            <Box>
                                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Annotation</Text>
                                <Rating value={protein.annotation_score || 0} readOnly />
                            </Box>
                        </Group>
                    </Stack>
                </Box>

                {/* Function Section */}
                <Box className="warehouse-table-card">
                    <Text size="sm" fw={700} tt="uppercase" mb="md" c="rgba(214, 225, 236, 0.72)">
                        Function
                    </Text>
                    {isEditing ? (
                        <Textarea
                            classNames={{ input: "dark-input" }}
                            value={fields.function}
                            onChange={(e) => handleFieldChange("function", e.currentTarget.value)}
                            minRows={4}
                            placeholder="Function description..."
                        />
                    ) : (
                        <Text>{fields.function || "-"}</Text>
                    )}
                </Box>

                {/* Sequence Section */}
                <Box className="warehouse-table-card">
                    <Group justify="space-between" mb="md">
                        <Text size="sm" fw={700} tt="uppercase" c="rgba(214, 225, 236, 0.72)">
                            Sequence
                        </Text>
                        <CopyButton value={protein.sequence || ""}>
                            {({ copied, copy }) => (
                                <Tooltip label={copied ? "Copied" : "Copy sequence"} withArrow position="right">
                                    <ActionIcon 
                                        color={copied ? "teal" : "gray"} 
                                        variant="subtle"
                                        onClick={copy}
                                    >
                                        {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                                    </ActionIcon>
                                </Tooltip>
                            )}
                        </CopyButton>
                    </Group>
                    <Box 
                        p="sm" 
                        style={{ 
                            background: "rgba(7, 19, 27, 0.6)",
                            border: "1px solid rgba(148, 163, 184, 0.22)",
                            borderRadius: "8px",
                            fontFamily: "monospace",
                            fontSize: "0.85rem",
                            wordBreak: "break-all",
                            maxHeight: "200px",
                            overflow: "auto"
                        }}
                    >
                        <Text size="xs">{protein.sequence || "-"}</Text>
                    </Box>
                    <Text size="xs" c="dimmed" mt="sm">
                        Length: {protein.length} aa
                    </Text>
                </Box>

                {/* GO Annotations */}
                {protein.go_terms && protein.go_terms.length > 0 && (
                    <Box className="warehouse-table-card">
                        <Text size="sm" fw={700} tt="uppercase" mb="md" c="rgba(214, 225, 236, 0.72)">
                            GO Annotations
                        </Text>
                        <Stack gap="sm">
                            {protein.go_terms.map(go => (
                                <Group key={go.go_id} justify="space-between">
                                    <Text size="sm" fw={500}>{go.go_id}</Text>
                                    <Text size="sm">{go.name}</Text>
                                </Group>
                            ))}
                        </Stack>
                    </Box>
                )}

                {/* Pathway */}
                <Box className="warehouse-table-card">
                    <Text size="sm" fw={700} tt="uppercase" mb="md" c="rgba(214, 225, 236, 0.72)">
                        Pathway
                    </Text>
                    {isEditing ? (
                        <Textarea
                            classNames={{ input: "dark-input" }}
                            value={fields.pathway}
                            onChange={(e) => handleFieldChange("pathway", e.currentTarget.value)}
                            minRows={3}
                            placeholder="Pathway information..."
                        />
                    ) : (
                        <Text size="sm">{fields.pathway || "-"}</Text>
                    )}
                </Box>

                {/* Subcellular Location */}
                <Box className="warehouse-table-card">
                    <Text size="sm" fw={700} tt="uppercase" mb="md" c="rgba(214, 225, 236, 0.72)">
                        Subcellular Location
                    </Text>
                    {isEditing ? (
                        <Textarea
                            classNames={{ input: "dark-input" }}
                            value={fields.subcellular_location}
                            onChange={(e) => handleFieldChange("subcellular_location", e.currentTarget.value)}
                            minRows={3}
                            placeholder="Subcellular location..."
                        />
                    ) : (
                        <Text size="sm">{fields.subcellular_location || "-"}</Text>
                    )}
                </Box>

                {/* Danger Zone */}
                <Box
                    p="md"
                    style={{
                        border: "2px solid #ef4444",
                        borderRadius: "12px",
                        background: "rgba(239, 68, 68, 0.08)"
                    }}
                >
                    <Text size="sm" fw={700} tt="uppercase" mb="md" c="#ef4444">
                        Danger Zone
                    </Text>
                    <Group gap="sm">
                        <Button
                            variant={isEditing ? "default" : "light"}
                            onClick={() => setIsEditing(!isEditing)}
                            leftSection={<IconEdit size={16} />}
                        >
                            {isEditing ? "Cancel" : "Edit"}
                        </Button>
                        <Button
                            color="red"
                            variant="light"
                            onClick={handleDelete}
                            leftSection={<IconTrash size={16} />}
                        >
                            Delete
                        </Button>
                        {isEditing && (
                            <Button
                                color="teal"
                                onClick={handleSubmit}
                            >
                                Submit Changes
                            </Button>
                        )}
                    </Group>
                </Box>
            </Stack>
        </Box>
    );
};

export default ProteinDetails;

export async function getProteinDetails(id) {
    const response = await fetch(`/api/getProteinDetails/${id}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error("Failed to fetch protein data");
    }

    return response.json();
}

//enthält id !
export async function updateProtein(record){
    const response = await fetch("/api/updateProtein", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(record)
    });

    if (!response.ok) {
        throw new Error("Failed to fetch protein data");
    }

    return response.json();
}

export async function deleteProtein(id) {
    const response = await fetch(`/api/deleteProtein/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error("Failed to delete protein");
    }
}