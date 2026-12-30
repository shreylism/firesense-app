import { useState } from "react";
import { API, DEMO, login } from "./api.js";
import { unlockAudio } from "./alarm.js";

export default function Login({ onEnter }) {
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [mode, setMode] = useState("in"); // "in" = sign in, "up" = sign up
  const [email, setEmail] = useState("");
  const [again, setAgain] = useState("");
  const [note, setNote] = useState("");
  const up = mode === "up";

  const switchTo = (m) => { setMode(m); setPw(""); setAgain(""); setErr(""); setNote(""); };

  // Needs POST /api/v1/auth/signup on the backend, which does not exist yet.
  const signUp = async () => {
    if (pw.length < 8) return setErr("Use at least 8 characters for the password.");
    if (pw !== again) return setErr("The passwords do not match.");
    const closed = "Sign up is not open yet. It is coming soon.";
    if (DEMO) return setErr(closed);
    setBusy(true);
    try {
      const r = await fetch(API + "/api/v1/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name.trim(), email: email.trim(), password: pw }),
      });
      if (r.ok) {
        switchTo("in");
        setNote("Account created. You can sign in now.");
      } else setErr(r.status === 404 ? closed : "Could not create the account.");
    } catch {
      setErr("Cannot reach the server. Wait a minute and try again.");
    }
    setBusy(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    unlockAudio(); // lets the siren play later
    setNote("");
    if (up) { setErr(""); return signUp(); }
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

        <div className="chips" style={{ justifyContent: "center", margin: "8px 0 0" }}>
          <button type="button" className={up ? "" : "on"} aria-pressed={!up} disabled={busy} onClick={() => switchTo("in")}>Sign in</button>
          <button type="button" className={up ? "on" : ""} aria-pressed={up} disabled={busy} onClick={() => switchTo("up")}>Sign up</button>
        </div>

        <label htmlFor="name">Username</label>
        <input id="name" value={name} autoComplete="username" autoCapitalize="none"
          onChange={(e) => setName(e.target.value)} required />
        {up && (<>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} autoComplete="email"
            onChange={(e) => setEmail(e.target.value)} required />
        </>)}
        <label htmlFor="pw">Password</label>
        <div className="pwrow">
          <input id="pw" type={show ? "text" : "password"} value={pw} autoComplete={up ? "new-password" : "current-password"}
            onChange={(e) => setPw(e.target.value)} required />
          <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
        </div>
        {up && (<>
          <label htmlFor="again">Confirm password</label>
          <input id="again" type={show ? "text" : "password"} value={again} autoComplete="new-password"
            onChange={(e) => setAgain(e.target.value)} required />
        </>)}
        {err && <p className="err" role="alert">{err}</p>}
        {note && <p className="sub" role="status">{note}</p>}

        <button className="primary" disabled={busy}>{busy ? "Please wait…" : up ? "Create account" : "Sign in"}</button>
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
