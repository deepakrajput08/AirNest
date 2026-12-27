import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FiMessageCircle, FiX, FiImage, FiSend } from "react-icons/fi";
import { userDataContext } from "../context/userDataContext";
import { authDataContext } from "../context/authDataContext";

export default function ChatBox() {
  const { serverUrl } = useContext(authDataContext);
  const { userData } = useContext(userDataContext);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy, open]);

  const send = async (e) => {
    e.preventDefault();
    if (!userData || busy || (!text.trim() && !image)) return;
    const data = new FormData();
    data.append("message", text);
    data.append("history", JSON.stringify(messages.map(({ role, text }) => ({ role, text }))));
    if (image) data.append("image", image);
    setBusy(true); setError("");
    try {
      const res = await axios.post(`${serverUrl}/api/ai/chat`, data, { withCredentials: true });
      setMessages((m) => [...m,
        { role: "user", text: text || "📷 Photo" },
        { role: "model", text: res.data.reply, listings: res.data.listings }]);
      setText(""); setImage(null);
    } catch (err) {
      setError(err.response?.data?.message || "Message not sent. Try again.");
    } finally { setBusy(false); }
  };

  if (!open) return <button className="chat-fab" onClick={() => setOpen(true)} aria-label="Open chat"><FiMessageCircle /></button>;
  return <section className="chat-box" aria-label="Airnest assistant">
    <header><strong>Airnest assistant</strong><button onClick={() => setOpen(false)} aria-label="Close chat"><FiX /></button></header>
    <div className="chat-log" aria-live="polite">
      {!messages.length && <p className="chat-msg">Namaste! Bataiye kahan jaana hai aur budget kitna hai, ya kisi jagah ki photo bhejiye.</p>}
      {messages.map((m, i) => <div key={i} className={`chat-msg ${m.role}`}>{m.text}
        {m.listings?.map((l) => <Link key={l._id} to={`/listing/${l._id}`} className="chat-stay">
          <img src={l.image1} alt="" /><span>{l.title}<br />{l.city}, ₹{l.rent}/night</span></Link>)}
      </div>)}
      {!userData && <p className="chat-msg"><Link to="/login">Chat karne ke liye log in karein →</Link></p>}
      {busy && <p className="chat-msg">Soch raha hoon…</p>}
      {error && <p className="alert-error">{error}</p>}
      <div ref={end} />
    </div>
    {image && <p className="chat-file">{image.name} <button onClick={() => setImage(null)}>Remove</button></p>}
    <form onSubmit={send}>
      <label aria-label="Attach photo"><FiImage /><input type="file" hidden accept="image/jpeg,image/png,image/webp"
        onChange={(e) => { setImage(e.target.files[0] || null); e.target.value = ""; }} /></label>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Goa mein 3000 ke andar…" maxLength={1000} />
      <button disabled={busy || !userData} aria-label="Send"><FiSend /></button>
    </form>
  </section>;
}
