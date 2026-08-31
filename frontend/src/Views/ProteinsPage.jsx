import {useEffect, useState} from "react";
import {useLocation} from "react-router-dom";

const ProteinsPage = () => {
    const location = useLocation();
    const proteins = location.state?.proteins ?? [];
    const query = location.state?.query ?? "";
    const filters = location.state?.filters ?? {};


    return (
        <div>
            <h1>Proteins</h1>
            <p>Found: {proteins.length}</p>
        </div>
    )
};

export default ProteinsPage;