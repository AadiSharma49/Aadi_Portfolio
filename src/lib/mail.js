// Server only. Sends a contact message from my Gmail to my Gmail, so no form service sits in between.
import nodemailer from 'nodemailer'
import { person } from '../data/profile.js'

export const letter = ({ name, email, message }) => ({
  from: { name: 'Portfolio', address: person.email },
  to: person.email,
  replyTo: { name, address: email },
  subject: `Portfolio: message from ${name}`,
  text: `${message}\n\n${name}\n${email}`,
})

/** `password` is a Gmail app password. It lives in GMAIL_APP_PASSWORD, never in the code. */
export const sendWith = (password) => async (message) => {
  if (!password) throw new Error('GMAIL_APP_PASSWORD is not set.')
  const gmail = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: { user: person.email, pass: password.replace(/\s/g, '') },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 8000,
    disableFileAccess: true, disableUrlAccess: true,
  })
  await gmail.sendMail(letter(message))
}
