#!/usr/bin/env bash

#VIBE CODED

set -euo pipefail

# ============================================================
# Configuration
# ============================================================

UNIPROT_SEARCH_URL="https://rest.uniprot.org/uniprotkb/search"
UNIPROT_TAXONOMY_URL="https://rest.uniprot.org/taxonomy"

OUTPUT_DIR="uniprot_animals"
SPECIES_DIR="${OUTPUT_DIR}/species"
TAXONOMY_DIR="${OUTPUT_DIR}/taxonomy"
LOG_DIR="${OUTPUT_DIR}/logs"

# Maximum number of canonical UniProt entries per organism.
#
# 250 × 50 organisms = at most approximately 12,500 proteins.
# Use 10 during parser development.
LIMIT_PER_SPECIES=250

# Do not request alternatively spliced isoform sequences separately.
# The canonical protein record still contains alternative-product
# annotations where available.
INCLUDE_ISOFORMS="false"

mkdir -p "$SPECIES_DIR"
mkdir -p "$TAXONOMY_DIR"
mkdir -p "$LOG_DIR"

# ============================================================
# Organisms
# Format:
# taxonomy_id|file_name|scientific_name
# ============================================================

ORGANISMS=(
  # ----------------------------------------------------------
  # Mammalia
  # ----------------------------------------------------------
  "9606|homo_sapiens|Homo sapiens"
  "10090|mus_musculus|Mus musculus"
  "10116|rattus_norvegicus|Rattus norvegicus"
  "9598|pan_troglodytes|Pan troglodytes"
  "9544|macaca_mulatta|Macaca mulatta"
  "9913|bos_taurus|Bos taurus"
  "9823|sus_scrofa|Sus scrofa"
  "9615|canis_lupus_familiaris|Canis lupus familiaris"
  "9685|felis_catus|Felis catus"
  "9796|equus_caballus|Equus caballus"
  "9940|ovis_aries|Ovis aries"
  "9925|capra_hircus|Capra hircus"
  "9986|oryctolagus_cuniculus|Oryctolagus cuniculus"

  # ----------------------------------------------------------
  # Aves
  # ----------------------------------------------------------
  "9031|gallus_gallus|Gallus gallus"
  "9103|meleagris_gallopavo|Meleagris gallopavo"
  "8839|anas_platyrhynchos|Anas platyrhynchos"
  "59729|taeniopygia_guttata|Taeniopygia guttata"
  "8932|columba_livia|Columba livia"

  # ----------------------------------------------------------
  # Reptilia
  # ----------------------------------------------------------
  "28377|anolis_carolinensis|Anolis carolinensis"
  "8496|alligator_mississippiensis|Alligator mississippiensis"

  # ----------------------------------------------------------
  # Amphibia
  # ----------------------------------------------------------
  "8355|xenopus_laevis|Xenopus laevis"
  "8364|xenopus_tropicalis|Xenopus tropicalis"

  # ----------------------------------------------------------
  # Actinopterygii
  # ----------------------------------------------------------
  "7955|danio_rerio|Danio rerio"
  "8090|oryzias_latipes|Oryzias latipes"
  "8030|salmo_salar|Salmo salar"
  "31033|takifugu_rubripes|Takifugu rubripes"
  "99883|tetraodon_nigroviridis|Tetraodon nigroviridis"
  "69293|gasterosteus_aculeatus|Gasterosteus aculeatus"
  "8128|oreochromis_niloticus|Oreochromis niloticus"

  # ----------------------------------------------------------
  # Insecta
  # ----------------------------------------------------------
  "7227|drosophila_melanogaster|Drosophila melanogaster"
  "7460|apis_mellifera|Apis mellifera"
  "7159|aedes_aegypti|Aedes aegypti"
  "7165|anopheles_gambiae|Anopheles gambiae"
  "7091|bombyx_mori|Bombyx mori"
  "7070|tribolium_castaneum|Tribolium castaneum"
  "7425|nasonia_vitripennis|Nasonia vitripennis"
  "7029|acyrthosiphon_pisum|Acyrthosiphon pisum"

  # ----------------------------------------------------------
  # Crustacea
  # ----------------------------------------------------------
  "6669|daphnia_pulex|Daphnia pulex"

  # ----------------------------------------------------------
  # Nematoda
  # ----------------------------------------------------------
  "6239|caenorhabditis_elegans|Caenorhabditis elegans"
  "6238|caenorhabditis_briggsae|Caenorhabditis briggsae"
  "54126|pristionchus_pacificus|Pristionchus pacificus"

  # ----------------------------------------------------------
  # Platyhelminthes
  # ----------------------------------------------------------
  "6183|schistosoma_mansoni|Schistosoma mansoni"
  "79327|schmidtea_mediterranea|Schmidtea mediterranea"

  # ----------------------------------------------------------
  # Mollusca
  # ----------------------------------------------------------
  "29159|crassostrea_gigas|Crassostrea gigas"

  # ----------------------------------------------------------
  # Echinodermata
  # ----------------------------------------------------------
  "7668|strongylocentrotus_purpuratus|Strongylocentrotus purpuratus"

  # ----------------------------------------------------------
  # Tunicata
  # ----------------------------------------------------------
  "7719|ciona_intestinalis|Ciona intestinalis"

  # ----------------------------------------------------------
  # Cnidaria
  # ----------------------------------------------------------
  "45351|nematostella_vectensis|Nematostella vectensis"
  "6087|hydra_vulgaris|Hydra vulgaris"

  # ----------------------------------------------------------
  # Porifera
  # ----------------------------------------------------------
  "400682|amphimedon_queenslandica|Amphimedon queenslandica"

  # ----------------------------------------------------------
  # Placozoa
  # ----------------------------------------------------------
  "10228|trichoplax_adhaerens|Trichoplax adhaerens"
)

# ============================================================
# UniProtKB fields
# ============================================================
#
# UniProt REST accepts a comma-separated "fields" parameter for
# TSV and JSON responses.
#
# Not every annotation is present for every protein, especially
# for unreviewed TrEMBL records. Empty cells are expected.
# ============================================================

FIELDS="accession,id,reviewed,protein_name,gene_primary,gene_names,organism_name,organism_id,lineage,lineage_ids,protein_existence,annotation_score,length,mass,sequence,cc_function,cc_catalytic_activity,cc_pathway,cc_subunit,cc_subcellular_location,cc_domain,cc_ptm,cc_similarity,cc_caution,cc_miscellaneous,keyword,keywordid,go,go_id,protein_families,ft_domain,ft_transmem,ft_act_site,ft_binding,ft_variant,xref_proteomes,xref_pdb,xref_alphafolddb,xref_interpro,xref_pfam,xref_ensembl,xref_refseq,xref_string,xref_reactome"

# Remove possible spaces introduced by formatting.
FIELDS="$(printf '%s' "$FIELDS" | tr -d '[:space:]')"

# ============================================================
# Utility functions
# ============================================================

log() {
  printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

count_tsv_records() {
  local file="$1"

  if [[ ! -s "$file" ]]; then
    echo 0
    return
  fi

  local lines
  lines="$(wc -l < "$file" | tr -d '[:space:]')"

  if (( lines <= 1 )); then
    echo 0
  else
    echo $((lines - 1))
  fi
}

download_proteins() {
  local taxon_id="$1"
  local file_name="$2"
  local scientific_name="$3"

  local output_file="${SPECIES_DIR}/${file_name}.tsv"
  local temporary_file="${output_file}.tmp"
  local log_file="${LOG_DIR}/${file_name}.log"

  log "Downloading proteins for ${scientific_name} (${taxon_id})"

  rm -f "$temporary_file"

  if ! curl \
    --http1.1 \
    --fail-with-body \
    --location \
    --silent \
    --show-error \
    --retry 3 \
    --retry-delay 3 \
    --connect-timeout 30 \
    --max-time 600 \
    --get "$UNIPROT_SEARCH_URL" \
    --data-urlencode "query=organism_id:${taxon_id}" \
    --data-urlencode "format=tsv" \
    --data-urlencode "fields=${FIELDS}" \
    --data-urlencode "includeIsoform=${INCLUDE_ISOFORMS}" \
    --data-urlencode "size=${LIMIT_PER_SPECIES}" \
    --output "$temporary_file" \
    2>> "$log_file"
  then
    log "ERROR: Protein request failed for ${scientific_name}"

    if [[ -s "$temporary_file" ]]; then
      {
        echo
        echo "----- UniProt response -----"
        cat "$temporary_file"
        echo
        echo "----------------------------"
      } >> "$log_file"

      echo "UniProt response:"
      cat "$temporary_file"
    fi

    rm -f "$temporary_file"
    return 1
  fi

  if [[ ! -s "$temporary_file" ]]; then
    log "ERROR: Empty protein response for ${scientific_name}"
    return 1
  fi

  if ! head -n 1 "$temporary_file" | grep -q '^Entry'; then
    log "ERROR: Unexpected TSV header for ${scientific_name}"

    {
      echo
      echo "----- Unexpected response -----"
      head -n 10 "$temporary_file"
      echo "-------------------------------"
    } >> "$log_file"

    rm -f "$temporary_file"
    return 1
  fi

  mv "$temporary_file" "$output_file"

  local record_count
  record_count="$(count_tsv_records "$output_file")"

  log "Saved ${record_count} proteins to ${output_file}"
}

download_taxonomy() {
  local taxon_id="$1"
  local file_name="$2"
  local scientific_name="$3"

  local output_file="${TAXONOMY_DIR}/${file_name}.json"
  local temporary_file="${output_file}.tmp"
  local log_file="${LOG_DIR}/${file_name}.log"

  log "Downloading taxonomy for ${scientific_name} (${taxon_id})"

  curl \
    --fail \
    --location \
    --silent \
    --show-error \
    --retry 5 \
    --retry-all-errors \
    --retry-delay 3 \
    --connect-timeout 30 \
    --max-time 120 \
    "${UNIPROT_TAXONOMY_URL}/${taxon_id}" \
    --header "Accept: application/json" \
    --output "$temporary_file" \
    2>> "$log_file"

  if [[ ! -s "$temporary_file" ]]; then
    log "ERROR: Empty taxonomy response for ${scientific_name}"
    rm -f "$temporary_file"
    return 1
  fi

  # Basic JSON validation without requiring jq.
  if ! grep -q '"taxonId"' "$temporary_file"; then
    log "ERROR: Unexpected taxonomy response for ${scientific_name}"
    head -c 500 "$temporary_file" >> "$log_file"
    rm -f "$temporary_file"
    return 1
  fi

  mv "$temporary_file" "$output_file"

  log "Saved taxonomy to ${output_file}"
}

combine_tsv_files() {
  local combined_file="${OUTPUT_DIR}/all_animals.tsv"
  local first_file

  first_file="$(
    find "$SPECIES_DIR" \
      -type f \
      -name '*.tsv' \
      -size +0c \
      | sort \
      | head -n 1
  )"

  if [[ -z "$first_file" ]]; then
    log "ERROR: No TSV files available for merging"
    return 1
  fi

  log "Combining species files"

  head -n 1 "$first_file" > "$combined_file"

  while IFS= read -r file; do
    tail -n +2 "$file" >> "$combined_file"
  done < <(
    find "$SPECIES_DIR" \
      -type f \
      -name '*.tsv' \
      -size +0c \
      | sort
  )

  local combined_records
  combined_records="$(count_tsv_records "$combined_file")"

  log "Combined dataset contains ${combined_records} protein records"
  log "Combined file: ${combined_file}"
}

create_manifest() {
  local manifest_file="${OUTPUT_DIR}/manifest.tsv"

  printf '%s\t%s\t%s\t%s\t%s\n' \
    "taxonomy_id" \
    "scientific_name" \
    "file_name" \
    "protein_count" \
    "download_status" \
    > "$manifest_file"

  for organism in "${ORGANISMS[@]}"; do
    IFS='|' read -r taxon_id file_name scientific_name <<< "$organism"

    local_file="${SPECIES_DIR}/${file_name}.tsv"

    if [[ -s "$local_file" ]]; then
      record_count="$(count_tsv_records "$local_file")"
      status="success"
    else
      record_count=0
      status="failed"
    fi

    printf '%s\t%s\t%s\t%s\t%s\n' \
      "$taxon_id" \
      "$scientific_name" \
      "$file_name" \
      "$record_count" \
      "$status" \
      >> "$manifest_file"
  done

  log "Manifest written to ${manifest_file}"
}

# ============================================================
# Main download process
# ============================================================

successful_species=0
failed_species=0

log "Starting UniProt download"
log "Organisms: ${#ORGANISMS[@]}"
log "Maximum proteins per organism: ${LIMIT_PER_SPECIES}"
log "Reviewed and unreviewed records: enabled"

for organism in "${ORGANISMS[@]}"; do
  IFS='|' read -r taxon_id file_name scientific_name <<< "$organism"

  if download_proteins "$taxon_id" "$file_name" "$scientific_name"; then
    successful_species=$((successful_species + 1))
  else
    failed_species=$((failed_species + 1))
  fi

  # Taxonomy failure should not delete a successful protein download.
  download_taxonomy \
    "$taxon_id" \
    "$file_name" \
    "$scientific_name" \
    || true

  # Be polite to the public API.
  sleep 1
done

combine_tsv_files
create_manifest

log "Download complete"
log "Successful species: ${successful_species}"
log "Failed species: ${failed_species}"