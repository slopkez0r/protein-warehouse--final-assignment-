const [WarehouseAnalytics, Protein, Organism, Taxonomy, GO] = require("./orm/orm");
const dbHandler = require("./orm/shandler");
const path = require("path");
const express = require("express");

//INSTANCES
const app = express();
const db = new dbHandler(path.join(__dirname, "./db/protein_warehouse.db"));
const organism = new Organism(db);
const protein = new Protein(db);
const analytics = new WarehouseAnalytics(db);
const taxonomy = new Taxonomy(db);
const go = new GO(db);


//PARAMS
app.use(express.json());
const port = 3000;

//GET
app.get('/api/leadingContent', (req, res, next) =>{
    const sunburstData = analytics.getDataSunburst();
    const stats = analytics.getStats();
    res.status(200).json({
        sunburstData: sunburstData,
        stats: stats
    });
});

app.get('/api/getFiltersRange', (req, res, next) =>{
    const lengthRange = protein.getLengthRange();
    const massRange = protein.getMassRange();

    res.status(200).json({
        lengthRange: lengthRange,
        massRange: massRange
    });
});


app.post("/api/searchProteins", (req, res, next) => {
    const {
        query = "",
        filters = {},
        pagination = {},
        order
    } = req.body ?? {};

    const requestedLimit = Number(pagination.limit);
    const requestedOffset = Number(pagination.offset);

    const limit = Number.isInteger(requestedLimit)
        ? Math.min(Math.max(requestedLimit, 1), 100)
        : 25;

    const offset = Number.isInteger(requestedOffset)
        ? Math.max(requestedOffset, 0)
        : 0;

    const result = analytics.globalSearch(
        query,
        filters,
        { limit, offset },
        order
    );
    res.status(200).json(result);
});

//ERROR Middleware
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        error: err.message
    });
});

app.listen(port, ()=>{
    console.log(`server is listening on port: ${port}`);
});