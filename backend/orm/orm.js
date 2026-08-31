const DbHandler = require("./shandler");
const [, Validator] = require("./assist");
const path = require("path");
const db = new DbHandler(path.join(__dirname, "../db/protein_warehouse.db"));
const validator = new Validator(db);

class Model{
    constructor(db){
        this.db = db;
    }

    readMany(){
        return this.db.readAll(this.constructor.name.toLowerCase());
    }

    deleteOne(id){
        return this.db.deleteOne(this.constructor.name.toLowerCase(), id);
    }

    getCount(){
        return this.db.getCount(this.constructor.name.toLowerCase());
    }

    countMany(){
        return this.db.countMany(this.constructor.name.toLowerCase());
    }

    getColumns(){
        return this.db.getColumns(this.constructor.name.toLowerCase());
    }
}

class Organism extends Model {
    
    createOne(data){
        const record = {
            taxon_id: data.taxon_id,
            mnemonic: data.mnemonic
        }
        validator.uniqueCheck("organism", record, ["taxon_id"]);
        this.db.createOne("organism", record);
    }
}

class Taxonomy extends Model{
    createOne(data){
        const record = {
            taxon_id: data.taxon_id,
            scientific_name: data.scientific_name,
            common_name: data.common_name,
            taxon_rank: data.taxon_rank,
            parent_taxon_id: data.parent_taxon_id
        }
        validator.uniqueCheck("taxonomy", record, ["taxon_id", "scientific_name", "common_name"]);
        validator.existsCheck("taxonomy", record, ["taxon_rank", "parent_taxon_id"]);
        this.db.createOne("taxonomy", record);
    }

    getTaxonomyForOrganism(taxon_id){
        const taxon = this.db.search("taxonomy", {"taxon_id": taxon_id, "operator": "="});
        if(!taxon){
            return [];
        }
        return [taxon, ...this.getTaxonomyForOrganism(taxon.parent_taxon_id)];
    }

    getSubtree(taxon_id){
        const taxon = this.db.search("taxonomy", {"taxon_id": taxon_id, "operator": "="});
        
        if(!taxon){
            return {};
        }
        const children = this.db.searchMany("taxonomy", {
            filters: {
                parent_taxon_id:{
                    operator: "=",
                    value: taxon_id
                }
            }
        });
        return {
            ...taxon,
            children: children.map(child => this.getSubtree(child.taxon_id))
        };
    }

    getProteinsForTaxon(taxon_id, selectedColumns = [
            "entry_id",
            "entry_name",
            "organism_taxon_id",
            "length",
            "mass",
            "reviewed",
            "annotation_score"
        ]) {
            const proteins = this.db.searchMany("protein", {
                filters: {
                    organism_taxon_id: {
                        operator: "=",
                        value: taxon_id
                    }
                }
            }, selectedColumns);
            
            return proteins || [];
    }
}

class Protein extends Model {
    createOne(data){
        const upperOrNull = (value) => value ? String(value).toUpperCase() : null;
        const prefixed = (value, prefix) => {
            if(!value){
                return null;
            }
            const upper = String(value).toUpperCase();
            return upper.includes(prefix) ? upper : `${prefix} ${upper}`;
        };

        const record = {
            ...data,
            entry_id: data.entry_id.toUpperCase(),
            entry_name: data.entry_name.toUpperCase(),
            gene_names: upperOrNull(data.gene_names),
            catalytic_activity: prefixed(data.catalytic_activity, "CATALYTIC ACTIVITY:"),
            function: prefixed(data.function, "FUNCTION:"),
            pathway: prefixed(data.pathway, "PATHWAY:"),
            subunit_structure: prefixed(data.subunit_structure, "SUBUNIT:"),
            subcellular_location: upperOrNull(data.subcellular_location),
            domain: prefixed(data.domain, "DOMAIN:"),
            sequence_similarities: prefixed(data.sequence_similarities, "SIMILARITY:"),
            sequence: data.sequence.toUpperCase(),
        }
        this.validateRecord("protein", record);
        //validator.existisCheck("go_term", data.go, ["go_term"]); // GO term assignment not implemented, see report
        this.db.createOne("protein", record);
        //this.db.createOne("protein_go", record); // GO term assignment not implemented, see report
    }

    validateRecord(constructorName, record){
        const referenceFieldsDublets = ["entry_id", "entry_name", "protein_names"];
        const referenceFieldsExist = ["organism_taxon_id"];
        const referenceFieldsRange = {"annotation_score": {min: 0, max: 5}};
        const referenceNotLowerZero = ["length", "mass"];
        validator.uniqueCheck(constructorName, record, referenceFieldsDublets);
        validator.existisCheck(constructorName, record, referenceFieldsExist);
        validator.rangeCheck(constructorName, record, referenceFieldsRange);
        validator.checkMoreThanZero(constructorName, record, referenceNotLowerZero);
    }

    //Protein details view
    getOrganism(entry_id){
        const protein = this.db.search("protein", {
            "entry_id": entry_id,
            "operator": "="
        });
        if(!protein){
            throw new Error("Protein with such id does not exist");
        }
        const organism = this.db.search("taxonomy", {
            "taxon_id": protein.organism_taxon_id,
            "operator": "="
        });
        return organism;
    }

    getGoTerms(entry_id){
        const go_ids = this.db.searchMany("protein_go",{
            filters:{
                protein_entry_id:{
                    operator: "=",
                    value: entry_id
                },
            }
        });

        if(!go_ids){
            throw new Error("there is no go id exiting for this protein");
        }

        const GOs = []; 
        for(const id of go_ids){
            GOs.push(this.db.search("go_term", {
                "go_id": id.go_id,
                "operator": "="
            }));
        }

        return GOs;
    }

    readOne(id){
        return this.db.readOne(this.constructor.name.toLowerCase(), id, "entry_id");
    }

    updateOne(record){
        return this.db.updateOne(this.constructor.name.toLowerCase(), record,"entry_id");
    }

    deleteOne(entry_id){
        return this.db.deleteOne(this.constructor.name.toLowerCase(), {
            entry_id,
            operator: "="
        });
    }

    getProteinDetails(entry_id){
        const protein = this.db.search("protein", {
            "entry_id":entry_id,
            "operator": "="
        });

        if(!protein){
            throw new Error(`Protein with id = ${entry_id} does not exist`);
        }

        return {
            ...protein,
            organism: this.getOrganism(entry_id),
            go_terms: this.getGoTerms(entry_id)
        };
    }

    //GO Manipulations
    addGOterm(entry, goID){
        validator.existisCheck("go_term", goID, ["go_term"]);
        this.db.createOne("protein_go", {
            protein_entry_id: entry,
            go_id: goID
        });
    }

    removeGOterm(entry, goID){
        validator.existisCheck("go_term", goID, ["go_term"]);
        this.db.deleteOne("protein_go", {
            "protein_entry_id": entry,
            "go_id": goID,
            "operator": ""
        });
    }

    getLengthRange(){
        return {
            max: this.db.getMax("protein", "length"),
            min: this.db.getMin("protein", "length")
        };
    }

    getMassRange(){
        return {
            max: this.db.getMax("protein", "mass"),
            min: this.db.getMin("protein", "mass")
        };
    }
}

//ANALYTICS

class WarehouseAnalytics{
    
    constructor(db){
        this.db = db;
    }

    getStats(){
        return {
            proteins: this.db.getCount("protein"),
            organisms: this.db.getCount("organism"),
            go_terms: this.db.getCount("go_term")
        };
    }

    //postorder: zunächst kids danach parents
    #getSubtreeWithProteinCounts(taxon_id) {
        const taxon = this.db.search("taxonomy", {
            taxon_id,
            operator: "="
        });

        if (!taxon) {
            return {};
        }

        const children = this.db.searchMany("taxonomy", {
            filters: {
                parent_taxon_id:{
                    operator: "=",
                    value: taxon_id
                }
            }
        });

        const ownProteinsCount = this.db.getCountWithCondition("protein", {
            organism_taxon_id: taxon_id,
            operator: "="
        });

        const childrenWithCounts = children.map(child =>
            this.#getSubtreeWithProteinCounts(child.taxon_id)
        );

        const childrenProteinsCount = childrenWithCounts.reduce(
            (sum, child) => sum + child.proteinsCount, 0
        );

        const proteinsCountSum =
            ownProteinsCount + childrenProteinsCount;

        return {
            ...taxon,
            proteinsCount: proteinsCountSum,
            children: childrenWithCounts
        };
    }

    //preorder: zunächst parents danach kids
    getDataSunburst() {
        const tree = this.#getSubtreeWithProteinCounts(2759);

        const data = {
            labels: [],
            parents: [],
            values: [],
            ids: []
        };

        const flatten = (node, parent = "") => {
            data.ids.push(node.taxon_id);
            data.labels.push(node.scientific_name);
            data.parents.push(parent);
            data.values.push(node.proteinsCount);

            for (const child of node.children) {
                flatten(child, node.taxon_id);
            }
        };

        flatten(tree);

        return data;
    }


    #generateNgrams(query){
        var tokens = query.split(" ");
        var ngrams = [];

        for(var x = 0; x<tokens.length; x++){
            for(var y = x+1; y<=tokens.length; y++){
                ngrams.push(tokens.slice(x, y).join(" "));
            }
        }
        return ngrams;
    }

    #matchScore(ngram, field){
        if (!field) {
            return 0;
        }

        const normalizedNgram = String(ngram).toLowerCase();
        const normalizedField = String(field).toLowerCase();

        if (!normalizedField.includes(normalizedNgram)) {
            return 0;
        }

        const fieldMatchScore = normalizedNgram.length / normalizedField.length;

        return fieldMatchScore;
    }

    #findBestCandidate(model, query, referenceFields, orderField, treshold = 0){
        const ngrams = this.#generateNgrams(query);
        const candidates = [];

        for(const ngram of ngrams){
            const matches = this.db.searchMany(model, {
                query:{
                    textSearch: ngram,
                    referenceFields: referenceFields
                },
                order:{
                    field: `LENGTH(${orderField})`,
                    direction: "desc"
                }
            });
            for(const match of matches){
                const scores = [];
                

                const candidate = {};

                for(const field of referenceFields){
                    scores.push(this.#matchScore(ngram, match[field]));
                    candidate[field] = match[field];
                }

                candidate.score = Math.max(...scores);
                candidate.matchedNgram = ngram;

                candidates.push(candidate);


            }
        }
        candidates.sort((a, b) => {
            if (b.score !== a.score) {
                return b.score - a.score;
            }

            return b.matchedNgram.length - a.matchedNgram.length;
        });

        if (candidates[0]?.score >= treshold) {
            return candidates[0];
        }
        return undefined;
    }

    globalSearch(query,
                filters = {},
                pagination = {limit: 25, offset: 0},
                order = {field: "entry_name", direction: "asc"}
        ){
        
        let remainingQuery = String(query ?? "").trim();

        const effectiveFilters = {
            ...filters
        };

        const bestTaxonomyCandidate = remainingQuery ? this.#findBestCandidate("taxonomy",
                                        remainingQuery,
                                        ["scientific_name","common_name", "taxon_id"],
                                        "scientific_name"
                                        )
                                        :undefined;
        
        if(bestTaxonomyCandidate){
            remainingQuery = remainingQuery.replace(bestTaxonomyCandidate.matchedNgram, "").replace(/\s+/g, " ").trim(); //regex für entfernung der leerzeichen
            effectiveFilters.organism_taxon_id = {
                operator : "=",
                value: bestTaxonomyCandidate.taxon_id
            };
        }
        
        const bestGOCandidate = remainingQuery ? this.#findBestCandidate("go_term",
                                                        remainingQuery,
                                                        ["go_id", "name"],
                                                        "name"
                                                        ) : undefined;
        
        if(bestGOCandidate){
            remainingQuery = remainingQuery.replace(bestGOCandidate.matchedNgram, "").replace(/\s+/g, " ").trim();
            const proteinGoMatches = this.db.searchMany("protein_go", {
                    filters: {
                        go_id: {
                            operator: "=",
                            value: bestGOCandidate.go_id
                        }
                    }
                },
                ["protein_entry_id"]
            );
            const proteinIds = [
            ...new Set(
                    proteinGoMatches.map(
                        (row) => row.protein_entry_id
                    )
                )
                ];

            if(proteinIds.length == 0){
                return {
                    items: [],
                    total: 0,
                    limit: pagination.limit,
                    offset: pagination.offset
                }
            }

            effectiveFilters.entry_id = {
                operator: "IN",
                value: proteinIds
            };
        }

        const baseSearch = {
            query: {
                textSearch: remainingQuery,
                referenceFields: [
                    "entry_id",
                    "protein_names",
                    "entry_name",
                    "function",
                    "pathway",
                    "domain",
                    "protein_families",
                    "keywords",
                    "gene_names"
                ]
            },
            filters: effectiveFilters
        };

        const total = this.db.countMany(
            "protein",
            baseSearch
        );

        const items = this.db.searchMany(
            "protein",
            {
                ...baseSearch,
                order,
                pagination
            },
            [
                "entry_id",
                "entry_name",
                "protein_names",
                "organism_taxon_id",
                "length",
                "mass",
                "reviewed",
                "annotation_score"
            ]
        );

        return {
            items,
            total,
            limit: pagination.limit,
            offset: pagination.offset,
            page: Math.floor(pagination.offset/pagination.limit) + 1,
            totalPages: Math.ceil(total/pagination.limit)
        };
    }
}

module.exports = [WarehouseAnalytics, Protein, Organism, Taxonomy];


//const taxonomy = new Taxonomy(db);
//console.dir(taxonomy.getSubtree(40674), { depth: null });

//const testAnalytics = new WarehouseAnalytics(db);
//console.log(testAnalytics.globalSearch("7029 anamorsin"));

//console.log(testAnalytics.getDataSunburst());

//console.dir(testAnalytics.getSubtreeWithProteinCounts(40674), { depth: null });
//console.log(testAnalytics.getStats());

//console.dir(testAnalytics.getDataSunburst());
//console.log(db.getCountWithCondition("protein", {"organism_taxon_id": 7029, "operator": "="}));


//const protein = new Protein(db);
//console.log(protein.getOrganism("C4WXC1"));
//console.log(protein.getGoTerms("C4WXC1"));

//console.log(protein.getProteinDetails("C4WXC1"));


//const protein = new Protein(db);
//console.log(protein.getMassRange());
