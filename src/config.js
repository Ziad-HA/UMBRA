/* One place for everything you will want to change. */

export const SOCIAL = {
  instagram: 'nobi.builds', // TODO: swap for UMBRA's own handle
  tiktok: 'nobi.builds', // TODO: swap for UMBRA's own handle
}

export const ORDER = {
  // If you set a WhatsApp number (digits only, with country code, e.g. '201012345678'),
  // the order button opens WhatsApp with the message pre-filled.
  // Otherwise it opens an Instagram DM and copies the order text for pasting.
  whatsapp: '',
  instagram: SOCIAL.instagram,
}

// Drop countdown target (placeholder: edit before launch). Cairo time, UTC+02:00.
export const DROP_DATE = '2027-01-16T18:00:00+02:00'
