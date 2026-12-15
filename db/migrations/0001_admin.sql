-- Admin module: the shared lists, people, and roles and permissions (docs/ERD.md, Shared lists; PRD 4.1, 6.8).
--
-- Conventions for every database update:
--   * Ids are identity columns: the database gives each row its id.
--   * Every foreign key is DEFERRABLE, so a transaction that needs to can check them at commit
--     (SET CONSTRAINTS ALL DEFERRED). Divisions and users point at each other, so those are always checked at commit.
--   * Nothing that records use is deleted: hidden_at and deactivated_at take it out of use instead (AD-5, AD-6).

-- ---------- Lists people pick from ----------

CREATE TABLE data_domains (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text,
  position integer NOT NULL DEFAULT 0,
  hidden_at timestamptz
);

CREATE TABLE data_types (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text,
  position integer NOT NULL DEFAULT 0,
  hidden_at timestamptz
);

CREATE TABLE dataset_types (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text,
  position integer NOT NULL DEFAULT 0,
  hidden_at timestamptz
);

-- Exactly four, C1 to C4 (AD-8).
CREATE TABLE confidentiality_levels (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  label text NOT NULL,
  description text,
  hidden_at timestamptz
);

CREATE TABLE element_categories (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text,
  position integer NOT NULL DEFAULT 0,
  hidden_at timestamptz
);

-- ---------- Divisions and people ----------

CREATE TABLE divisions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  data_steward_id integer,          -- replaced, never cleared (AD-2)
  data_owner_id integer,            -- the person who approves for the division
  hidden_at timestamptz
);

CREATE TABLE users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  division_id integer REFERENCES divisions (id) DEFERRABLE INITIALLY DEFERRED,  -- the division they submit from
  login text NOT NULL UNIQUE,       -- what sign-in matches, once it is built
  password_hash text,               -- scrypt$N$r$p$salt$hash, never the password; empty without a password
  must_change_password boolean NOT NULL DEFAULT false,
  deactivated_at timestamptz
);
CREATE INDEX users_division_id ON users (division_id);

ALTER TABLE divisions
  ADD FOREIGN KEY (data_steward_id) REFERENCES users (id) DEFERRABLE INITIALLY DEFERRED,
  ADD FOREIGN KEY (data_owner_id) REFERENCES users (id) DEFERRABLE INITIALLY DEFERRED;

-- ---------- Roles and permissions (PRD 4.1, AC-1 to AC-7) ----------

CREATE TABLE roles (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  key text NOT NULL UNIQUE,         -- platform_user, data_steward, data_owner, metadata_specialist, platform_administrator
  name text NOT NULL,
  description text,
  role_category text NOT NULL CHECK (role_category IN ('public_role', 'division_role', 'platform_role'))
);

CREATE TABLE permissions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  key text NOT NULL UNIQUE,         -- metadata.view, metadata.submit, metadata.edit, approvals.open, admin.open
  name text NOT NULL,
  description text
);

CREATE TABLE role_permissions (
  role_id integer NOT NULL REFERENCES roles (id) DEFERRABLE,
  permission_id integer NOT NULL REFERENCES permissions (id) DEFERRABLE,
  PRIMARY KEY (role_id, permission_id)
);

-- Members of the two platform_role roles: metadata specialist and platform administrator. The other roles take their
-- members from elsewhere (every active user, or the people divisions name).
CREATE TABLE role_members (
  user_id integer NOT NULL REFERENCES users (id) DEFERRABLE,
  role_id integer NOT NULL REFERENCES roles (id) DEFERRABLE,
  granted_by integer REFERENCES users (id) DEFERRABLE,
  granted_at timestamptz,
  PRIMARY KEY (user_id, role_id)
);
CREATE INDEX role_members_role_id ON role_members (role_id);

-- Every change of who holds a role (AC-7). Removing someone from a role deletes their role_members row; this keeps it.
CREATE TABLE access_change_log (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  changed_by integer NOT NULL REFERENCES users (id) DEFERRABLE,
  changed_at timestamptz NOT NULL DEFAULT now(),
  change text NOT NULL CHECK (change IN ('role added', 'role removed', 'steward replaced', 'owner replaced')),
  user_id integer NOT NULL REFERENCES users (id) DEFERRABLE,          -- whose access changed
  role_id integer NOT NULL REFERENCES roles (id) DEFERRABLE,
  division_id integer REFERENCES divisions (id) DEFERRABLE,           -- for a steward or owner
  before_user_id integer REFERENCES users (id) DEFERRABLE             -- the steward or owner replaced
);

-- AC-1: roles, permissions and which role has which are fixed. Only the database updates that ship with a release of
-- Mata change them, and the seed script when it installs or resets the base data. Both turn on mata.release_update
-- for their own transaction; the app never does, so anything it tries is refused.
CREATE FUNCTION refuse_fixed_table_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF coalesce(current_setting('mata.release_update', true), '') <> 'on' THEN
    RAISE EXCEPTION '% is fixed: only a release of Mata changes it (PRD AC-1)', TG_TABLE_NAME
      USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NULL;
END
$$;

CREATE TRIGGER roles_are_fixed BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON roles
  FOR EACH STATEMENT EXECUTE FUNCTION refuse_fixed_table_change();
CREATE TRIGGER permissions_are_fixed BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON permissions
  FOR EACH STATEMENT EXECUTE FUNCTION refuse_fixed_table_change();
CREATE TRIGGER role_permissions_are_fixed BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON role_permissions
  FOR EACH STATEMENT EXECUTE FUNCTION refuse_fixed_table_change();
