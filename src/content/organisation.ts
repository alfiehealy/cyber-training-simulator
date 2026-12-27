import { text } from './build';

/**
 * The fictional employer every exercise is set in. Addresses use the reserved .example domain and
 * phone numbers come from the ranges Ofcom sets aside for drama, so none of them can reach anyone.
 */
export const organisation = {
  name: 'Merrow Hale',
  description: 'a property and facilities services company with about 400 staff',
  learner: { name: 'Jordan Ellis', role: 'operations coordinator', office: 'Leeds' },
};

export const toLearner = text('to', 'Jordan Ellis', 'jordan.ellis@merrowhale.example');

export const externalBanner = text('banner', 'This message came from outside Merrow Hale.');
