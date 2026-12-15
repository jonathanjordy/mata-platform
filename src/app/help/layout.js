import HelpShell from './HelpShell';

export const metadata = {
  title: {
    default: 'Help',
    template: '%s | Mata Help',
  },
};

export default function HelpLayout({ children }) {
  return <HelpShell>{children}</HelpShell>;
}
