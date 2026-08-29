class StringNormalizer{
    //Assistance
    static normalize(string){
        const lowercased = string.toLowerCase();
        return lowercased.charAt(0).toUpperCase() + lowercased.slice(1);
    }
}

class Validator{

    constructor(db){
        this.db = db;
    }

    uniqueCheck(modelName, record, referenceFields) {
    for (const field of referenceFields) {
            const existingField = this.db.search(modelName, {
                [field]: record[field],
                operator: "="
            });

            if (existingField) {
                throw new Error(
                    `${modelName} with ${field} = ${record[field]} already exists. Operation denied!`
                );
            }
        }
    }

   fieldIncludesCheck(field, pattern){
        if(!field.includes(pattern)){
            throw new ValidationError(`Field ${field} does not include pattern ${pattern}`);
        }
    }

    checkMoreThanZero(modelName, record, referenceFields){
        for(const field of referenceFields){
            if(record[field] <0){
                throw new ValidationError(`Field ${field} of model ${model} can not be negative!`);
            }
        }
    }

    equalCheck(modelName, record, referenceDict){
        for(const [field, value] of Object.entries(referenceDict)){
            if(record[field]!=value){
                throw new ValidationError(`Equal exception on field ${field} != ${value}!`);
            }
        }
    }

    rangeCheck(modelName, record, referenceDict){
        for(const [field, range] of Object.entries(referenceDict)){
            const value = record[field];
            if(value<range.min || value > range.max){
                throw new ValidationError(`Value for field ${field} is not in range ${range.min}..${range.max}`);
            }
        }
    }

    existisCheck(modelName, record, referenceFields){
        for(const field of referenceFields){
            const value = record[field];
            const existingRecord = this.db.search(modelName, {
                [field]:value,
                operator: "="
            });
            if(!existingRecord){
                throw new ValidationError(`${field} = ${value} does nit reference an existing ${modelName}`);
            }
        }
    }
}


//Error Codes: 409 - conflict, 400(bad request) - range check, 500-sql
class ValidationError extends Error {
    constructor(message){
        super(message);
        this.name = "Validation Error";
        this.statusCode = 400;
    }
}

class ConflictError extends Error {
    constructor(message){
        super(message);
        this.name = "ConflictError";
        this.statusCode = 409;
    }
}


module.exports = [StringNormalizer, Validator];