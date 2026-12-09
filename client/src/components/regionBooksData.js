// Livres de l'étagère des carnets (RegionBooks.jsx), par région (nom anglais de la base) :
//   color : couleur pastel (couverture du carnet ouvert) ; ink : couleur foncée ; title : titre de la couverture ;
//   tilt : inclinaison du livre sur la table (0 : livres bien droits)
export const REGION_BOOKS = {
  // slot : image du livre entier sur fond transparent (admin > Pages & photos > Destinations),
  //        à la place de la couverture dessinée
  'The North': { color: '#7FC8C9', ink: '#0d5b5c', tilt: 0, title: '#1FA0A3', slot: 'dest.book.north' },
  'The Highlands': { color: '#B9D3A6', ink: '#3f6b2e', tilt: 0, title: '#5E9C3F' },
  'The West': { color: '#F2A65A', ink: '#9a4a10', tilt: 0, title: '#F2A93B', slot: 'dest.book.west' },
  'The South': { color: '#EBC98B', ink: '#8a5a1c', tilt: 0, title: '#D9822B', slot: 'dest.book.south' },
  'The East': { color: '#F1B3C2', ink: '#8e3550', tilt: 0, title: '#E0708C' },
}

