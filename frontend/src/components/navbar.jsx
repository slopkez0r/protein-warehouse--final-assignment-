import { NavLink } from "react-router-dom";

const Navbar = () => {
    return (
        <nav>
            <NavLink to="/">Protein Warehouse</NavLink>

            <NavLink to="/">Overview</NavLink>
            <NavLink to="/proteins">Proteins</NavLink>
            <NavLink to="/organisms">Organisms</NavLink>
            <NavLink to="/upload">Upload FASTA</NavLink>
        </nav>
    );
};

export default Navbar;