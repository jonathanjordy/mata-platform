import { redirect } from 'next/navigation';
import { TOPICS, topicHref } from './topics';

// Help starts at its first topic.
export default function HelpPage() {
  redirect(topicHref(TOPICS[0].slug));
}
