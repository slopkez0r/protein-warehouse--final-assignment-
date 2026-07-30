PRAGMA foreign_keys = ON;

BEGIN;

--contains taxonomical information about organisms
CREATE TABLE taxonomy
(
    taxon_id         INTEGER PRIMARY KEY,
    scientific_name  TEXT NOT NULL,
    common_name      TEXT,
    taxon_rank       TEXT,
    parent_taxon_id  INTEGER,

    FOREIGN KEY (parent_taxon_id)
        REFERENCES taxonomy(taxon_id)
);

--contains basic information about organism
CREATE TABLE organism
(
    taxon_id    INTEGER PRIMARY KEY,
    mnemonic    TEXT,
    is_cellular INTEGER NOT NULL DEFAULT 1
        CHECK (is_cellular IN (0, 1)),

    FOREIGN KEY (taxon_id)
        REFERENCES taxonomy(taxon_id)
        ON DELETE CASCADE
);

--contains protein properties
CREATE TABLE protein
(
    entry_id                        TEXT PRIMARY KEY,
    entry_name                      TEXT NOT NULL,
    organism_taxon_id               INTEGER NOT NULL,

    reviewed                        INTEGER NOT NULL
        CHECK (reviewed IN (0, 1)),

    protein_names                   TEXT NOT NULL,
    gene_primary                    TEXT,
    gene_names                      TEXT,
    protein_existence               TEXT,
    annotation_score                INTEGER,
    length                          INTEGER NOT NULL,
    mass                            INTEGER,
    sequence                        TEXT NOT NULL,

    function                        TEXT,
    catalytic_activity              TEXT,
    pathway                         TEXT,
    subunit_structure               TEXT,
    subcellular_location            TEXT,
    domain                          TEXT,
    post_translational_modification TEXT,
    sequence_similarities           TEXT,
    protein_families                TEXT,

    keywords                        TEXT,
    keyword_ids                     TEXT,

    FOREIGN KEY (organism_taxon_id)
        REFERENCES organism(taxon_id)
        ON DELETE CASCADE
);

-- Unique Gene Ontology terms.
CREATE TABLE go_term
(
    go_id       TEXT PRIMARY KEY,
    name        TEXT NOT NULL
);

-- Many-to-many relationship between proteins and GO terms.
CREATE TABLE protein_go
(
    protein_entry_id TEXT NOT NULL,
    go_id            TEXT NOT NULL,

    PRIMARY KEY (protein_entry_id, go_id),

    FOREIGN KEY (protein_entry_id)
        REFERENCES protein(entry_id)
        ON DELETE CASCADE,

    FOREIGN KEY (go_id)
        REFERENCES go_term(go_id)
        ON DELETE CASCADE
);

CREATE INDEX idx_protein_organism
    ON protein(organism_taxon_id);

CREATE INDEX idx_protein_reviewed
    ON protein(reviewed);

CREATE INDEX idx_protein_entry_name
    ON protein(entry_name);

CREATE INDEX idx_go_term_name
    ON go_term(name);

COMMIT;