-- Approvals module: tickets, what they cover, who approves, their decisions and history (docs/ERD.md, Approvals;
-- PRD section 7, AP-1 onwards).

CREATE TABLE approval_tickets (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('dataset', 'data_element')),
  number integer NOT NULL,          -- counts up per kind: DG-DS-1, DG-DE-1
  type text NOT NULL CHECK (type IN ('Submission', 'Edit', 'Deletion', 'Archival', 'Unarchival')),
  submitted_by_id integer NOT NULL REFERENCES users (id) DEFERRABLE,
  submitted_by_division_id integer REFERENCES divisions (id) DEFERRABLE,   -- the one they were in when they sent it (AP-50)
  linked_ticket_id integer REFERENCES approval_tickets (id) DEFERRABLE,   -- the other ticket of the same submission
  revision integer NOT NULL DEFAULT 1,                                     -- +1 each time it is resubmitted
  status text NOT NULL DEFAULT 'waiting'
    CHECK (status IN ('waiting', 'approved', 'rejected', 'retracted', 'archived', 'cancelled')),
  archived_at timestamptz,          -- AP-32, final
  submitted_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz,
  UNIQUE (kind, number)
);

CREATE TABLE approval_items (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ticket_id integer NOT NULL REFERENCES approval_tickets (id) DEFERRABLE,
  subject_type text NOT NULL CHECK (subject_type IN ('dataset_submission', 'data_element_submission')),
  subject_submission_id integer NOT NULL,   -- id of that submission row: in the table subject_type names
  division_id integer NOT NULL REFERENCES divisions (id) DEFERRABLE,   -- the owner division: the branch it goes through
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'retracted')),
  changed_in_revision integer NOT NULL DEFAULT 1,   -- AP-39: the revision that added or changed it
  is_added boolean NOT NULL DEFAULT false,          -- it joined in that revision
  deleted_at timestamptz,                           -- the submitter deleted it while editing (AP-22)
  deleted_by_id integer REFERENCES users (id) DEFERRABLE
);
CREATE INDEX approval_items_ticket_id ON approval_items (ticket_id);
CREATE INDEX approval_items_subject ON approval_items (subject_type, subject_submission_id);

CREATE TABLE approval_steps (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ticket_id integer NOT NULL REFERENCES approval_tickets (id) DEFERRABLE,
  role text NOT NULL CHECK (role IN ('data_steward', 'data_owner', 'metadata_specialist')),
  division_id integer REFERENCES divisions (id) DEFERRABLE,   -- empty for the metadata specialist
  user_id integer REFERENCES users (id) DEFERRABLE,           -- who approves; empty until a specialist takes it
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  CHECK ((role = 'metadata_specialist') = (division_id IS NULL))
);
CREATE INDEX approval_steps_ticket_id ON approval_steps (ticket_id);
CREATE INDEX approval_steps_user_id ON approval_steps (user_id);

-- One decision per step, item and revision, so every revision's decisions are kept.
CREATE TABLE approval_decisions (
  step_id integer NOT NULL REFERENCES approval_steps (id) DEFERRABLE,
  item_id integer NOT NULL REFERENCES approval_items (id) DEFERRABLE,
  revision integer NOT NULL,
  decision text NOT NULL CHECK (decision IN ('approved', 'rejected', 'retracted')),
  is_automatic boolean NOT NULL DEFAULT false,   -- the submitter is that division's steward
  is_skipped boolean NOT NULL DEFAULT false,     -- the division has nobody in that role (AP-48)
  reason text,                                   -- why it was rejected
  decided_by_id integer REFERENCES users (id) DEFERRABLE,   -- empty for a skipped step
  decided_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (step_id, item_id, revision)
);
CREATE INDEX approval_decisions_item_id ON approval_decisions (item_id);

-- What happens to a ticket besides decisions (docs/ERD.md, Ticket history). Holds no text: the page writes the sentence.
CREATE TABLE approval_events (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ticket_id integer NOT NULL REFERENCES approval_tickets (id) DEFERRABLE,
  revision integer NOT NULL,
  event text NOT NULL CHECK (event IN (
    'taken', 'released', 'steps_handed_over', 'retracted', 'archived', 'resubmitted', 'opened_on_resubmit',
    'item_deleted', 'item_removed_from_dataset', 'cancelled'
  )),
  actor_id integer REFERENCES users (id) DEFERRABLE,   -- empty when Mata did it itself
  happened_at timestamptz NOT NULL DEFAULT now(),
  other_ticket_id integer REFERENCES approval_tickets (id) DEFERRABLE,
  item_id integer REFERENCES approval_items (id) DEFERRABLE,
  step_id integer REFERENCES approval_steps (id) DEFERRABLE,
  from_user_id integer REFERENCES users (id) DEFERRABLE,
  to_user_id integer REFERENCES users (id) DEFERRABLE,
  changes jsonb                                         -- resubmitted: what changed, by id
);
CREATE INDEX approval_events_ticket_id ON approval_events (ticket_id);
