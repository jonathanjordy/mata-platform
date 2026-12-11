// Mock data for the Approvals module. Only index.js reads this file.

export const submissions = [
  {
    id: 'DG-ED-100',
    date: '1 July 2023',
    type: 'Deletion',
    checker: { name: 'John Doe', status: 'approved' },
    dataOwners: [
      { name: 'RPT', status: 'pending' },
      { name: 'PPM', status: 'pending' }
    ],
    metadataSpecialist: { name: 'June Doe', status: 'pending' },
    deptHead: { name: 'Jack Doe', status: 'pending' }
  },
  {
    id: 'DG-ED-101',
    date: '3 July 2023',
    type: 'Submission',
    checker: { name: 'Sarah Smith', status: 'approved' },
    dataOwners: [
      { name: 'Finance', status: 'approved' }
    ],
    metadataSpecialist: { name: 'Mike Johnson', status: 'approved' },
    deptHead: { name: 'Lisa Brown', status: 'pending' }
  },
  {
    id: 'DG-ED-102',
    date: '5 July 2023',
    type: 'Archival',
    checker: { name: 'Tom Wilson', status: 'approved' },
    dataOwners: [
      { name: 'IT', status: 'pending' },
      { name: 'OPS', status: 'pending' }
    ],
    metadataSpecialist: { name: 'Emma Davis', status: 'pending' },
    deptHead: { name: 'Robert Lee', status: 'pending' }
  },
  {
    id: 'DG-ED-103',
    date: '8 July 2023',
    type: 'Submission',
    checker: { name: 'Alice Chen', status: 'approved' },
    dataOwners: [
      { name: 'HR', status: 'approved' }
    ],
    metadataSpecialist: { name: 'David Kim', status: 'approved' },
    deptHead: { name: 'Nancy Wu', status: 'approved' }
  },
  {
    id: 'DG-ED-104',
    date: '10 July 2023',
    type: 'Unarchival',
    checker: { name: 'Peter Jones', status: 'approved' },
    dataOwners: [
      { name: 'Marketing', status: 'pending' }
    ],
    metadataSpecialist: { name: 'Sophie Taylor', status: 'pending' },
    deptHead: { name: 'Chris Martin', status: 'pending' }
  },
  {
    id: 'DG-ED-105',
    date: '12 July 2023',
    type: 'Deletion',
    checker: { name: 'Rachel Green', status: 'approved' },
    dataOwners: [
      { name: 'Legal', status: 'approved' },
      { name: 'Compliance', status: 'pending' }
    ],
    metadataSpecialist: { name: 'Monica White', status: 'approved' },
    deptHead: { name: 'Ross Blue', status: 'pending' }
  }
];

export const incomingApprovals = [
  {
    id: 'DG-IN-200',
    date: '2 July 2023',
    status: 'Waiting for Approval',
    dataSteward: 'Budi Santoso',
    division: 'Direktorat Keuangan',
    type: 'Submission'
  },
  {
    id: 'DG-IN-201',
    date: '4 July 2023',
    status: 'Approved',
    dataSteward: 'Ani Wijaya',
    division: 'Divisi Wealth Management',
    type: 'Deletion'
  },
  {
    id: 'DG-IN-202',
    date: '6 July 2023',
    status: 'Rejected',
    dataSteward: 'Dewi Lestari',
    division: 'Divisi Kartu Kredit',
    type: 'Archival'
  },
  {
    id: 'DG-IN-203',
    date: '9 July 2023',
    status: 'Waiting for Approval',
    dataSteward: 'Eko Prasetyo',
    division: 'Divisi Operasional',
    type: 'Submission'
  },
  {
    id: 'DG-IN-204',
    date: '11 July 2023',
    status: 'Approved',
    dataSteward: 'Siti Rahayu',
    division: 'Direktorat Keuangan',
    type: 'Unarchival'
  },
  {
    id: 'DG-IN-205',
    date: '14 July 2023',
    status: 'Rejected',
    dataSteward: 'Ahmad Fauzi',
    division: 'Divisi IT',
    type: 'Deletion'
  }
];
