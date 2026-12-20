import { GuardedLink } from '@/components/NavigationGuard';
import { Archive, Building2, FilePenLine, FilePlus2, FileSpreadsheet, KeyRound, Lock, Shapes, ShieldCheck, Table2, Type, Users } from 'lucide-react';
import { buttonClass } from '@/components/Button';
import { SectionHeader } from './AdminParts';
import DivisionsSection from './DivisionsSection';
import ListSection from './ListSection';
import RoleSection from './RoleSection';
import { ARCHIVE_METADATA_INFO, EDIT_METADATA_INFO, LIST_INFO, MANUAL_ENTRY_INFO, ROLE_INFO } from './sectionInfo';
import UsersSection from './UsersSection';

// The sidebar, in the groups of PRD 6.8. Each section has the id used in the URL: /admin?section=<id>.
const GROUPS = [
  {
    name: 'Metadata Records',
    sections: [
      { id: 'manual-entry', name: MANUAL_ENTRY_INFO.title, icon: FilePlus2 },
      { id: 'edit-metadata', name: EDIT_METADATA_INFO.title, icon: FilePenLine },
      { id: 'archive-metadata', name: ARCHIVE_METADATA_INFO.title, icon: Archive },
    ],
  },
  {
    name: 'People and Access',
    sections: [
      { id: 'divisions', name: 'Divisions', icon: Building2, count: ({ divisions }) => divisions.filter((d) => !d.hidden).length },
      { id: 'users', name: 'Users', icon: Users, count: ({ people }) => people.filter((p) => p.active).length },
      ...[
        { id: 'metadata-specialists', role: 'metadataSpecialist', icon: ShieldCheck },
        { id: 'platform-administrators', role: 'platformAdministrator', icon: KeyRound },
      ].map((section) => ({
        ...section,
        name: ROLE_INFO[section.role].title,
        count: ({ people }) => people.filter((p) => p.active && p[ROLE_INFO[section.role].flag]).length,
      })),
    ],
  },
  {
    name: 'Metadata Lists',
    sections: [
      { id: 'data-domains', list: 'dataDomains', icon: Shapes },
      { id: 'data-types', list: 'dataTypes', icon: Type },
      { id: 'dataset-types', list: 'datasetTypes', icon: Table2 },
      { id: 'confidentiality-levels', list: 'confidentialityLevels', icon: Lock },
    ].map((section) => ({
      ...section,
      name: LIST_INFO[section.list].title,
      count: ({ lists }) => lists[section.list].filter((v) => !v.hidden).length,
    })),
  },
];
const SECTIONS = GROUPS.flatMap(({ sections }) => sections);
const FIRST_OPEN = 'divisions'; // What /admin opens on

/** The sections down the left side, in groups. On phones they are a row that scrolls sideways above the content. */
const SectionNav = ({ activeId, data }) => (
  <aside
    className="lg:w-72 lg:shrink-0 lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto px-4 py-6 lg:p-6 bg-gray-50 border-b lg:border-b-0 lg:border-r border-gray-200"
    data-testid="admin-sidebar"
  >
    <p className="px-2 lg:px-0 text-base font-semibold text-[#1A1A1A]">Admin Panel</p>

    <nav className="mt-4 lg:mt-6 -mx-4 px-4 lg:mx-0 lg:px-0 overflow-x-auto" aria-label="Admin Panel sections">
      <div className="flex lg:flex-col gap-2 lg:gap-6 w-max lg:w-auto">
        {GROUPS.map((group) => (
          <div key={group.name} className="flex lg:block gap-2">
            <p className="hidden lg:block mb-2 px-4 text-xs font-semibold text-gray-500">{group.name}</p>
            <ul className="flex lg:flex-col gap-2 lg:gap-1">
              {group.sections.map(({ id, name, icon: Icon, count }) => {
                const active = id === activeId;
                return (
                  <li key={id}>
                    {/* Guarded, so a section with unsaved changes can ask before it is left. */}
                    <GuardedLink
                      href={`/admin?section=${id}`}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 min-h-12 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                        active ? 'bg-accent text-accent-foreground shadow-sm' : 'text-gray-600 hover:bg-white hover:text-[#1A1A1A]'
                      }`}
                      data-testid={`admin-nav-${id}`}
                    >
                      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span className="flex-1">{name}</span>
                      {count && <span className={`text-xs ${active ? 'text-[#1A1A1A]' : 'text-gray-500'}`}>{count(data)}</span>}
                    </GuardedLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  </aside>
);

/**
 * PRD 6.8: the Admin Panel. `data` holds { divisions, people, lists, openWork, currentUser }, with `usedBy` on each
 * division and list value; `actions` holds the server actions each section calls. `manualEntry` is
 * the form of the Manual Entry section, `editMetadata` the content of the Edit Metadata section, and `archiveMetadata`
 * that of Archive Metadata: they belong to the Business Metadata module, so the page passes them in.
 */
const AdminPanel = ({ sectionId, data, actions, manualEntry, editMetadata, archiveMetadata }) => {
  const section = SECTIONS.find(({ id }) => id === (sectionId ?? FIRST_OPEN)) ?? SECTIONS.find(({ id }) => id === FIRST_OPEN);
  const { divisions, people, lists, openWork, currentUser } = data;

  let content;
  if (section.id === 'divisions') {
    content = (
      <DivisionsSection
        divisions={divisions}
        people={people}
        waiting={openWork.waiting}
        onSave={actions.saveDivision}
        onSetHidden={actions.setDivisionHidden}
        onDelete={actions.deleteDivision}
      />
    );
  } else if (section.id === 'users') {
    content = (
      <UsersSection
        people={people}
        divisions={divisions}
        taken={openWork.taken}
        currentUser={currentUser}
        onSave={actions.savePerson}
        onResetPassword={actions.resetPassword}
        onSetActive={actions.setPersonActive}
      />
    );
  } else if (section.id === 'manual-entry') {
    content = (
      <>
        <SectionHeader
          title={MANUAL_ENTRY_INFO.title}
          description={MANUAL_ENTRY_INFO.description}
          action={
            // Guarded, so a form with something typed in it can ask before it is left.
            <GuardedLink href="/admin/bulk-upload" className={buttonClass('secondary')} data-testid="bulk-upload-button">
              <FileSpreadsheet className="w-5 h-5 text-gray-500" aria-hidden="true" />
              Bulk Upload
            </GuardedLink>
          }
        />
        {manualEntry}
      </>
    );
  } else if (section.id === 'edit-metadata') {
    content = (
      <>
        <SectionHeader title={EDIT_METADATA_INFO.title} description={EDIT_METADATA_INFO.description} />
        {editMetadata}
      </>
    );
  } else if (section.id === 'archive-metadata') {
    content = (
      <>
        <SectionHeader title={ARCHIVE_METADATA_INFO.title} description={ARCHIVE_METADATA_INFO.description} />
        {archiveMetadata}
      </>
    );
  } else if (section.role) {
    content = (
      <RoleSection key={section.role} role={section.role} people={people} taken={openWork.taken} currentUser={currentUser} onSetRole={actions.setRole} />
    );
  } else {
    content = (
      <ListSection
        key={section.list}
        list={section.list}
        values={lists[section.list]}
        onSave={actions.saveListValue}
        onReorder={actions.setListOrder}
        onSetHidden={actions.setListValueHidden}
        onDelete={actions.deleteListValue}
      />
    );
  }

  return (
    <div className="lg:flex min-h-[calc(100dvh-4rem)] bg-white" data-testid="admin-panel-page">
      <SectionNav activeId={section.id} data={data} />
      <div className="flex-1 min-w-0 px-6 py-8 md:p-12">
        <div className="max-w-5xl mx-auto animate-fade-in" data-testid={`admin-section-${section.id}`}>
          {content}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
