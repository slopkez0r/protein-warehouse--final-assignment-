const DbHandler = require("./shandler");
const [Validator, StringNormalizer] = require("./assist");
const path = require("path");
const db = new DbHandler(path.join(__dirname, "../db/protein_warehouse.sb"));
const validator = new Validator(db);

//TODO: Pagination (filtering of results)


//TODO: basic endpoints
class Model{
    constructor(db){
        this.db = db;
        this.validator = validator;
    }

    //returns model object
    readOne(id){
        return this.db.readOne(this.constructor.name.toLowerCase(), id);
    }

    //returns model object
    search(search){
        return this.db.search(this.constructor.name.toLowerCase(), search);
        //pagination needed
    }

    readMany(){
        return this.db.readAll(this.constructor.name.toLowerCase());
    }

    searchMany(search){
        return this.db.searchMany(this.constructor.name.toLowerCase(), search);
        //pagination needed
    }

    updateOne(record){
        //toimplement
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
            mnemonic: data.mnemonic.toUpperCase(),
            scientific_name: StringNormalizer.normalize(data.scientific_name),
            common_name: data.common_name.toLowerCase(),
            taxon_rank: "species",
            parent_taxon_id: data.parent_taxon_id
        }
        this.validateRecord(record);
        this.db.createOne(this.constructor.name.toLowerCase(), record);
    }

    validateRecord(constructorName, record){
        const referenceFieldsDublets = ["taxon_id", "mnemonic", "scientific_name", "common_name"];
        const referenceFieldsExist = ["parent_taxon_id"];
        const referenceFieldsEqual = {"is_cellular":1, "taxon_rank": "species"};
        this.validator.uniqueCheck(constructorName, record, referenceFieldsDublets);
        this.validator.equalCheck(constructorName, record, referenceFieldsEqual);
        this.validator.existisCheck(constructorName, record, referenceFieldsExist);

    }
}

class Protein extends Model {
    createOne(data){
        const record = {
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
            ...data
        }
    }

    validateRecord(constructorName, record){
        const referenceFieldsDublets = ["entry_id", "entry_name", "protein_names"];
        const referenceFieldsExist = ["organism_taxon_id"];
        const referenceFieldsRange = {"annotation_score": {min: 0, max: 5}};
        const referenceNotLowerZero = ["length", "mass"];
        this.validator.uniqueCheck(constructorName, record, referenceFieldsDublets);
        this.validator.existisCheck(constructorName, record, referenceFieldsExist);
        this.validator.rangeCheck(constructorName, record, referenceFieldsRange);
        this.validator.checkMoreThanZero(constructorName, record, referenceNotLowerZero);
    }

}

module.exports = [Protein, Organism];