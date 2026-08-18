# Lab Book

## Data Structure of crawled data from uniprot:
uniprot_animals/
├── all_animals.tsv
├── manifest.tsv
├── species/
│   ├── homo_sapiens.tsv
│   ├── mus_musculus.tsv
│   ├── gallus_gallus.tsv
│   └── ...
├── taxonomy/
│   ├── homo_sapiens.json
│   ├── mus_musculus.json
│   ├── gallus_gallus.json
│   └── ...
└── logs/
    ├── homo_sapiens.log
    ├── mus_musculus.log
    └── ...


create sqlite scheme
sqlite3 protein_warehouse.db < scheme.sql




init react vite 

npm create vite@latest frontend -- --template react
cd frontend
npm install
npm run dev