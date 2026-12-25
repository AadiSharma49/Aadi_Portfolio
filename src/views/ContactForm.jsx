import { useState } from 'react'
import { person } from '../data/profile.js'
import { problems } from '../lib/contact.js'

const EMPTY = { name: '', email: '', message: '', trap: '' }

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
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form) })
      if (!res.ok) throw new Error(res.status)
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
      <p className="sr-only" aria-hidden="true"><label htmlFor="contact-trap">Leave this empty</label><input id="contact-trap" name="trap" value={form.trap} onChange={change} tabIndex="-1" autoComplete="off" /></p>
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
