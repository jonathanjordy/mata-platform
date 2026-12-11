import 'server-only';
import {
  attributeData,
  catalogData,
  dataSamples,
  defaultDataQualityData,
  defaultLineageData,
  defaultTableProfileData,
  profilingData,
  tableDataQualityData,
  tableDetailData,
  tableLineageData,
  tableProfileData,
} from './mockData';

// The Catalog module's public functions: the only way the rest of the app gets its data.

export async function getCatalogAssets() {
  return catalogData;
}

/** A catalog asset with everything its detail page shows, or null if there is none. */
export async function getCatalogAsset(id) {
  const asset = catalogData.find((item) => item.id === id);
  if (!asset) return null;

  return {
    ...asset,
    ...tableDetailData[id],
    attributes: attributeData,
    columnProfile: profilingData,
    profile: tableProfileData[id] ?? defaultTableProfileData,
    quality: tableDataQualityData[id] ?? defaultDataQualityData,
    lineage: tableLineageData[id] ?? defaultLineageData,
    sampleRows: dataSamples[asset.name] ?? [],
  };
}
