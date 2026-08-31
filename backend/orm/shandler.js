const path = require("path");
const Database = require("better-sqlite3");

class DbHandler{


    constructor(db_path){
        this.db_path = db_path
    }

    getColumns(model_name){
        const sql = `PRAGMA table_info(${model_name});`;
        return this.#loadDbMany(sql, []).map(col => ({
            name: col.name,
            type: col.type,
            notNull: !!col.notnull,
            primaryKey: !!col.pk
        }));
    }

    getMax(model_name, col_name){
        const sql = `SELECT MAX(${col_name}) FROM ${model_name}`;
        return this.#loadDb(sql)[`MAX(${col_name})`];
    }

    getMin(model_name, col_name){
        const sql = `SELECT MIN(${col_name}) FROM ${model_name}`;
        return this.#loadDb(sql)[`MIN(${col_name})`];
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

    countMany(model, search){
        const countSearch = {
            ...search,
            order: undefined,
            pagination: undefined
        };
        const rows = this.searchMany(model, countSearch, ["COUNT(*) AS total"]);

        return rows[0]?.total ?? 0;
    }

    createOne(model_name, record){
        const columns = Object.keys(record).join(", ");
        const values = Object.values(record).map((x) => this.#checktype(x)).join(", ");

        const sql = `INSERT INTO ${model_name.toUpperCase()} (${columns}) VALUES (${values});`;
        this.#persistDb(sql);
    }

    readOne(model_name, id, id_column){
        const sql = `SELECT * FROM ${model_name.toUpperCase()} WHERE ${id_column} = ${this.#checktype(id)};`;
        console.log(sql);
        return this.#loadDb(sql);
    }

    readAll(model_name){
        const sql = `SELECT * FROM ${model_name.toUpperCase()};`;
        return this.#loadDbMany(sql);
    }

    deleteOne(model, search){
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
        var sql = `DELETE FROM ${model.toUpperCase()} ${filterStatement};`
        this.#persistDb(sql);
    }

    updateOne(model_name, record, id_field){

        if (!record[id_field]){throw new Error("id is required");}

        if(this.readOne(model_name, record[id_field], id_field)){
            const columns = Object.keys(record);
            const index_id = columns.indexOf(`${id_field}`);
            const values = Object.values(record);

            const assignments = [];

            for (var i = 0; i < columns.length; i++) {
                if (i !== index_id) {
                    const value = values[i];
                    assignments.push(String(columns[i]) + " = " + this.#checktype(value));
                }
            }
            const str = assignments.join(", ");
            const sql = `UPDATE ${model_name.toUpperCase()} SET ${str} WHERE ${id_field} = ${this.#checktype(values[index_id])};`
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

    searchMany(model, search, returnFields = null,){
        const params = [];

        const fields = returnFields?.length ? returnFields.join(", ") : "*";

        var statement = `SELECT ${fields} FROM ${model} `;
        
        const q = search.query;
        const f = search.filters;
        const o = search.order;
        if(q?.textSearch?.trim()){
            const query = [];
            for(const field of q.referenceFields){
                params.push(`%${q.textSearch}%`);
                query.push(`${field} LIKE ?`);
            }
            statement += ` WHERE (${query.join(" OR ")}) `;
            if(f){
                statement += " AND ";
            }
            
        }
        
        if(f && Object.keys(f).length > 0){
            const filters = [];
            for(const [filter, body] of Object.entries(f)){
                if(filter.includes("_range")){
                    const field = filter.replace("_range", "");
                    params.push(body.min);
                    params.push(body.max);
                    filters.push(`${field} >= ? AND ${field} <= ?`);
                }else if(body.operator === "IN"){
                    if(!Array.isArray(body.value) || body.value.length === 0){
                        return [];
                    }
                    const placeholders = body.value.map(()=>"?").join(", ");
                    params.push(...body.value);
                    filters.push(`${filter} IN  (${placeholders})`);
                }else{
                    params.push(body.value);
                    filters.push(`${filter} ${body.operator} ?`);
                }
            }
            if(!statement.includes("WHERE")){
                statement += "WHERE ";
            }
            statement += `${filters.join(" AND ")}`;
        }

        if(o){
            statement += `ORDER BY ${o.field} ${o.direction.toUpperCase()} `;
        }

        const p = search.pagination;
        if(p){
            params.push(p.limit);
            params.push(p.offset);
            statement += `LIMIT ? OFFSET ?`;
        }
        console.log(params);
        console.log(statement);
        return this.#loadDbMany(statement, params);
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
            case "object": return "NULL";
            case "undefined": return "NULL";
        }
    }

    #loadDbMany(sql, params){
        const db = new Database(this.db_path, {readonly: true});
        const result = db.prepare(sql).all(...params);
        db.close();
        return result;
    }
}

module.exports = DbHandler;

/*
const search = {
    query: {
        textSearch: "insulin",
        referenceFields: ["protein_name", "function", "pathway", "domain", "protein_families", "keywords", "gene_names"]
    },

    filters: {
        taxon_id: {
            operator: "=",
            value: 9606
        },
        reviewed: {
            operator: "=",
            value: true
        },
        length_range: {
            min: 50,
            max: 500
        },
        annotationScore: {
            operator: "=",
            value: 5
        },
        existence: {
            operator: "=",
            value: "Evidence at protein level"
        },
        mass_range: {
            min: 10,
            max: 100
        },
        go_type: {
            operator: "=",
            value: "GO:0005179"
        }
    },

    order: {
        field: "entry",
        direction: "asc"
    },

    pagination: {
        limit: 50,
        offset: 0
    }
}


const testSH = new DbHandler(path.join(__dirname, "../db/protein_warehouse.db"));
console.log(testSH.searchManyNew("protein", search));

*/