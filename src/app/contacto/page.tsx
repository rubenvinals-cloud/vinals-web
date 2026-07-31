"use client";

import { useState } from "react";

export default function ContactoPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Contacto web — ${name}`);
    const body = encodeURIComponent(`${message}\n\nResponder a: ${email}`);
    window.location.href = `mailto:hola@vinals.es?subject=${subject}&body=${body}`;
  }

  return (
    <div className="container-vinals max-w-xl py-20">
      <p className="section-label">Contacto</p>
      <h1 className="mt-2 font-serif text-4xl">Hablemos</h1>
      <p className="mt-4 font-sans text-sm leading-relaxed text-ink/60">
        ¿Dudas sobre una edición exclusiva o sobre la colección? Escríbenos.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-6">
        <div>
          <label className="section-label" htmlFor="name">Nombre</label>
          <input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full border border-ink/20 bg-transparent px-4 py-3 font-sans text-sm outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="section-label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border border-ink/20 bg-transparent px-4 py-3 font-sans text-sm outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="section-label" htmlFor="message">Mensaje</label>
          <textarea
            id="message"
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-2 w-full border border-ink/20 bg-transparent px-4 py-3 font-sans text-sm outline-none focus:border-ink"
          />
        </div>
        <button type="submit" className="btn-primary">Enviar mensaje</button>
      </form>

      <div className="mt-14 border-t border-ink/10 pt-8 font-sans text-sm text-ink/60">
        <p>hola@vinals.es</p>
        <p>Aragón, España</p>
      </div>
    </div>
  );
}
