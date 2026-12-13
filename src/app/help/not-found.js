import NotFoundMessage from '@/components/NotFoundMessage';
import { TOPICS, topicHref } from './topics';

export default function HelpTopicNotFound() {
  return <NotFoundMessage title="Help topic not found" href={topicHref(TOPICS[0].slug)} linkText="Go to the first topic" />;
}
