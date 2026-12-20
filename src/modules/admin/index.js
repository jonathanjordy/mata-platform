import 'server-only';
import { isStillUsed, query, transaction } from '@/lib/db';
import { isEmail } from './email';
import { generatePassword, hashPassword, isPassword, passwordStamp } from './password';

// The Admin module's public functions: the divisions, people, roles and lists the rest of Mata is set up with.
// The rules are in section 6.8 of docs/PRD.md; comments name them as AD-1, AD-2 and so on. Who may do what is in
// PRD 4.1 (AC-1 to AC-7).
//
// Stored in PostgreSQL (docs/ERD.md, Shared lists and Roles and permissions). Ids are given out as text, such as "12",
// because pages compare them with what forms send back. People are passed around by id: `actor`, `person` and the
// signed-in person are user ids. Records point at divisions, list values and people by id, so renaming one
// renames it everywhere (AD-7).

const LISTS = {
  dataDomains: 'data_domains',
  dataTypes: 'data_types',
  datasetTypes: 'dataset_types',
  confidentialityLevels: 'confidentiality_levels',
};
// The roles whose members the Admin Panel sets (role_members). The others take their members from elsewhere.
const ROLES = {
  metadataSpecialist: 'metadata_specialist',
  platformAdministrator: 'platform_administrator',
};

const byName = (a, b) => a.name.localeCompare(b.name);
const text = (id) => (id == null ? null : String(id));
/** A database id from what a page sent, or null. */
const toId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};
const required = (value, what) => {
  if (!value?.trim()) throw new Error(`Enter ${what}.`);
  return value.trim();
};
// The same name, ignoring case and spaces around it.
const SAME_NAME = 'lower(btrim(name)) = lower(btrim($1))';

// ---------- Reading ----------

const PEOPLE = `
  SELECT u.id, u.name, u.email, u.division_id, d.name AS division, u.deactivated_at IS NULL AS active,
         EXISTS (SELECT 1 FROM role_members m JOIN roles r ON r.id = m.role_id
                  WHERE m.user_id = u.id AND r.key = 'metadata_specialist') AS is_metadata_specialist,
         EXISTS (SELECT 1 FROM role_members m JOIN roles r ON r.id = m.role_id
                  WHERE m.user_id = u.id AND r.key = 'platform_administrator') AS is_platform_administrator,
         ARRAY(SELECT name FROM divisions WHERE data_steward_id = u.id ORDER BY name) AS steward_of,
         ARRAY(SELECT name FROM divisions WHERE data_owner_id = u.id ORDER BY name) AS owner_of
    FROM users u LEFT JOIN divisions d ON d.id = u.division_id`;

const personView = (row) => ({
  id: text(row.id),
  name: row.name,
  email: row.email,
  divisionId: text(row.division_id),
  division: row.division,
  active: row.active,
  isMetadataSpecialist: row.is_metadata_specialist,
  isPlatformAdministrator: row.is_platform_administrator,
  stewardOf: row.steward_of,
  ownerOf: row.owner_of,
});

const DIVISIONS = `
  SELECT d.id, d.name, d.data_steward_id, s.name AS data_steward, d.data_owner_id, o.name AS data_owner,
         d.hidden_at IS NOT NULL AS hidden,
         (SELECT count(*)::int FROM users u WHERE u.division_id = d.id AND u.deactivated_at IS NULL) AS people
    FROM divisions d
    LEFT JOIN users s ON s.id = d.data_steward_id
    LEFT JOIN users o ON o.id = d.data_owner_id`;

// Any division that isn't hidden can own data (AD-5). One without a data steward or data owner skips that approval
// step, and goes to the metadata specialist when it has neither (PRD AP-48).
const divisionView = (row) => ({
  id: text(row.id),
  name: row.name,
  dataSteward: row.data_steward,
  dataStewardId: text(row.data_steward_id),
  dataOwner: row.data_owner,
  dataOwnerId: text(row.data_owner_id),
  hidden: row.hidden,
  canOwnData: !row.hidden,
  people: row.people,
});

/** The person with user id `id`, or null. */
const findPerson = async (db, id) => {
  const userId = toId(id);
  return userId ? ((await db.query(`${PEOPLE} WHERE u.id = $1`, [userId]))[0] ?? null) : null;
};

/** Every division, by name, with its data steward and data owner. Hidden ones are included and marked. */
export async function getDivisions() {
  return (await query(DIVISIONS)).map(divisionView).sort(byName);
}

/** Everyone, by name, with their division and every role they hold. Deactivated people are included and marked. */
export async function getPeople() {
  return (await query(PEOPLE)).map(personView).sort(byName);
}

/** One person by user id, as getPeople describes them, or null. */
export async function getPerson(id) {
  const row = await findPerson({ query }, id);
  return row ? personView(row) : null;
}

const SIGN_IN = 'SELECT id, password_hash, must_change_password FROM users WHERE deactivated_at IS NULL';

// `stamp` ties a session to the password it was opened with, so a new password ends it (AD-10).
const signInView = (row) => ({
  id: text(row.id),
  stamp: passwordStamp(row.password_hash),
  mustChangePassword: row.must_change_password,
});

/** The active person with this email and password, as { id, stamp, mustChangePassword }, or null (AD-9). */
export async function checkSignIn({ email, password }) {
  const [row] = await query(`${SIGN_IN} AND email = $1`, [email.trim().toLowerCase()]);
  return (await isPassword(password, row?.password_hash)) ? signInView(row) : null;
}

/** The person a session is for, as checkSignIn gives them, or null once they are deactivated (AD-6) or have a new password. */
export async function getActiveUser({ id, stamp }) {
  const [row] = await query(`${SIGN_IN} AND id = $1`, [toId(id)]);
  const person = row && signInView(row);
  return person?.stamp === stamp ? person : null;
}

const SHORTEST_PASSWORD = 8;

/**
 * AD-10: the password someone chooses for themselves, in place of the one Mata made. It doesn't ask for the old one, so
 * it works only while they still have to choose. Returns them as checkSignIn does, for their new session.
 */
export async function choosePassword({ id, password }) {
  return transaction(async (db) => {
    const [row] = await db.query(`${SIGN_IN} AND id = $1 FOR UPDATE`, [toId(id)]);
    if (!row?.must_change_password) throw new Error('You already chose your password. Sign in with it.');
    if (password.length < SHORTEST_PASSWORD) throw new Error(`Use at least ${SHORTEST_PASSWORD} characters.`);
    if (await isPassword(password, row.password_hash)) throw new Error('Choose a password other than the one you signed in with.');
    const [saved] = await db.query(
      `UPDATE users SET password_hash = $2, must_change_password = false WHERE id = $1
       RETURNING id, password_hash, must_change_password`,
      [row.id, await hashPassword(password)],
    );
    return signInView(saved);
  });
}

/** The user ids of the metadata specialist council's active members. */
export async function getMetadataSpecialists() {
  const rows = await query(
    `SELECT u.id FROM users u JOIN role_members m ON m.user_id = u.id JOIN roles r ON r.id = m.role_id
      WHERE r.key = 'metadata_specialist' AND u.deactivated_at IS NULL ORDER BY u.id`,
  );
  return rows.map(({ id }) => text(id));
}

/** Whether `person` may open the Admin Panel (AD-1). */
export async function isPlatformAdministrator(person) {
  const row = await findPerson({ query }, person);
  return Boolean(row?.active && row.is_platform_administrator);
}

/**
 * Whether `person` may add metadata through Add Metadata, and resubmit what they sent (PRD 4.1, `metadata.submit`):
 * the same people who may edit it.
 */
export async function canSubmitMetadata(person) {
  return canEditMetadata(person);
}

/**
 * Whether `person` may edit approved datasets and data elements (PRD 6.2): the data steward or data owner of any
 * division, a metadata specialist, or a platform administrator. What they send is approved like anyone else's (AP-52).
 * It becomes the `metadata.edit` permission (PRD 4.1).
 */
export async function canEditMetadata(id) {
  const person = await findPerson({ query }, id);
  if (!person?.active) return false;
  return (
    person.is_metadata_specialist ||
    person.is_platform_administrator ||
    person.steward_of.length > 0 ||
    person.owner_of.length > 0
  );
}

const listQuery = (list) => {
  const table = LISTS[list];
  if (!table) throw new Error('This list doesn’t exist.');
  // There are always four confidentiality levels, C1 to C4, in that order (AD-8).
  const isLevel = list === 'confidentialityLevels';
  return `SELECT id, name, ${isLevel ? 'label' : 'NULL AS label'}, description, hidden_at IS NOT NULL AS hidden
            FROM ${table} ORDER BY ${isLevel ? 'name' : 'position, id'}`;
};

const valueView = (row) => ({
  id: text(row.id),
  name: row.name,
  label: row.label ?? undefined,
  description: row.description ?? '',
  hidden: row.hidden,
});

/** Every list people pick from, each in its order, hidden values included and marked. */
export async function getListValues() {
  const entries = await Promise.all(
    Object.keys(LISTS).map(async (list) => [list, (await query(listQuery(list))).map(valueView)]),
  );
  return Object.fromEntries(entries);
}

/**
 * What forms offer: each list's visible values, in order (AD-5). Confidentiality levels carry their name too, such as
 * "C4 · Restricted", so submitters know which to pick.
 */
export async function getFormOptions() {
  const lists = await getListValues();
  const visible = (list) => lists[list].filter((value) => !value.hidden);
  return {
    ...Object.fromEntries(Object.keys(LISTS).map((list) => [list, visible(list).map(({ name }) => name)])),
    confidentialityLevels: visible('confidentialityLevels').map(({ name, label }) => ({ value: name, label: `${name} · ${label}` })),
  };
}

/**
 * What a first dataset still needs before anyone can add it (AD-11): 'division' while no division can own data, and
 * 'dataDomain' while no data domain can be picked, which every data element needs. Empty once both exist.
 */
export async function getMissingForMetadata() {
  const [divisions, options] = await Promise.all([getDivisions(), getFormOptions()]);
  return [
    ...(divisions.some((division) => division.canOwnData) ? [] : ['division']),
    ...(options.dataDomains.length > 0 ? [] : ['dataDomain']),
  ];
}

// ---------- Changing ----------

/**
 * Runs a change to the settings as `actor`, in one transaction. AD-1: only an active platform administrator changes
 * settings. Changes wait for each other, so checks such as "at least one administrator" hold.
 */
const asAdministrator = (actor, work) =>
  transaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('mata.admin'))");
    const person = await findPerson(db, actor);
    if (!person?.active || !person.is_platform_administrator) {
      throw new Error('Only platform administrators can change these settings.');
    }
    return work(db, person);
  });

const roleId = async (db, key) => (await db.query('SELECT id FROM roles WHERE key = $1', [key]))[0].id;

/** AC-7: every change of who holds a role is kept. */
const logAccess = async (db, { changedBy, change, userId, roleKey, divisionId = null, beforeUserId = null }) =>
  db.query(
    `INSERT INTO access_change_log (changed_by, change, user_id, role_id, division_id, before_user_id)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [changedBy, change, userId, await roleId(db, roleKey), divisionId, beforeUserId],
  );

const activePerson = async (db, id) => {
  const row = (await db.query('SELECT id, name FROM users WHERE id = $1 AND deactivated_at IS NULL', [id]))[0];
  if (!row) throw new Error('Choose someone who is active.');
  return row;
};

/**
 * Adds a division, or changes one. `dataSteward` and `dataOwner` are person ids. A new name shows wherever the
 * division is used (AD-7). Returns { id, moved }, `moved` being how many tickets went to a new steward or owner.
 *
 * AD-3: steps waiting for a replaced steward or owner move to the new one, in the same transaction, so both are saved or
 * neither. `handOver(change, db)` is the Approvals module's handOverSteps, given { divisionId, role, fromId, toId }; it
 * returns the ids of the tickets it changed.
 */
export async function saveDivision({ id, name, dataSteward, dataOwner }, actor, handOver) {
  if (typeof handOver !== 'function') throw new Error('saveDivision needs the function that hands over waiting steps.');
  return asAdministrator(actor, async (db, admin) => {
    const newName = required(name, 'a name for the division');
    const divisionId = id ? toId(id) : null;
    if ((await db.query(`SELECT 1 FROM divisions WHERE ${SAME_NAME} AND id IS DISTINCT FROM $2`, [newName, divisionId])).length) {
      throw new Error(`There is already a division called ${newName}.`);
    }
    const steward = dataSteward ? await activePerson(db, toId(dataSteward)) : null;
    const owner = dataOwner ? await activePerson(db, toId(dataOwner)) : null;

    if (!id) {
      const [added] = await db.query(
        'INSERT INTO divisions (name, data_steward_id, data_owner_id) VALUES ($1, $2, $3) RETURNING id',
        [newName, steward?.id ?? null, owner?.id ?? null],
      );
      for (const [person, roleKey] of [[steward, 'data_steward'], [owner, 'data_owner']]) {
        if (person) await logAccess(db, { changedBy: admin.id, change: 'role added', userId: person.id, roleKey, divisionId: added.id });
      }
      return { id: text(added.id), moved: 0 };
    }

    const division = (await db.query(`${DIVISIONS} WHERE d.id = $1`, [divisionId]))[0];
    if (!division) throw new Error('This division no longer exists.');
    // AD-2: a role can be handed to someone else, not left empty, so waiting steps always have someone.
    if ((division.data_steward_id && !steward) || (division.data_owner_id && !owner)) {
      throw new Error('A data steward or data owner can be replaced, not removed. Hide the division to stop it owning data.');
    }
    await db.query('UPDATE divisions SET name = $2, data_steward_id = $3, data_owner_id = $4 WHERE id = $1', [
      divisionId, newName, steward?.id ?? null, owner?.id ?? null,
    ]);

    const moved = new Set();
    for (const [role, roleKey, fromId, to] of [
      ['steward', 'data_steward', division.data_steward_id, steward],
      ['owner', 'data_owner', division.data_owner_id, owner],
    ]) {
      if (!to || fromId === to.id) continue;
      await logAccess(db, {
        changedBy: admin.id,
        change: fromId ? `${role} replaced` : 'role added',
        userId: to.id,
        roleKey,
        divisionId,
        beforeUserId: fromId,
      });
      if (!fromId) continue;
      const tickets = await handOver({ divisionId: text(divisionId), role, fromId: text(fromId), toId: text(to.id) }, db);
      tickets.forEach((ticketId) => moved.add(ticketId));
    }
    return { id: text(divisionId), moved: moved.size };
  });
}

/** AD-5: a hidden division can't be picked for anything new, but records keep showing it. */
export async function setDivisionHidden({ id, hidden }, actor) {
  return asAdministrator(actor, async (db) => {
    const { rowCount } = await db.result(
      'UPDATE divisions SET hidden_at = CASE WHEN $2 THEN coalesce(hidden_at, now()) END WHERE id = $1',
      [toId(id), Boolean(hidden)],
    );
    if (!rowCount) throw new Error('This division no longer exists.');
  });
}

/** AD-5: only a division nothing uses can be deleted. `usedBy` counts the records that name it. */
export async function deleteDivision({ id }, actor, usedBy = 0) {
  return asAdministrator(actor, async (db) => {
    const division = (await db.query(`${DIVISIONS} WHERE d.id = $1`, [toId(id)]))[0];
    if (!division) throw new Error('This division no longer exists.');
    const inUse = new Error(`${division.name} is in use, so it can only be hidden.`);
    const [{ members }] = await db.query('SELECT count(*)::int AS members FROM users WHERE division_id = $1', [division.id]);
    if (usedBy > 0 || members > 0) throw inUse;
    try {
      await db.query('DELETE FROM divisions WHERE id = $1', [division.id]);
      await db.query('SET CONSTRAINTS ALL IMMEDIATE');
    } catch (error) {
      if (isStillUsed(error)) throw inUse;
      throw error;
    }
  });
}

/** Gives someone a generated password, to replace at their next sign-in, and returns it. Only its hash is kept (AD-10). */
const givePassword = async (db, userId) => {
  const password = generatePassword();
  await db.query('UPDATE users SET password_hash = $2, must_change_password = true WHERE id = $1', [userId, await hashPassword(password)]);
  return password;
};

/**
 * Adds a person, or changes one's email, name or division. Names are unique, so people can tell each other apart in
 * pickers and ticket histories; a new name shows everywhere they appear (AD-7). So are emails: people sign in with
 * theirs (AD-9). Someone new comes back as { id, password }: the only time their first password is shown.
 */
export async function savePerson({ id, email, name, divisionId }, actor) {
  return asAdministrator(actor, async (db) => {
    const division = (await db.query('SELECT id, name, hidden_at IS NOT NULL AS hidden FROM divisions WHERE id = $1', [toId(divisionId)]))[0];
    if (!division) throw new Error('Choose a division.');
    const newEmail = required(email, 'their email').toLowerCase();
    if (!isEmail(newEmail)) throw new Error('Enter a full email address, such as name@company.com.');
    const newName = required(name, 'their name');
    const personId = id ? toId(id) : null;
    const [sameEmail] = await db.query('SELECT name FROM users WHERE email = $1 AND id IS DISTINCT FROM $2', [newEmail, personId]);
    if (sameEmail) throw new Error(`${sameEmail.name} already uses ${newEmail}.`);
    if ((await db.query(`SELECT 1 FROM users WHERE ${SAME_NAME} AND id IS DISTINCT FROM $2`, [newName, personId])).length) {
      throw new Error(`${newName} is already in Mata.`);
    }

    if (id) {
      const person = (await db.query('SELECT id, division_id FROM users WHERE id = $1', [personId]))[0];
      if (!person) throw new Error('This person no longer exists.');
      if (division.hidden && person.division_id !== division.id) throw new Error(`${division.name} is hidden. Choose another division.`);
      await db.query('UPDATE users SET email = $2, name = $3, division_id = $4 WHERE id = $1', [person.id, newEmail, newName, division.id]);
      return { id: text(person.id) };
    }

    if (division.hidden) throw new Error(`${division.name} is hidden. Choose another division.`);
    const [added] = await db.query('INSERT INTO users (email, name, division_id) VALUES ($1, $2, $3) RETURNING id', [
      newEmail, newName, division.id,
    ]);
    return { id: text(added.id), password: await givePassword(db, added.id) };
  });
}

/**
 * AD-10: a new password for someone who can't sign in, returned as { password }. Their old one stops working and they are
 * signed out everywhere. Administrators can't reset their own: it would sign them out before they saw the new one.
 */
export async function resetPassword({ id }, actor) {
  return asAdministrator(actor, async (db, admin) => {
    const person = await findPerson(db, id);
    if (!person) throw new Error('This person no longer exists.');
    if (!person.active) throw new Error(`${person.name} is deactivated. Reactivate them first.`);
    if (person.id === admin.id) throw new Error('You can’t reset your own password.');
    return { password: await givePassword(db, person.id) };
  });
}

/** AD-1 and AD-4: the platform administrators and the metadata specialist council always keep one active member. */
const assertRoleCanLose = async (db, userId, roleKey) => {
  const [{ others }] = await db.query(
    `SELECT count(*)::int AS others FROM role_members m JOIN roles r ON r.id = m.role_id JOIN users u ON u.id = m.user_id
      WHERE r.key = $1 AND m.user_id <> $2 AND u.deactivated_at IS NULL`,
    [roleKey, userId],
  );
  if (others > 0) return;
  throw new Error(
    roleKey === 'platform_administrator'
      ? 'Mata needs at least one platform administrator.'
      : 'The metadata specialist council needs at least one member.',
  );
};

/** Takes `userId` out of a role and records it (AC-7). */
const removeFromRole = async (db, admin, userId, roleKey) => {
  await db.query('DELETE FROM role_members WHERE user_id = $1 AND role_id = $2', [userId, await roleId(db, roleKey)]);
  await logAccess(db, { changedBy: admin.id, change: 'role removed', userId, roleKey });
};

/**
 * AD-4: someone left the metadata specialist council, so the tickets they took are released in the same transaction:
 * both are saved, or neither. `release(userId, db)` is the Approvals module's releaseTickets, which returns the ids of
 * the tickets it released. Returns how many there were.
 */
const leaveCouncil = async (db, userId, release) => (await release(text(userId), db)).length;

const NEEDS_RELEASE = 'Taking someone off the council needs the function that releases their tickets.';

/**
 * AD-6: deactivates or reactivates a person. Deactivating takes them off every council and group; it is refused while
 * they are a division's data steward or data owner. Returns { released }: how many tickets a metadata specialist had
 * taken, which `release` (see leaveCouncil) gives back to the council (AD-4).
 */
export async function setPersonActive({ id, active }, actor, release) {
  if (typeof release !== 'function') throw new Error(NEEDS_RELEASE);
  return asAdministrator(actor, async (db, admin) => {
    const person = (await db.query(`${PEOPLE} WHERE u.id = $1`, [toId(id)]))[0];
    if (!person) throw new Error('This person no longer exists.');
    if (active) {
      await db.query('UPDATE users SET deactivated_at = NULL WHERE id = $1', [person.id]);
      return { released: 0 };
    }
    if (person.id === admin.id) throw new Error('You can’t deactivate yourself.');
    const looksAfter = [...new Set([...person.steward_of, ...person.owner_of])].sort();
    if (looksAfter.length > 0) {
      throw new Error(`${person.name} looks after ${looksAfter.join(', ')}. Choose someone else for that role first.`);
    }
    const held = Object.values(ROLES).filter((key) =>
      key === 'metadata_specialist' ? person.is_metadata_specialist : person.is_platform_administrator,
    );
    for (const key of held) await assertRoleCanLose(db, person.id, key);
    for (const key of held) await removeFromRole(db, admin, person.id, key);
    await db.query('UPDATE users SET deactivated_at = coalesce(deactivated_at, now()) WHERE id = $1', [person.id]);
    return { released: person.is_metadata_specialist ? await leaveCouncil(db, person.id, release) : 0 };
  });
}

/**
 * Adds a person to a role's members, or takes them off. `role` is metadataSpecialist or platformAdministrator. Returns
 * { released }: how many tickets a metadata specialist who left had taken, which `release` (see leaveCouncil) gives back
 * to the council (AD-4).
 */
export async function setRole({ personId, role, member }, actor, release) {
  if (typeof release !== 'function') throw new Error(NEEDS_RELEASE);
  return asAdministrator(actor, async (db, admin) => {
    const roleKey = ROLES[role];
    if (!roleKey) throw new Error('This role doesn’t exist.');
    const person = (await db.query('SELECT id, name, deactivated_at IS NULL AS active FROM users WHERE id = $1', [toId(personId)]))[0];
    if (!person) throw new Error('This person no longer exists.');
    const isMember = (await db.query(
      'SELECT 1 FROM role_members WHERE user_id = $1 AND role_id = $2',
      [person.id, await roleId(db, roleKey)],
    )).length > 0;

    if (member) {
      if (!person.active) throw new Error(`${person.name} is deactivated.`);
      if (!isMember) {
        await db.query('INSERT INTO role_members (user_id, role_id, granted_by, granted_at) VALUES ($1, $2, $3, now())', [
          person.id, await roleId(db, roleKey), admin.id,
        ]);
        await logAccess(db, { changedBy: admin.id, change: 'role added', userId: person.id, roleKey });
      }
      return { released: 0 };
    }
    if (!isMember) return { released: 0 };
    if (roleKey === 'platform_administrator' && person.id === admin.id) {
      throw new Error('You can’t remove yourself. Another platform administrator has to.');
    }
    await assertRoleCanLose(db, person.id, roleKey);
    await removeFromRole(db, admin, person.id, roleKey);
    return { released: roleKey === 'metadata_specialist' ? await leaveCouncil(db, person.id, release) : 0 };
  });
}

/** The list's table, and the value `id` in it when one is asked for. */
const findValue = async (db, list, id) => {
  const table = LISTS[list];
  if (!table) throw new Error('This list doesn’t exist.');
  if (!id) return { table, value: null };
  const value = (await db.query(`SELECT id, name, hidden_at IS NOT NULL AS hidden FROM ${table} WHERE id = $1`, [toId(id)]))[0];
  if (!value) throw new Error('This value no longer exists.');
  return { table, value };
};

const visibleCount = async (db, table, exceptId = null) =>
  (await db.query(`SELECT count(*)::int AS n FROM ${table} WHERE hidden_at IS NULL AND id IS DISTINCT FROM $1`, [exceptId]))[0].n;

/**
 * Adds a value to a list, or changes one. A new name shows wherever the value is used (AD-7). There are always four
 * confidentiality levels (AD-8).
 */
export async function saveListValue({ list, id, name, label, description }, actor) {
  return asAdministrator(actor, async (db) => {
    const { table, value } = await findValue(db, list, id);
    const isLevel = list === 'confidentialityLevels';
    const newName = required(name, 'a name');
    if ((await db.query(`SELECT 1 FROM ${table} WHERE ${SAME_NAME} AND id IS DISTINCT FROM $2`, [newName, value?.id ?? null])).length) {
      throw new Error(`${newName} is already in this list.`);
    }
    const about = description?.trim() ?? '';
    const called = isLevel ? required(label, 'what the level is called') : null;

    if (!value) {
      if (isLevel) throw new Error('A new confidentiality level needs a new badge color in the design system first.');
      await db.query(
        `INSERT INTO ${table} (name, description, position)
         VALUES ($1, $2, (SELECT coalesce(max(position), 0) + 1 FROM ${table}))`,
        [newName, about],
      );
      return;
    }
    if (isLevel) {
      await db.query(`UPDATE ${table} SET name = $2, description = $3, label = $4 WHERE id = $1`, [value.id, newName, about, called]);
    } else {
      await db.query(`UPDATE ${table} SET name = $2, description = $3 WHERE id = $1`, [value.id, newName, about]);
    }
  });
}

/** Puts a list in a new order, which is the order forms offer it in. `ids` names every value of the list once. */
export async function setListOrder({ list, ids }, actor) {
  return asAdministrator(actor, async (db) => {
    const { table } = await findValue(db, list);
    if (list === 'confidentialityLevels') throw new Error('Confidentiality levels always go from C1 to C4.');
    const current = new Set((await db.query(`SELECT id FROM ${table}`)).map(({ id }) => id));
    const ordered = (ids ?? []).map(toId);
    if (ordered.length !== current.size || new Set(ordered).size !== ordered.length || ordered.some((id) => !current.has(id))) {
      throw new Error('The list changed while you were moving it. Try again.');
    }
    await db.query(
      `UPDATE ${table} t SET position = o.position FROM unnest($1::int[]) WITH ORDINALITY AS o(id, position) WHERE t.id = o.id`,
      [ordered],
    );
  });
}

/** AD-5: a hidden value disappears from new picks but still shows on the records that have it. */
export async function setListValueHidden({ list, id, hidden }, actor) {
  return asAdministrator(actor, async (db) => {
    const { table, value } = await findValue(db, list, id);
    if (!value) throw new Error('This value no longer exists.');
    if (hidden && (await visibleCount(db, table, value.id)) === 0) throw new Error('A list needs at least one value people can pick.');
    await db.query(`UPDATE ${table} SET hidden_at = CASE WHEN $2 THEN coalesce(hidden_at, now()) END WHERE id = $1`, [
      value.id, Boolean(hidden),
    ]);
  });
}

/** AD-5: only a value nothing uses can be deleted. `usedBy` counts the records that use it. */
export async function deleteListValue({ list, id }, actor, usedBy = 0) {
  return asAdministrator(actor, async (db) => {
    const { table, value } = await findValue(db, list, id);
    if (!value) throw new Error('This value no longer exists.');
    if (list === 'confidentialityLevels') throw new Error('There are always four confidentiality levels.');
    const inUse = new Error(`${value.name} is in use, so it can only be hidden.`);
    if (usedBy > 0) throw inUse;
    if (!value.hidden && (await visibleCount(db, table, value.id)) === 0) {
      throw new Error('A list needs at least one value people can pick.');
    }
    try {
      await db.query(`DELETE FROM ${table} WHERE id = $1`, [value.id]);
      await db.query('SET CONSTRAINTS ALL IMMEDIATE');
    } catch (error) {
      if (isStillUsed(error)) throw inUse;
      throw error;
    }
  });
}
