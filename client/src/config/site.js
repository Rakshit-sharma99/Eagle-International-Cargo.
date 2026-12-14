// Company details shown on the site. Fill these in with Eagle's REAL details
// before launch. Anything left empty is simply not shown.
export const site = {
  name: 'Eagle International & Cargo',
  // One or two sentences about the company, approved by the client.
  about: '',
  phone: '', // e.g. '+91 98765 43210'
  whatsapp: '', // digits only with country code, e.g. '919876543210'
  email: '', // e.g. 'info@eagleinternational.in'
  address: '', // office address as it should appear publicly
  hours: '', // e.g. 'Mon–Sat, 10 am to 7 pm'
};

export const hasContact = Boolean(site.phone || site.whatsapp || site.email || site.address);
