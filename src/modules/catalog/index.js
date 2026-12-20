import 'server-only';
import { getDataset } from '@/modules/business-metadata';
import { query } from '@/lib/db';
import {
  attributeData,
  catalogData,
  dataSamples,
  defaultDataQualityData,
  defaultLineageData,
  defaultTableProfileData,
  profilingData,
  tableDataQualityData,
  tableDatasetLinks,
  tableDetailData,
  tableLineageData,
  tableProfileData,
} from './mockData';

// The Catalog module's public functions: the only way the rest of the app gets its data.

/** The id of every catalog asset. Needs no request, so it also works at build time. */
export async function getCatalogAssetIds() {
  return catalogData.map(({ id }) => id);
}

/** Every catalog asset. A table linked to a dataset carries that dataset's summary in `dataset`, else null. */
export async function getCatalogAssets() {
  return Promise.all(catalogData.map(async (asset) => ({ ...asset, dataset: await linkedDataset(asset.id) })));
}

/**
 * Drops the catalog's links to a repository record deleted for good (PRD AP-54): the tables linked to a dataset, or the
 * columns linked to a data element, stay in the catalog, unlinked. `kind` is dataset or data_element. Runs in the
 * transaction `db` of the Business Metadata change that deletes it.
 */
export async function unlinkMetadata({ kind, id }, db = { query }) {
  if (kind === 'dataset') await db.query('UPDATE catalog_assets SET dataset_id = NULL WHERE dataset_id = $1', [id]);
  else await db.query('UPDATE catalog_columns SET data_element_id = NULL WHERE data_element_id = $1', [id]);
}

/**
 * What a table takes from the dataset it is linked to in the Metadata Repository: its definition, owner division and
 * confidentiality, read from the repository each time so they stay current. Null when the table isn't linked, or its
 * dataset is archived (AP-54).
 */
async function linkedDataset(id) {
  const datasetId = tableDatasetLinks[id];
  const dataset = datasetId ? await getDataset(datasetId) : null;
  if (!dataset || dataset.archived) return null;
  const { title, definition, ownerDivision, confidentialityLevel } = dataset;
  return { id: dataset.id, title, definition, ownerDivision, confidentialityLevel };
}

/** A catalog asset with everything its detail page shows, or null if there is none. */
export async function getCatalogAsset(id) {
  const asset = catalogData.find((item) => item.id === id);
  if (!asset) return null;

  return {
    ...asset,
    ...tableDetailData[id],
    location: locationOf(asset),
    dataset: await linkedDataset(id),
    attributes: attributeData,
    columnProfile: profilingData,
    profile: tableProfileData[id] ?? defaultTableProfileData,
    quality: tableDataQualityData[id] ?? defaultDataQualityData,
    lineage: tableLineageData[id] ?? defaultLineageFor(asset),
    sampleRows: dataSamples[asset.name] ?? [],
  };
}

/** The sample chain, with its focus node standing for this table. */
function defaultLineageFor(asset) {
  const { focus, nodes } = defaultLineageData;
  return {
    ...defaultLineageData,
    nodes: nodes.map((node) =>
      node.id === focus ? { ...node, label: asset.name, system: asset.source, assetId: asset.id } : node,
    ),
  };
}

// The levels of a catalog path, as ERD question 5 reads it for now: data source / database / schema.
const LOCATION_LEVELS = ['Data source', 'Database', 'Schema'];

/** Where an asset lives, outermost first, ending with the asset itself under its own type. */
function locationOf(asset) {
  const parts = asset.source.split(' / ');
  if (parts.at(-1) !== asset.name) parts.push(asset.name);
  return parts.map((name, i) => ({
    level: i === parts.length - 1 ? asset.type : LOCATION_LEVELS[i] ?? 'Level',
    name,
  }));
}
