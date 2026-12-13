import 'server-only';
import { getDataset } from '@/modules/business-metadata';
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
 * What a table takes from the dataset it is linked to in the Metadata Repository: its definition, owner division and
 * confidentiality, read from the repository each time so they stay current. Null when the table isn't linked.
 */
async function linkedDataset(id) {
  const datasetId = tableDatasetLinks[id];
  const dataset = datasetId ? await getDataset(datasetId) : null;
  if (!dataset) return null;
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
