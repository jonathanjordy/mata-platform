import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getListValues } from '@/modules/admin';
import { CONTENT } from '../content';
import OnThisPage from '../OnThisPage';
import { TOPICS, topicHref } from '../topics';

const findTopic = (slug) => TOPICS.findIndex((topic) => topic.slug === slug);

export async function generateMetadata({ params }) {
  const { topic: slug } = await params;
  const topic = TOPICS[findTopic(slug)];
  return { title: topic ? topic.title : 'Topic Not Found' };
}

const PagerLink = ({ topic, direction }) => {
  const next = direction === 'next';
  return (
    <Link
      href={topicHref(topic.slug)}
      className={`block p-5 rounded-lg border border-gray-200 bg-white hover:border-[#A7D129] transition-colors duration-200 ${
        next ? 'sm:col-start-2 sm:text-right' : ''
      }`}
      data-testid={`help-${direction}`}
    >
      <span className={`flex items-center gap-2 text-xs font-medium text-gray-500 ${next ? 'sm:justify-end' : ''}`}>
        {!next && <ArrowLeft className="w-4 h-4" aria-hidden="true" />}
        {next ? 'Next' : 'Previous'}
        {next && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
      </span>
      <span className="mt-1 block text-base font-semibold text-[#1A1A1A]">{topic.title}</span>
    </Link>
  );
};

// One Help topic. The lists come from the Admin Panel, so the topics that name them stay true to it.
export default async function HelpTopicPage({ params }) {
  const { topic: slug } = await params;
  const index = findTopic(slug);
  if (index === -1) notFound();

  const topic = TOPICS[index];
  const { Content, sections } = CONTENT[slug];
  const previous = TOPICS[index - 1];
  const next = TOPICS[index + 1];

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 md:px-12 py-10 md:py-12 xl:flex xl:gap-12">
      <article className="flex-1 min-w-0 max-w-3xl animate-fade-in" data-testid={`help-topic-${slug}`}>
        <header className="pb-8 border-b border-gray-200">
          <p className="text-sm font-medium text-gray-500">{topic.group}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1A1A1A]">{topic.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-gray-600">{topic.summary}</p>
        </header>

        <Content lists={await getListValues()} />

        <nav aria-label="More topics" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-16 pt-8 border-t border-gray-200">
          {previous && <PagerLink topic={previous} direction="previous" />}
          {next && <PagerLink topic={next} direction="next" />}
        </nav>
      </article>

      <OnThisPage key={slug} sections={sections} />
    </div>
  );
}
