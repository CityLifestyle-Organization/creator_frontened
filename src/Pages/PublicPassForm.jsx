import { useEffect, useState } from "react";
import publicApi from "../api/publicApi";
import logo from "../assets/images/run/city-lifestyle-white.png";
import "../assets/CSS/PublicPassForm.css";

const EMPTY = { fullName: "", whatsappNumber: "", entryType: "Single", reference: "", website: "" };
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
            View Pass
          </a>
        )}
      </div>
    );
  } else {
    content = (
      <form onSubmit={submit}>
        <label>
          Full Name *
          <input value={form.fullName} onChange={set("fullName")} maxLength={80} autoComplete="name" required />
        </label>
        <label>
          WhatsApp Number *
          <input type="tel" value={form.whatsappNumber} onChange={set("whatsappNumber")} autoComplete="tel" required />
        </label>
        <label>
          Entry Type *
          <select value={form.entryType} onChange={set("entryType")}>
            <option value="Single">Single (1 entry)</option>
            <option value="Couple">Couple (2 entries)</option>
          </select>
        </label>
        <label>
          Reference *
          <input value={form.reference} onChange={set("reference")} list="passFormReferences" maxLength={60} required />
          <datalist id="passFormReferences">
            {info.references.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </label>
        <input className="passForm__trap" value={form.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" />
        {error && <p className="passForm__error" role="alert">{error}</p>}
        <button className="passForm__button" type="submit" disabled={sending}>
          {sending ? "Please wait..." : "Get Pass"}
        </button>
      </form>
    );
  }

  return (
    <main className="passForm">
      <section className="passForm__card">
        <header>
          <img src={logo} alt="City Lifestyle" />
          {info && <h1>{info.eventTitle}</h1>}
        </header>
        {content}
      </section>
    </main>
  );
}
