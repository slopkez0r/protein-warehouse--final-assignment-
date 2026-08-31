import { NavLink } from "react-router-dom";

const navItems = [
    { label: "Proteins", to: "/proteins" },
    { label: "Organisms", to: "/organisms" },
    { label: "Upload FASTA", to: "/upload" }
];

const Navbar = () => {
    return (
        <header className="topbar">
            <NavLink to="/" className="brand-wrap" aria-label="Protein Warehouse home">
                <span className="brand-text">PROTEIN WAREHOUSE</span>
            </NavLink>

            <nav className="main-nav" aria-label="Main navigation">
                {navItems.map(({ label, to }) => (
                    <NavLink
                        key={label}
                        to={to}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? "active" : ""}`
                        }
                    >
                        {label}
                    </NavLink>
                ))}
            </nav>
        </header>
    );
};

export default Navbar;