const [Protein, Organism] = require("../orm/orm");
const dbHandler = require("../orm/shandler");
const path = require("path");
const express = require("express");
const [StringNormalizer] = require("../orm/assist");

//INSTANCES
const app = express();
const db = new dbHandler(path.join(__dirname, "../db/protein_warehouse.db"));
const organism = new Organism(db);
const protein = new Protein(db);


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

//all
app.get('/readMany/:modelname', (req, res, next) => {
    const modelName = normalize(req.params.modelname);
    const modelObj = getCorrectModelObject(models, modelName);
    const found = modelObj.readAll();
    res.status(200).json(found);

});

app.get('/count/:modelname', (req, res, next) => {
    const modelName = path.normalize(req.params.modelname);
    const modelObj = modelName=="Organism" ? organism:protein;
    res.status(200).json(modelObj.getCount());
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