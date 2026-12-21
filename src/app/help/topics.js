import { BookOpen, Compass, FilePlus2, GitPullRequestArrow, Layers, Search, Settings, ShieldCheck, Users } from 'lucide-react';

// The Help topics, in reading order, grouped as the topic list on the left shows them. Plain data, so both the
// server and the browser can read it. Each topic's text is in content/, under the same slug.
// `keywords` are what the topic search matches besides the title and summary.

export const TOPIC_GROUPS = [
  {
    name: 'Getting started',
    topics: [
      {
        slug: 'what-is-mata',
        title: 'What is Mata',
        icon: Compass,
        summary:
          'Mata is your organization’s one place to find out what data exists, what it means, where it lives, who is responsible for it, and how to get access to it.',
        keywords: ['overview', 'introduction', 'repository', 'catalog', 'marketplace', 'menu', 'navigation', 'search', 'sample data'],
      },
      {
        slug: 'key-terms',
        title: 'Key terms',
        icon: BookOpen,
        summary: 'The words Mata uses, and what each one means.',
        keywords: ['glossary', 'definitions', 'ticket', 'revision', 'listing', 'domain', 'business name', 'technical metadata'],
      },
    ],
  },
  {
    name: 'Metadata',
    topics: [
      {
        slug: 'datasets-and-data-elements',
        title: 'Datasets and data elements',
        icon: Layers,
        summary:
          'Everything in the Metadata Repository is a dataset or a data element. A dataset is something people use as a whole; a data element is one piece of information inside it.',
        keywords: ['fields', 'parameters', 'relationship', 'confidentiality', 'pii', 'glossary link', 'aliases', 'definition', 'domain', 'data type', 'technical metadata', 'operational metadata', 'pending', 'active'],
      },
      {
        slug: 'ownership',
        title: 'Ownership and stewardship',
        icon: Users,
        summary:
          'Every dataset and data element belongs to a division. That division’s data steward and data owner are responsible for it, and approve what is added in its name.',
        keywords: ['owner division', 'producer division', 'data steward', 'data owner', 'governance panel', 'responsible', 'complete division'],
      },
    ],
  },
  {
    name: 'People and access',
    topics: [
      {
        slug: 'roles',
        title: 'Roles and permissions',
        icon: ShieldCheck,
        summary:
          'A role says what someone does in Mata. Everyone can find and request data; a few roles review submissions or run the platform.',
        keywords: ['platform user', 'submitter', 'metadata specialist', 'council', 'platform administrator', 'permissions', 'sign in', 'login'],
      },
    ],
  },
  {
    name: 'Workflows',
    topics: [
      {
        slug: 'finding-metadata',
        title: 'Finding metadata',
        icon: Search,
        summary:
          'The Metadata Repository lists every dataset and every data element. Search, sort and filter a list to find the one you need.',
        keywords: ['metadata repository', 'browse', 'search', 'sort', 'order', 'filter', 'filters', 'clear filters', 'per page', 'pages', 'share', 'link', 'tabs'],
      },
      {
        slug: 'add-metadata',
        title: 'Adding metadata',
        icon: FilePlus2,
        summary: 'Add Metadata registers a new dataset together with its data elements and sends them for approval, in three steps.',
        keywords: ['submit', 'submission', 'form', 'steps', 'draft', 'create new', 'pick existing', 'configure metadata'],
      },
      {
        slug: 'approvals',
        title: 'How approval works',
        icon: GitPullRequestArrow,
        summary:
          'Nothing people submit enters the repository without approval. Each submission is reviewed by the divisions that own it, then by a metadata specialist.',
        keywords: ['approval management', 'ticket', 'approve', 'reject', 'retract', 'edit', 'resubmit', 'archive', 'cancelled', 'status', 'incoming', 'outgoing', 'revision', 'automatic'],
      },
    ],
  },
  {
    name: 'Administration',
    topics: [
      {
        slug: 'admin-panel',
        title: 'Admin Panel',
        icon: Settings,
        summary:
          'Where platform administrators set up divisions, people, roles and the lists that forms offer. Every change applies at once.',
        keywords: ['divisions', 'users', 'deactivate', 'lists', 'data domains', 'data types', 'dataset types', 'confidentiality levels', 'hide', 'settings', 'archive', 'unarchive', 'delete', 'manual entry', 'edit metadata'],
      },
    ],
  },
];

/** Every topic in reading order, each with the name of its group. */
export const TOPICS = TOPIC_GROUPS.flatMap(({ name, topics }) => topics.map((topic) => ({ ...topic, group: name })));

export const topicHref = (slug) => `/help/${slug}`;
