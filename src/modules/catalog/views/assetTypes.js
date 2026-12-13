// Asset types of the Data Catalog: the badge each one gets, and its name in the plural.

export const getTypeBadgeClass = (type) => {
  switch (type) {
    case 'Table': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Stored Procedure': return 'bg-violet-50 text-violet-700 border-violet-200';
    case 'Database': return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'Database Schema': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Service': return 'bg-rose-50 text-rose-700 border-rose-200';
    default: return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const plurals = {
  Table: 'Tables',
  'Stored Procedure': 'Stored Procedures',
  Database: 'Databases',
  'Database Schema': 'Database Schemas',
  Service: 'Services',
};

export const pluralType = (type) => plurals[type] ?? type;
