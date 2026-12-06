import { FILMS } from './data.js';

// Trailer uploads from the studio, distributor or a trailer archive.
export const TRAILERS = {
  'dune-2': 'Way9Dexny3w',
  oppenheimer: 'uYPbbksJxIg',
  'blade-runner-2049': 'gCcx85zbxz4',
  interstellar: 'zSWdZVtXT7E',
  inception: 'Qwe6qXFTdgc',
  dune: '8g18jFHCLXk',
  arrival: 'tFMo3UJ4B4g',
  'past-lives': 'kA244xewjcI',
  'la-la-land': '0pdqf4P9MB8',
  whiplash: 'Q7kZy3T6vRM',
  drive: 'KBiOF3y1W0Y',
  nightcrawler: 'u1uP_8VJkDQ',
  parasite: 'isOGD_7hNIY',
  'grand-budapest': '1Fg5iWmQjwk',
  'spirited-away': 'fDUFP7EeXLE',
  'your-name': 'xU47nhruN-Q',
  'fury-road': 'hEJnMQG9ev8',
  furiosa: 'XJMuhwVlca4',
  'the-batman': 'mqqft2x_Aa4',
  'john-wick': '2AUmvWm5ZDQ',
  'john-wick-4': 'qEVUtrk8_B4',
  tenet: 'LdOM0x0XDMo',
  matrix: 'tGgCqGm_6Hs',
  sicario: '7XLQ1bkSLDo',
  'no-country': 'A0oNrgumrlE',
  eeaao: 'wxN1T1uxQ2g',
  'anatomy-fall': 'FUXawkH-ONM',
  'poor-things': '_klfx5sGzFk',
  'avatar-2': 'd9MyW72ELq0',
  maverick: 'giXco2jaZ_4',
  'spiderverse-2': 'cqGjhVJWtEg',
  gotg3: 'u3V5KDHRQvk',
  'civil-war': 'aDyQxtg0V2w',
  challengers: 'VobTTbg-te0',
  'alien-romulus': 'OzY2r2JXsDM',
  fellowship: '_nZdmwHrcnw',
  'pans-labyrinth': 'jVZRnnVSQ8k',
  'shape-of-water': 'XFYWazblaUA',
  'eternal-sunshine': '07-QBnEkgXU',
  'before-sunrise': '6MUcuqbGTxc',
  'green-knight': 'sS6ksY8xWCY',
  prisoners: '2SupordEUpw',
  'master-margarita': 'XQ8xR-1lPJE',
  'gladiator-2': '4rgYUipGJNo',
  'lost-in-translation': 'W6iVPCRflQM',
  aftersun: 'vXKcWRu8K_U',
  'rogue-one': 'frdj1zb9sMY',
  'gone-girl': '2-_-1nJf8Vg',
  midsommar: '1Vnghdsjmd0',
  'fight-club': 'BdJKm16Co6M',
  'social-network': 'lB95KLmpLR4',
};

// Catalog installments only, in story order, not release order.
const SERIES = [
  ['dune', 'dune-2'],
  ['furiosa', 'fury-road'],
  ['john-wick', 'john-wick-4'],
];

export function seriesOf(film) {
  const series = SERIES.find(ids => ids.includes(film.id));
  if (!series) return [];

  const position = series.indexOf(film.id);
  const resolve = ids => ids.map(id => FILMS.find(item => item.id === id)).filter(Boolean);
  const earlier = resolve(series.slice(0, position));
  return [
    { label: 'Приквелы', films: earlier.filter(item => item.year > film.year) },
    { label: 'Предыдущие части', films: earlier.filter(item => item.year <= film.year) },
    { label: 'Сиквелы', films: resolve(series.slice(position + 1)) },
  ].filter(group => group.films.length);
}
