// Prévient l'équipe par email à chaque formulaire envoyé par le site.
// Destinataires : TEAM_EMAILS dans .env, séparés par des virgules (jamais dans le code : le dépôt est public).
// La demande est déjà enregistrée en base : un échec d'envoi ne la bloque pas, elle reste visible dans l'admin (Inbox).
import { sendMail } from './mailer.js'
import { isEmail } from './validate.js'

// QUOTES_EMAIL : ancien réglage, encore lu si TEAM_EMAILS est vide
const recipients = () => (process.env.TEAM_EMAILS || process.env.QUOTES_EMAIL || '')
  .split(',').map((address) => address.trim()).filter(isEmail)

// Une ligne par champ rempli
export const fieldLines = (fields) => Object.entries(fields)
  .filter(([, value]) => value)
  .map(([label, value]) => `${label} : ${value}`)
  .join('\n')

//   from : le visiteur { name, email }. « Répondre » dans la messagerie lui écrit directement.
export function notifyTeam({ subject, text, from }) {
  const to = recipients()
  if (!to.length) return
  // En ligne sans SMTP, sendMail écrirait les coordonnées du client dans les journaux
  if (process.env.NODE_ENV === 'production' && !process.env.SMTP_HOST) {
    console.warn('Équipe non prévenue d\'une demande : SMTP_HOST n\'est pas configuré.')
    return
  }
  sendMail({
    to,
    subject: subject.replace(/\s+/g, ' '),
    text,
    replyTo: { name: from.name || '', address: from.email },
  }).catch((error) => console.error('Email à l\'équipe non envoyé :', error.message))
}
