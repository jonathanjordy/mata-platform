import HelpShell from './HelpShell';

export const metadata = {
  title: {
    default: 'Help',
    template: '%s | GAMMA Help',
  },
};

export default function HelpLayout({ children }) {
  return <HelpShell>{children}</HelpShell>;
}
