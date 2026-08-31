const [WarehouseAnalytics, Protein, Organism, Taxonomy, GO] = require("./orm/orm");
const dbHandler = require("./orm/shandler");
const path = require("path");
const express = require("express");

//INSTANCES
const app = express();
const db = new dbHandler(path.join(__dirname, "./db/protein_warehouse.db"));
const protein = new Protein(db);
const analytics = new WarehouseAnalytics(db);
const taxonomy = new Taxonomy(db);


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

    console.log({query, filters, pagination, order});
    const result = analytics.globalSearch(
        query,
        filters,
        { limit, offset },
        order
    );
    res.status(200).json(result);
});

app.post("/api/getTaxonomyFor/:taxon_id", (req, res, next) =>{
    const subtree = taxonomy.getSubtree(req.params.taxon_id);
    res.status(200).json(subtree);
});

app.get('/api/getProteinsForTaxon/:taxon_id', (req, res, next) => {
    const proteins = taxonomy.getProteinsForTaxon(Number(req.params.taxon_id));
    res.status(200).json({
        items: proteins,
        total: proteins.length
    });
});

app.post('/api/updateProtein', (req, res, next) => {
    const record = req.body;
    protein.updateOne(record);
    res.status(200).json({ success: true });
});

app.get('/api/getProteinDetails/:id', (req, res, next) => {
    const result = protein.readOne(req.params.id);
    res.status(200).json(result);
});

app.get('/api/getProteinColumns', (req, res, next) => {
    const columns = protein.getColumns();
    res.status(200).json(columns);
});

app.post('/api/createProtein', (req, res, next) => {
    protein.createOne(req.body);
    res.status(200).json({ success: true });
});

app.delete('/api/deleteProtein/:id', (req, res, next) => {
    protein.deleteOne(req.params.id);
    res.status(200).json({ success: true });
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