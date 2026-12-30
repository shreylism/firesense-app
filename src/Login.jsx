import { useState } from "react";
import { DEMO, login } from "./api.js";
import { unlockAudio } from "./alarm.js";

export default function Login({ onEnter }) {
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    unlockAudio(); // lets the siren play later
    setBusy(true);
    setErr("");
    try {
      if (await login(name.trim(), pw)) return onEnter();
      setErr("Could not sign in. Check the name and password.");
    } catch {
      setErr("Cannot reach the server. Wait a minute and try again.");
    }
    setBusy(false);
  };

  return (
    <div className="login">
      <form className="logincard" onSubmit={submit}>
        <img src={import.meta.env.BASE_URL + "icon-192.png"} alt="" />
        <h1>FIRESENSE</h1>
        <p className="sub">Fire monitoring dashboard</p>

        <label htmlFor="name">Username</label>
        <input id="name" value={name} autoComplete="username" autoCapitalize="none"
          onChange={(e) => setName(e.target.value)} required />
        <label htmlFor="pw">Password</label>
        <div className="pwrow">
          <input id="pw" type={show ? "text" : "password"} value={pw} autoComplete="current-password"
            onChange={(e) => setPw(e.target.value)} required />
          <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
        </div>
        {err && <p className="err" role="alert">{err}</p>}

        <button className="primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <button type="button" className="link" onClick={() => {
          unlockAudio();
          onEnter();
        }}>
          View live status without signing in
        </button>
        {DEMO && <p className="sub">Demo mode: any name and password work.</p>}
      </form>
    </div>
  );
}
