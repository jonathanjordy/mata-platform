const base =
  'inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg text-sm font-medium whitespace-nowrap transition-colors active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed';

const variants = {
  primary: 'bg-[#A7D129] text-[#1A1A1A] hover:bg-[#96BD24]',
  secondary: 'bg-white border border-gray-200 text-[#1A1A1A] hover:bg-gray-50',
};

/** A button's look, for a link that should look like one. */
export const buttonClass = (variant = 'primary') => `${base} ${variants[variant]}`;

/** A form action. Use one primary button per screen. */
const Button = ({ variant = 'primary', type = 'button', className = '', ...props }) => (
  <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />
);

export default Button;
