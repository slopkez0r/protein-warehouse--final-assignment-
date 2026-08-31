import {useEffect, useState} from "react";
import { Box, Stack, TextInput, Textarea, NumberInput, Checkbox, Select, Rating, Text, Button, Divider, Loader } from "@mantine/core";
import { notifications } from "@mantine/notifications";

//known field -> ui hint exceptions anything else falls back to text
const uiTypeExceptions = {
        reviewed: { uiType: "checkbox" },
        annotation_score: { uiType: "rating" },
        protein_existence: {
            uiType: "select",
            options: ["Uncertain", "Evidence at protein level", "Transcript level", "Inferred from homology", "Predicted"]
        },
        function: { uiType: "textarea" },
        catalytic_activity: { uiType: "textarea" },
        pathway: { uiType: "textarea" },
        subunit_structure: { uiType: "textarea" },
        subcellular_location: { uiType: "textarea" },
        domain: { uiType: "textarea" },
        post_translational_modification: { uiType: "textarea" },
        sequence_similarities: { uiType: "textarea" },
        sequence: { uiType: "textarea" }
    };

const UploadPage = () => {

    const [columns, setColumns] = useState([]);
    const [formValues, setFormValues] = useState({});
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [optionalAreVisible, setOptionalAreVisible] = useState(false);

    useEffect(()=>{
        const loadSkeleton = async() => {
            try {
                const data = await getProteinSkeleton();
                setColumns(data);
            } catch (error) {
                console.error("Failed to load protein skeleton:", error);
            } finally {
                setIsLoading(false);
            }
        }
        loadSkeleton();
    }, []);

    const isObligatory = (column) => column.notNull || column.primaryKey;

    const handleFieldChange = (name, value) => {
        setFormValues(prev => ({
            ...prev,
            [name]: value
        }));
        setErrors(prev => ({
            ...prev,
            [name]: false
        }));
    };

    const validate = () => {
        const newErrors = {};
        for(const column of columns){
            if(!isObligatory(column)){
                continue;
            }
            const uiType = (uiTypeExceptions[column.name] ?? {}).uiType;
            if(uiType === "checkbox"){
                continue;
            }
            const value = formValues[column.name];
            if(value === undefined || value === null || value === ""){
                newErrors[column.name] = true;
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if(!validate()){
            return;
        }
        try {
            await createEntry(formValues);
            setFormValues({});
            setErrors({});
            notifications.show({
                title: "Entry Created",
                message: "Protein entry was successfully created.",
                color: "teal",
                autoClose: 3000
            });
        } catch (error) {
            console.error("Failed to create protein:", error);
        }
    };

    const renderUiInput = (column) => {
        const { name, type, uiType, options } = { ...column, ...(uiTypeExceptions[column.name] ?? { uiType: "text" }) };

        switch(uiType){
            case "checkbox":
                return (
                    <Checkbox
                        key={name}
                        label={name}
                        classNames={{ label: "field-label", input: "dark-checkbox-input" }}
                        checked={!!formValues[name]}
                        onChange={(e) => handleFieldChange(name, e.currentTarget.checked)}
                    />
                );
            case "rating":
                return (
                    <Box key={name}>
                        <Text className="field-label" mb={4}>{name}</Text>
                        <Rating
                            value={formValues[name] ?? 0}
                            onChange={(value) => handleFieldChange(name, value)}
                        />
                    </Box>
                );
            case "select":
                return (
                    <Select
                        key={name}
                        label={name}
                        data={options}
                        value={formValues[name] ?? null}
                        onChange={(value) => handleFieldChange(name, value)}
                        error={errors[name]}
                        classNames={{ label: "field-label", input: "dark-select-input", dropdown: "dark-select-dropdown", option: "dark-select-option" }}
                    />
                );
            case "textarea":
                return (
                    <Textarea
                        key={name}
                        label={name}
                        value={formValues[name] ?? ""}
                        onChange={(e) => handleFieldChange(name, e.currentTarget.value)}
                        minRows={3}
                        error={errors[name]}
                        classNames={{ label: "field-label", input: "dark-input" }}
                    />
                );
            default:
                if(type === "INTEGER"){
                    return (
                        <NumberInput
                            key={name}
                            label={name}
                            value={formValues[name] ?? ""}
                            onChange={(value) => handleFieldChange(name, value)}
                            error={errors[name]}
                            classNames={{ label: "field-label", input: "dark-input" }}
                        />
                    );
                }
                return (
                    <TextInput
                        key={name}
                        label={name}
                        value={formValues[name] ?? ""}
                        onChange={(e) => handleFieldChange(name, e.currentTarget.value)}
                        error={errors[name]}
                        classNames={{ label: "field-label", input: "dark-input" }}
                    />
                );
        }
    };

    if(isLoading){
        return <Box p="lg" ta="center"><Loader size={50} /></Box>;
    }

    const obligatoryColumns = columns.filter(isObligatory);
    const optionalColumns = columns.filter(column => !isObligatory(column));

    return(
        <Box p="lg">
            <Stack gap="lg" style={{ maxWidth: 720, margin: "0 auto" }}>
                <Text size="xl" fw={700} style={{ fontSize: "2rem" }}>Add new Entry</Text>

                <Box className="warehouse-table-card">
                    <Stack gap="md">
                        <Text className="section-label">Obligatory</Text>
                        {obligatoryColumns.map(renderUiInput)}

                        <Divider color="rgba(139, 166, 190, 0.22)" />

                        <button
                            type="button"
                            className="filters-toggle"
                            onClick={() => setOptionalAreVisible(!optionalAreVisible)}
                        >
                            {optionalAreVisible ? "Hide Optional" : "Show Optional"}
                        </button>

                        {optionalAreVisible && (
                            <>
                                <Text className="section-label">Optional</Text>
                                {optionalColumns.map(renderUiInput)}
                            </>
                        )}

                        <Button className="filter-button filter-button-primary" onClick={handleSubmit}>Submit</Button>
                    </Stack>
                </Box>
            </Stack>
        </Box>
    );


};

export async function createEntry(object){
    const response = await fetch("/api/createProtein", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(object)
    });

    if(!response.ok){
        throw new Error("Failed to create protein");
    }

    return response.json();
}

export async function getProteinSkeleton(){
    const response = await fetch("/api/getProteinColumns", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if(!response.ok){
        throw new Error("Failed to fetch protein skeleton");
    }

    return response.json();
}

export default UploadPage;


/*
sample of record from orm
const record = {
            ...data,
            entry_id: data.entry_id.toUpperCase(),
            entry_name: data.entry_name.toUpperCase(),
            gene_names: data.gene_name.toUpperCase(),
            catalytic_activity: 
                data.catalytic_activity.includes("CATALYTIC ACTIVITY:") ? data.catalytic_activity.toUpperCase() : `CATALYTIC ACTIVITY: ${data.catalytic_activity.toUpperCase()}`,
            function: 
                data.function.includes("FUNCTION:") ? data.function.toUpperCase() : `FUNCTION: ${data.function}`,
            pathway:
                data.pathway.includes("PATHWAY:") ? data.pathway.toUpperCase() : `PATHWAY: ${data.pathway}`,
            subunit:
                data.pathway.includes("SUBUNIT:") ? data.subunit.toUpperCase() : `SUBUNIT: ${data.subunit}`,
            subcellular_location: data.subcellular_location.toUpperCase(),
            domain:
                data.domain.includes("DOMAIN:") ? data.domain.toUpperCase() : `DOMAIN: ${data.domain.toUpperCase()}`,
            similarity:
                data.similarity.includes("SIMILARITY:") ? data.similarity.toUpperCase() : `SIMILARITY: ${data.similarity}`,
            sequence: data.sequence.toUpperCase(),
        }
*/