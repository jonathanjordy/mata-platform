import Link from 'next/link';

const NotFoundMessage = ({ title, href, linkText }) => (
  <div className="min-h-screen flex items-center justify-center" data-testid="not-found">
    <div className="text-center">
      <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">{title}</h2>
      <Link
        href={href}
        className="text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] font-medium"
        data-testid="not-found-link"
      >
        {linkText}
      </Link>
    </div>
  </div>
);

export default NotFoundMessage;
