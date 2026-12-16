/** Whether `value` looks like an email address: something@something.something. Shared by the form and the server. */
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
