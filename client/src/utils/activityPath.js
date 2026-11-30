// Adresse de la page de détail d'une activité : /activities/<id>-<titre-en-slug>
// (seul l'id compte pour la retrouver : le titre change avec la langue)
import { slugify } from '../pages/destinationsData'

// "Croisière en catamaran" -> "croisiere-en-catamaran" (accents retirés avant le slug)
export const activityPath = (a) =>
  `/activities/${a.id}-${slugify((a.title || '').normalize('NFD').replace(/[̀-ͯ]/g, ''))}`
