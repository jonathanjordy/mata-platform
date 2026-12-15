-- Catalog module: data sources, scans, and the tables and columns they found (docs/ERD.md, Catalog; PRD 6.5, 6.6).
-- The scanner fills it, except for the tags and glossary links people add.

CREATE TABLE data_sources (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  db_type text NOT NULL CHECK (db_type IN ('postgresql', 'mssql', 'oracle')),
  host text NOT NULL,
  port integer NOT NULL,
  database_name text NOT NULL,
  username text NOT NULL,           -- a read-only account
  password_env text NOT NULL        -- the name of the setting that holds the password, never the password
);

CREATE TABLE scans (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  data_source_id integer NOT NULL REFERENCES data_sources (id) DEFERRABLE,
  status text NOT NULL CHECK (status IN ('running', 'succeeded', 'failed')),
  started_by text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,          -- empty while running
  error text                        -- why it failed
);
-- Only one scan runs at a time.
CREATE UNIQUE INDEX scans_one_running ON scans (status) WHERE status = 'running';

CREATE TABLE catalog_assets (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  data_source_id integer REFERENCES data_sources (id) DEFERRABLE,   -- empty for services
  type text NOT NULL CHECK (type IN ('Table', 'Stored Procedure', 'Database', 'Database Schema', 'Service')),
  database_name text,
  schema_name text,
  name text NOT NULL,
  dataset_id integer REFERENCES datasets (id) DEFERRABLE,           -- the linked dataset, tables only
  last_scan_id integer REFERENCES scans (id) DEFERRABLE,            -- the last scan that saw it
  -- Scanning again updates a table instead of adding a copy.
  UNIQUE NULLS NOT DISTINCT (data_source_id, type, database_name, schema_name, name)
);

CREATE TABLE catalog_columns (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  asset_id integer NOT NULL REFERENCES catalog_assets (id) DEFERRABLE,
  position integer NOT NULL,        -- column order
  name text NOT NULL,
  data_type text NOT NULL,
  tags jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(tags) = 'array'),
  data_element_id integer REFERENCES data_elements (id) DEFERRABLE, -- the Glossary link
  UNIQUE (asset_id, name)
);
CREATE INDEX catalog_columns_data_element_id ON catalog_columns (data_element_id);
