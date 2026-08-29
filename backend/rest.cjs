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

//CREATE
app.post('/create/:modelname', (req, res, next) => {
    const modelName = StringNormalizer.normalize(req.params.modelname);
    const body = req.body;
    const modelObj = modelName=="Organism" ? organism:protein;
    modelObj.createOne(body);

    res.status(200).json(body);
});

//GET
app.get('/main/leadingContent', (req, res, next) =>{
    const sunburstData = analytics.getDataSunburst();
    const stats = analytics.getStats();
    res.status(200).json({
        sunburstData: sunburstData,
        stats: stats
    });
});

//all
app.get('/readMany/:modelname', (req, res, next) => {
    const modelName = normalize(req.params.modelname);
    const modelObj = getCorrectModelObject(models, modelName);
    const found = modelObj.readAll();
    res.status(200).json(found);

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