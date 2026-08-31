import { Group, NativeSelect, Pagination, Table, Text } from "@mantine/core";

const ModelTable = ({
    columns = [],
    data = [],
    total = 0,
    page = 1,
    pageSize = 25,
    pageSizeOptions = [10, 25, 50, 100],
    idField = "entry_id",
    rowKeyField = "entry_id",
    onShow,
    onPageChange,
    onPageSizeChange,
    emptyMessage = "No records found"
}) => {
    const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
    const safePage = Math.min(page, totalPages);

    const handleRowClick = (row) => {
        if (!onShow) {
            return;
        }

        const id = row?.[idField] ?? row?.id;
        if (id !== undefined && id !== null) {
            onShow(id);
        }
    };

    return (
        <div className="warehouse-table-card" style={{ width: "100%" }}>
            <Group justify="space-between" align="center" mb="sm" className="warehouse-table-toolbar">
                <Text size="sm" c="dimmed">
                    {total} entries
                </Text>

                <NativeSelect
                    size="sm"
                    label="Entries per page"
                    value={String(pageSize)}
                    onChange={(event) => onPageSizeChange?.(Number(event.currentTarget.value))}
                    data={pageSizeOptions.map((option) => String(option))}
                    classNames={{
                        root: "warehouse-native-select-root",
                        label: "warehouse-native-select-label",
                        input: "warehouse-native-select"
                    }}
                    styles={{
                        root: {
                            minWidth: 140
                        }
                    }}
                />
            </Group>

            <Table
                highlightOnHover
                withTableBorder
                horizontalSpacing="sm"
                verticalSpacing="sm"
                style={{ width: "100%", textAlign: "left" }}
                styles={{
                    table: {
                        backgroundColor: "transparent",
                        borderCollapse: "separate",
                        borderSpacing: 0
                    },
                    thead: {
                        backgroundColor: "#081d2a"
                    },
                    th: {
                        backgroundColor: "#081d2a",
                        color: "#e6f1f7",
                        borderBottom: "1px solid rgba(148, 163, 184, 0.25)",
                        fontWeight: 700,
                        textTransform: "none"
                    },
                    td: {
                        backgroundColor: "transparent",
                        borderBottom: "1px solid rgba(148, 163, 184, 0.18)",
                        color: "#edf6fa"
                    }
                }}
            >
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Id</Table.Th>
                        {columns.map((field) => (
                            <Table.Th key={field}>{field}</Table.Th>
                        ))}
                    </Table.Tr>
                </Table.Thead>

                <Table.Tbody>
                    {data.length === 0 ? (
                        <Table.Tr>
                            <Table.Td colSpan={columns.length + 1}>
                                <Text ta="center" c="dimmed" py="md">
                                    {emptyMessage}
                                </Text>
                            </Table.Td>
                        </Table.Tr>
                    ) : (
                        data.map((row) => (
                            <Table.Tr
                                key={row[rowKeyField] ?? row.id}
                                onClick={() => handleRowClick(row)}
                                className="warehouse-table-row"
                                style={{
                                    cursor: onShow ? "pointer" : "default",
                                    backgroundColor: "transparent"
                                }}
                                onMouseEnter={(event) => {
                                    event.currentTarget.style.background = "rgba(94, 234, 212, 0.08)";
                                    event.currentTarget.style.boxShadow = "inset 0 0 0 1px rgba(94, 234, 212, 0.12)";
                                }}
                                onMouseLeave={(event) => {
                                    event.currentTarget.style.background = "transparent";
                                    event.currentTarget.style.boxShadow = "none";
                                }}
                            >
                                <Table.Td style={{ backgroundColor: "transparent" }}>{row[idField] ?? row.id}</Table.Td>
                                {columns.map((field) => (
                                    <Table.Td
                                        key={`${row[rowKeyField] ?? row.id}-${field}`}
                                        style={{ backgroundColor: "transparent" }}
                                    >
                                        {row[field] ?? "-"}
                                    </Table.Td>
                                ))}
                            </Table.Tr>
                        ))
                    )}
                </Table.Tbody>
            </Table>

            <Group justify="space-between" mt="md" align="center">
                <Text size="sm" c="dimmed">
                    Page {safePage} of {totalPages}
                </Text>

                <Pagination
                    total={totalPages}
                    value={safePage}
                    onChange={onPageChange}
                    size="sm"
                    siblings={1}
                    boundaries={1}
                    classNames={{
                        root: "warehouse-pagination-root",
                        control: "warehouse-pagination-control",
                        dots: "warehouse-pagination-dots",
                        active: "warehouse-pagination-active"
                    }}
                    styles={{
                        root: {
                            display: "flex",
                            alignItems: "center",
                            gap: 6
                        }
                    }}
                />
            </Group>
        </div>
    );
};

export default ModelTable;