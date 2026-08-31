import {useEffect, useState} from "react";


const ProteinDetails = () => {
    const location = useLocation();
    const id = location.state?.query ?? ""; //protein id from prev screen
    const [isEditing, setIsEditing] = useState(false);
    const [fields, setFields] = useState({});

    useEffect(()=>{
        //вызов функции fetch get details
    });

    //callback изменение полей изменяет полученнный объект fields (имеет структуру которую отправляет сервер!)
    //при нажатии на delete происходит навигация на ProteinsPage
    return (
        <>
        </>
    );
};

export default ProteinDetails;

export async function getProteinDetails(id){
    const response = await fetch("/api/getProteinDetails", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });

    if(!response.ok){
        throw new Error("Failed to fetch protein data");
    }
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

export async function deleteProtein(id){
    const response = await fetch("/api/updateProtein", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        }
    });
    if(!response.ok){
        throw new Error("Failed to fetch protein data");
    }
}