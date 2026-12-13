import Field from '@/components/Field';

const Person = ({ name, division }) => (
  <>
    <span className="block font-medium">{name ?? 'N/A'}</span>
    {division && <span className="block text-xs text-gray-500">{division}</span>}
  </>
);

/** The governance panel beside a dataset or data element. `ownerDivision` is the data owner's division. */
const GovernanceSidebar = ({ governance, ownerDivision, confidentialityLevel }) => (
  <aside
    className="bg-white rounded-lg border border-gray-200 p-6 lg:sticky lg:top-24 lg:self-start"
    data-testid="governance-sidebar"
  >
    <h2 className="text-lg font-semibold text-[#1A1A1A]">Governance Information</h2>

    <dl className="flex items-center justify-between gap-4 mt-4">
      <dt className="text-xs font-medium text-gray-500">Confidentiality Level</dt>
      <dd>
        <span className={`badge badge-c${confidentialityLevel.slice(-1)}`}>{confidentialityLevel}</span>
      </dd>
    </dl>

    <section className="mt-6 pt-6 border-t border-gray-200">
      <h3 className="text-sm font-semibold text-[#1A1A1A] mb-4">Approval Info</h3>
      <dl className="space-y-4">
        <Field label="Data Owner">
          <Person name={governance.dataOwnerName} division={ownerDivision} />
        </Field>
        <Field label="Data Steward">
          <Person name={governance.dataSteward} />
        </Field>
        <Field label="Metadata Specialist">
          <Person name={governance.metadataSpecialist} />
        </Field>
        <Field label="Approved Date">{governance.approvedDate}</Field>
      </dl>
    </section>

    <section className="mt-6 pt-6 border-t border-gray-200">
      <h3 className="text-sm font-semibold text-[#1A1A1A] mb-4">Submission Info</h3>
      <dl className="space-y-4">
        <Field label="Submitted By">
          <Person name={governance.submittedBy} division={governance.submittedByDivision} />
        </Field>
        <Field label="Submitted Date">{governance.submittedDate}</Field>
      </dl>
    </section>
  </aside>
);

export default GovernanceSidebar;
