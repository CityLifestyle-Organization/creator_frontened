import { useEffect, useState } from "react";
import publicApi from "../api/publicApi";
import logo from "../assets/images/run/city-lifestyle-white.png";
import artbook from "../assets/images/sufi/artbook.png";
import title from "../assets/images/sufi/title.png";
import "../assets/CSS/PublicPassForm.css";

// Same two choices as the Guest List form for this event.
const REFERENCES = ["ArtBook", "City Lifestyle"];
const EMPTY = { fullName: "", whatsappNumber: "", entryType: "Single", persons: "", reference: "", website: "" };
const errorText = (error) => error.response?.data?.message || "Something went wrong. Please try again.";

export default function PublicPassForm() {
  const [info, setInfo] = useState(null);
  const [closed, setClosed] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    publicApi
      .get("/public/pass-form")
      .then((res) => setInfo(res.data.data))
      .catch((err) => setClosed(errorText(err)));
  }, []);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await publicApi.post("/public/pass-form", form, { timeout: 90000 });
      setResult(res.data.data);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSending(false);
    }
  };

  let content;
  if (closed) {
    content = <p className="passForm__note">{closed}</p>;
  } else if (!info) {
    content = <p className="passForm__note">Loading...</p>;
  } else if (result) {
    content = (
      <div className="passForm__note">
        <p>{result.message || "Thank you!"}</p>
        {result.invitationId && (
          <a className="passForm__button" href={`/ticket?qr=${result.invitationId}`}>
            View Pass →
          </a>
        )}
      </div>
    );
  } else {
    content = (
      <form onSubmit={submit}>
        <input aria-label="Full Name" placeholder="FULL NAME *" value={form.fullName} onChange={set("fullName")} maxLength={80} autoComplete="name" required />
        <input aria-label="WhatsApp Number" placeholder="WHATSAPP NUMBER *" type="tel" value={form.whatsappNumber} onChange={set("whatsappNumber")} autoComplete="tel" required />
        <select aria-label="Entry Type" value={form.entryType} onChange={set("entryType")}>
          <option value="Single">SINGLE</option>
          <option value="Couple">COUPLE</option>
          <option value="Manual">MANUAL</option>
        </select>
        {form.entryType === "Manual" && (
          <input aria-label="Persons" placeholder="NUMBER OF PERSONS *" type="number" inputMode="numeric" min={1} max={1000} value={form.persons} onChange={set("persons")} required />
        )}
        <select aria-label="Reference" value={form.reference} onChange={set("reference")} required>
          <option value="">REFERENCE *</option>
          {REFERENCES.map((name) => (
            <option key={name} value={name}>{name.toUpperCase()}</option>
          ))}
        </select>
        <input className="passForm__trap" value={form.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" />
        {error && <p className="passForm__error" role="alert">{error}</p>}
        <button className="passForm__button" type="submit" disabled={sending}>
          {sending ? "Please wait..." : "Get Your Pass →"}
        </button>
      </form>
    );
  }

  return (
    <main className="passForm">
      <header className="passForm__logos">
        <img className="passForm__artbook" src={artbook} alt="ArtBook presents" />
        <img className="passForm__brand" src={logo} alt="City Lifestyle" />
      </header>

      <section className="passForm__hero">
        <h1>
          <img src={title} alt="New Year's Eve Sufi Night with ISHQ" />
        </h1>
        <p className="passForm__date">31ST DECEMBER 2026</p>
        <p className="passForm__venue">
          <strong>PERROQUET CAFE, BAR &amp; RESTAURANT</strong>
          <span>Dumas, Surat · Including Food</span>
        </p>
      </section>

      <section className="passForm__card">
        <span className="passForm__star" aria-hidden="true">★</span>
        <h2>REGISTER<br />NOW</h2>
        <p className="passForm__tagline">ONE NIGHT. INFINITE EMOTIONS.</p>
        {content}
      </section>
    </main>
  );
}
