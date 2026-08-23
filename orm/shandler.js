const path = require("path");
const Database = require("better-sqlite3");

class DbHandler{


    constructor(db_path){
        this.db_path = db_path
    }

    getCount(model_name){
        const sql = `SELECT COUNT(*) FROM ${model_name};`;
        return this.#loadDb(sql)["COUNT(*)"];
    }

    getCountWithCondition(model, condition){
        const fields = Object.keys(condition);
        const values = Object.values(condition).map((x) => this.#checktype(x));
        var filterStatement = "WHERE ";

        for(var i = 0; i<fields.length; i++){
            if((fields[i] != "operator")){
                if(i>0){
                filterStatement += " AND ";
                }
                filterStatement += (fields[i] + condition.operator + values[i]);
            }
        }
        var sql = `SELECT COUNT(*) FROM ${model.toUpperCase()} ${filterStatement};`
        return this.#loadDb(sql)["COUNT(*)"];
    }

    createOne(model_name, record){
        const columns = Object.keys(record).join(", ");
        const values = Object.values(record).map((x) => this.#checktype(x)).join(", ");

        const sql = `INSERT INTO ${model_name.toUpperCase()} (${columns}) VALUES (${values});`;
        this.#persistDb(sql);
    }

    readOne(model_name, id){
        const sql = `SELECT * FROM ${model_name.toUpperCase()} WHERE id = ${id};`;
        return this.#loadDb(sql);
    }

    readAll(model_name){
        const sql = `SELECT * FROM ${model_name.toUpperCase()};`;
        return this.#loadDbMany(sql);
    }

    deleteOne(model_name, id){
        const sql = `DELETE FROM ${model_name.toUpperCase()} WHERE id = ${id};`;
        const deletedobj = this.readOne(model_name, id);
        this.#persistDb(sql);
        return deletedobj;
    }

    updateOne(model_name, record){

        if (!record.id){throw new Error("id is required");}

        if(this.readOne(model_name, record.id)){
            const columns = Object.keys(record);
            const index_id = columns.indexOf("id");
            const values = Object.values(record);

            const assignments = [];

            for (var i = 0; i < columns.length; i++) {
                if (i !== index_id) {
                    const value = values[i];
                    assignments.push(String(columns[i]) + " = " + this.#checktype(value));
                }
            }
            const str = assignments.join(", ");
            const sql = `UPDATE ${model_name.toUpperCase()} SET ${str} WHERE id = ${values[index_id]};`
            this.#persistDb(sql);   
        }else{
            throw new Error("Object does not exist");
        }
    }

    // suche nach nur einem Parameter
    search(model, search){
        const fields = Object.keys(search);
        const values = Object.values(search).map((x) => this.#checktype(x));
        var filterStatement = "WHERE ";

        for(var i = 0; i<fields.length; i++){
            if((fields[i] != "operator")){
                if(i>0){
                filterStatement += " AND ";
                }
                filterStatement += (fields[i] + search.operator + values[i]);
            }
        }
        var sql = `SELECT * FROM ${model.toUpperCase()} ${filterStatement};`
        return this.#loadDb(sql);
    }

    searchMany(model, search){
        const fields = Object.keys(search);
        const values = Object.values(search).map((x) => this.#checktype(x));
        var filterStatement = "WHERE ";

        for(var i = 0; i<fields.length; i++){
            if((fields[i] != "operator")){
                if(i>0){
                filterStatement += " AND ";
                }
                filterStatement += (fields[i] + search.operator + values[i]);
            }
        }
        var sql = `SELECT * FROM ${model.toUpperCase()} ${filterStatement};`
        return this.#loadDbMany(sql);
    }
    
    //#-private
    
    #loadDb(sql){
        const db = new Database(this.db_path, { readonly: true });
        const result = db.prepare(sql).get();
        db.close();
        return result;
    }

    #persistDb(sql){
        const db = new Database(this.db_path);
        db.prepare(sql).run();
        db.close();
    }

    #checktype(value){
        switch (typeof value){
            case "number": return value;
            case "string": return String("'" + value + "'");
            case "boolean": return value == true ? 1 : 0;
            case "object": return null;
        }
    }

    #loadDbMany(sql){
        const db = new Database(this.db_path, {readonly: true});
        const result = db.prepare(sql).all();
        db.close();
        return result;
    }
}

module.exports = DbHandler;