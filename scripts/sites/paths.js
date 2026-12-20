// Where the catalogue's files live and what a card's picture is called. One place, so the collector,
// the renderer and the tests cannot disagree about a name.

// 640x336 is the 1200x630 share ratio at the size a card shows it, doubled for a dense screen.
export const PICTURE = { width: 640, height: 336 };

export const DATA = {
  catalogue: 'data/catalogue.json',
  sites: 'data/sites.json',
  partial: 'templates/partials/catalogue.html',
  dir: 'images/works',
};

// What a card's link says, by the group it sits in: what the visitor gets by following it.
export const LINK_WORDS = { spil: 'Prøv spillet', tv: 'Prøv spillet', kunder: 'Se hjemmesiden' };
export const LINK_WORDS_DEFAULT = 'Se projektet';
// Code on GitHub is a project to look at, whatever its group: there is nothing to play or visit yet.
export const CODE_HOST = 'https://github.com';

export const picturePath = (entry) => `${DATA.dir}/${entry.id}.${entry.picture === 'house' ? 'svg' : 'webp'}`;
