-- Business Metadata module: the repository (what was approved) and the submissions (what waits for approval), with
-- drafts (docs/ERD.md, Business Metadata; PRD 6.2, 6.3). Both sets use the field names of the Add Metadata form.

-- ---------- Repository ----------

CREATE TABLE datasets (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  definition text NOT NULL,
  dataset_type_id integer NOT NULL REFERENCES dataset_types (id) DEFERRABLE,
  aliases jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(aliases) = 'array'),
  confidentiality_level_id integer NOT NULL REFERENCES confidentiality_levels (id) DEFERRABLE,
  owner_division_id integer NOT NULL REFERENCES divisions (id) DEFERRABLE,
  owner_id integer REFERENCES users (id) DEFERRABLE,
  steward_id integer REFERENCES users (id) DEFERRABLE,
  technical_metadata text,   -- free text on where the data is stored, until the Data Catalog holds it (PRD 6.2)
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
  -- A platform administrator archived it in the Admin Panel (PRD AP-54): when, and who. Empty while active; kept once
  -- deleted, since only an archived record can be deleted.
  archived_at timestamptz,
  archived_by_id integer REFERENCES users (id) DEFERRABLE,
  -- A platform administrator deleted it (AP-54): when, and who. A deleted record keeps its row, so its tickets still
  -- name it, but nothing shows it any more.
  deleted_at timestamptz,
  deleted_by_id integer REFERENCES users (id) DEFERRABLE,
  created_at timestamptz NOT NULL DEFAULT now(),   -- when its first submission was approved
  updated_at timestamptz NOT NULL DEFAULT now(),   -- when its latest submission was approved: Last Updated
  CHECK ((status <> 'active') = (archived_at IS NOT NULL)),
  CHECK ((status = 'deleted') = (deleted_at IS NOT NULL))
);

CREATE TABLE data_elements (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  definition text NOT NULL,
  aliases jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(aliases) = 'array'),
  example text NOT NULL,
  data_type_id integer NOT NULL REFERENCES data_types (id) DEFERRABLE,
  length text NOT NULL,
  is_pii boolean NOT NULL DEFAULT false,
  confidentiality_level_id integer NOT NULL REFERENCES confidentiality_levels (id) DEFERRABLE,
  data_domain_id integer NOT NULL REFERENCES data_domains (id) DEFERRABLE,
  owner_division_id integer NOT NULL REFERENCES divisions (id) DEFERRABLE,
  producer_division_id integer NOT NULL REFERENCES divisions (id) DEFERRABLE,   -- information only
  owner_id integer REFERENCES users (id) DEFERRABLE,
  steward_id integer REFERENCES users (id) DEFERRABLE,
  business_logic text,
  formulation text,
  data_retention text,
  backup_criteria text,
  restore_criteria text,
  logs_criteria text,
  sla_rules text,
  technical_metadata text,                                  -- as on datasets
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
  archived_at timestamptz,                                  -- as on datasets (AP-54)
  archived_by_id integer REFERENCES users (id) DEFERRABLE,
  deleted_at timestamptz,                                   -- as on datasets (AP-54)
  deleted_by_id integer REFERENCES users (id) DEFERRABLE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status <> 'active') = (archived_at IS NOT NULL)),
  CHECK ((status = 'deleted') = (deleted_at IS NOT NULL))
);
-- Names are unique ignoring case and extra spaces (PRD AP-49). A deleted data element frees its name (AP-54); an
-- archived one keeps it.
CREATE UNIQUE INDEX data_elements_name_unique ON data_elements (lower(regexp_replace(btrim(name), '\s+', ' ', 'g')))
  WHERE status <> 'deleted';

CREATE TABLE dataset_data_elements (
  dataset_id integer NOT NULL REFERENCES datasets (id) DEFERRABLE,
  data_element_id integer NOT NULL REFERENCES data_elements (id) DEFERRABLE,
  position integer NOT NULL,
  PRIMARY KEY (dataset_id, data_element_id)
);
CREATE INDEX dataset_data_elements_data_element_id ON dataset_data_elements (data_element_id);

-- ---------- Submissions ----------

CREATE TABLE dataset_submissions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- The dataset an edit changes, or the one a new dataset became. A deleted dataset keeps its row (AP-54), so this
  -- always points at one.
  dataset_id integer REFERENCES datasets (id) DEFERRABLE,
  title text NOT NULL,
  definition text NOT NULL,
  dataset_type_id integer NOT NULL REFERENCES dataset_types (id) DEFERRABLE,
  aliases jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(aliases) = 'array'),
  confidentiality_level_id integer NOT NULL REFERENCES confidentiality_levels (id) DEFERRABLE,
  owner_division_id integer NOT NULL REFERENCES divisions (id) DEFERRABLE,
  owner_id integer REFERENCES users (id) DEFERRABLE,        -- from the division when submitted; empty without one (AP-48)
  steward_id integer REFERENCES users (id) DEFERRABLE,      -- the same
  technical_metadata text,                                  -- as on datasets
  -- A platform administrator's edit in the Admin Panel, published at once with no ticket (AP-53): who made it, and the
  -- division they were in then (as AP-50). Empty on submissions that go through approval.
  edited_by_id integer REFERENCES users (id) DEFERRABLE,
  edited_by_division_id integer REFERENCES divisions (id) DEFERRABLE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),            -- changes when the submitter edits it before resubmitting
  published_at timestamptz                                  -- when it was copied into the repository
);
CREATE INDEX dataset_submissions_dataset_id ON dataset_submissions (dataset_id);

CREATE TABLE data_element_submissions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  data_element_id integer REFERENCES data_elements (id) DEFERRABLE,   -- as dataset_submissions.dataset_id
  name text NOT NULL,
  definition text NOT NULL,
  aliases jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(aliases) = 'array'),
  example text NOT NULL,
  data_type_id integer NOT NULL REFERENCES data_types (id) DEFERRABLE,
  length text NOT NULL,
  is_pii boolean NOT NULL DEFAULT false,
  confidentiality_level_id integer NOT NULL REFERENCES confidentiality_levels (id) DEFERRABLE,
  data_domain_id integer NOT NULL REFERENCES data_domains (id) DEFERRABLE,
  owner_division_id integer NOT NULL REFERENCES divisions (id) DEFERRABLE,
  producer_division_id integer NOT NULL REFERENCES divisions (id) DEFERRABLE,
  owner_id integer REFERENCES users (id) DEFERRABLE,
  steward_id integer REFERENCES users (id) DEFERRABLE,
  business_logic text,
  formulation text,
  data_retention text,
  backup_criteria text,
  restore_criteria text,
  logs_criteria text,
  sla_rules text,
  technical_metadata text,                                  -- as on datasets
  edited_by_id integer REFERENCES users (id) DEFERRABLE,            -- as on dataset_submissions (AP-53)
  edited_by_division_id integer REFERENCES divisions (id) DEFERRABLE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);
CREATE INDEX data_element_submissions_data_element_id ON data_element_submissions (data_element_id);

-- The data elements of a submitted dataset: each is either picked from the repository or new in this submission.
CREATE TABLE dataset_submission_data_elements (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dataset_submission_id integer NOT NULL REFERENCES dataset_submissions (id) DEFERRABLE,
  data_element_id integer REFERENCES data_elements (id) DEFERRABLE,   -- picked from the repository
  data_element_submission_id integer REFERENCES data_element_submissions (id) DEFERRABLE,
  position integer NOT NULL,
  CHECK (num_nonnulls(data_element_id, data_element_submission_id) = 1)
);
CREATE INDEX dataset_submission_data_elements_submission ON dataset_submission_data_elements (dataset_submission_id);

-- Drafts of Add Metadata, saved as they are: a draft can be half filled in. Never holds approvers.
CREATE TABLE metadata_drafts (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  saved_by_id integer NOT NULL REFERENCES users (id) DEFERRABLE,
  step integer NOT NULL,            -- the step it opens on
  furthest_step integer NOT NULL,   -- the last step reached
  form jsonb NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX metadata_drafts_saved_by_id ON metadata_drafts (saved_by_id);
