// Company details shown on the site. Anything left empty is simply not shown.
export const site = {
  name: 'Eagle International & Cargo',
  // One or two sentences about the company, approved by the client.
  about: '',
  phones: ['+91 99880 09413', '+91 99880 07513'],
  whatsapp: '', // digits only with country code, e.g. '919876543210'
  email: 'cargoeagleinternational@gmail.com',
  // Office address, one line per row as it should appear publicly.
  addressLines: [
    'Ground Floor Office, H.No. 40/517',
    'Pakhowal Road, Near Vishal Nagar Chowk',
    'Gobind Nagar, Ludhiana 141013',
    'Punjab, India',
  ],
  city: 'Ludhiana',
  hours: '', // e.g. 'Mon–Sat, 10 am to 7 pm'
};

site.phone = site.phones[0] ?? '';
site.address = site.addressLines.join(', ');

// Splits an email so it can wrap neatly before the @ on narrow screens.
export const emailParts = (email) => {
  const at = email.indexOf('@');
  return at > 0 ? [email.slice(0, at), email.slice(at)] : [email, ''];
};

export const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;

// Google Maps links for the office (no API key needed). The office itself is not
// listed on Google Maps yet, so the pin sits on the landmark in the address.
// Once Eagle shares a Google Maps link for the exact spot, put it here.
const placeQuery = encodeURIComponent('Vishal Nagar Chowk, Pakhowal Road, Ludhiana, Punjab');
export const maps = {
  embed: `https://maps.google.com/maps?q=${placeQuery}&z=16&output=embed`,
  open: `https://www.google.com/maps/search/?api=1&query=${placeQuery}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${placeQuery}`,
};

export const hasContact = Boolean(site.phones.length || site.whatsapp || site.email || site.address);
