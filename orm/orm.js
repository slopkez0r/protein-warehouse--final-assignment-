const DbHandler = require("./shandler");
const [Validator, StringNormalizer] = require("./assist");
const path = require("path");
const db = new DbHandler(path.join(__dirname, "../db/protein_warehouse.db"));
const validator = new Validator(db);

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
            values: []
        };

        const flatten = (node, parent = "") => {
            data.labels.push(node.scientific_name);
            data.parents.push(parent);
            data.values.push(node.proteinsCount);

            for (const child of node.children) {
                flatten(child, node.scientific_name);
            }
        };

        flatten(tree);

        return data;
    }
}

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
}

class Protein extends Model {
    createOne(data){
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
        this.validateRecord("protein", record);
        validator.existisCheck("go_term", data.go, ["go_term"]);
        this.db.createOne("protein", record);
        this.db.createOne("protein_go", record);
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

}

class GO extends Model {
    getGOsForProtein(protein_id){
        const go_id = this.db.search("protein_go", {"protein_entry_id": protein_id, "operator": "="});
        const go = this.db.search("go_term", {"go_id":go_id, "operator": "="});
        return go;
    }
}


module.exports = [WarehouseAnalytics, Protein, Organism, Taxonomy, GO];


//const taxonomy = new Taxonomy(db);
//console.dir(taxonomy.getSubtree(40674), { depth: null });

//const testAnalytics = new WarehouseAnalytics(db);
//console.dir(testAnalytics.getSubtreeWithProteinCounts(40674), { depth: null });
//console.log(testAnalytics.getStats());

//console.dir(testAnalytics.getDataSunburst());
//console.log(db.getCountWithCondition("protein", {"organism_taxon_id": 7029, "operator": "="}));