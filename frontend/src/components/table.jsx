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
        <div style={{ width: "100%" }}>
            <Group justify="space-between" align="center" mb="sm">
                <Text size="sm" c="dimmed">
                    {total} entries
                </Text>

                <NativeSelect
                    size="sm"
                    label="Entries per page"
                    value={String(pageSize)}
                    onChange={(event) => onPageSizeChange?.(Number(event.currentTarget.value))}
                    data={pageSizeOptions.map((option) => String(option))}
                    styles={{
                        input: { minWidth: 120 }
                    }}
                />
            </Group>

            <Table
                striped
                highlightOnHover
                withTableBorder
                horizontalSpacing="sm"
                verticalSpacing="sm"
                style={{ width: "100%", textAlign: "left" }}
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
                                style={{ cursor: onShow ? "pointer" : "default" }}
                            >
                                <Table.Td>{row[idField] ?? row.id}</Table.Td>
                                {columns.map((field) => (
                                    <Table.Td key={`${row[rowKeyField] ?? row.id}-${field}`}>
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
                />
            </Group>
        </div>
    );
};

export default ModelTable;