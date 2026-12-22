import { useState } from 'react'
import emailjs from '@emailjs/browser'
import { person } from '../data/profile.js'

const EMPTY = { name: '', email: '', message: '' }

function problems({ name, email, message }) {
  const e = {}
  if (!name.trim()) e.name = 'Add your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = 'Add an email address I can reply to.'
  if (!message.trim()) e.message = 'Write a message first.'
  return e
}

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    const found = problems(form)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return e.currentTarget.elements[first].focus()
    setStatus('sending')
    try {
      await emailjs.send('service_pr0rzvk', 'template_235nxyw', form, 'gODPsKelZpUNOHhBD')
      setForm(EMPTY)
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  const field = (name) => ({
    id: `contact-${name}`, name, value: form[name], onChange: change,
    'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  })
  const error = (name) => errors[name] && <span className="field-error" id={`contact-${name}-error`}>{errors[name]}</span>

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <p><label htmlFor="contact-name">Name</label><input {...field('name')} autoComplete="name" />{error('name')}</p>
      <p><label htmlFor="contact-email">Email</label><input {...field('email')} type="email" autoComplete="email" />{error('email')}</p>
      <p className="wide"><label htmlFor="contact-message">Message</label><textarea {...field('message')} rows="5" />{error('message')}</p>
      <div className="wide form-end">
        <button type="submit" className="btn" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
        <span role="status">
          {status === 'sent' && 'Got it. I’ll reply by email.'}
          {status === 'failed' && <>That didn’t send. Email me instead: <a href={`mailto:${person.email}`}>{person.email}</a>.</>}
        </span>
      </div>
    </form>
  )
}
