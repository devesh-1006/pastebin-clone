"use client";

import { FormEvent, useState } from "react";

export default function HomePage() {
  const [content, setContent] = useState("");
  const [ttlSeconds, setTtlSeconds] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");

  const [copied, setCopied] = useState(false);
  const [wrap, setWrap] = useState(true);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setCopied(false);
    setError("");
    setLink("");

    try {
      const payload: Record<string, string | number> = { content };

      if (ttlSeconds.trim() !== "") {
        payload.ttl_seconds = Number(ttlSeconds);
      }

      if (maxViews.trim() !== "") {
        payload.max_views = Number(maxViews);
      }

      const response = await fetch("/api/pastes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Paste creation failed.");
      }

      setLink(data.url);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setError("Select the link below to copy it manually.");
    }
  }

  const lines = content.split("\n").length;
  return (
    <main className="paste">
      <header><b><i aria-hidden="true">/&gt;</i>Pastebin</b>
        <a href="https://github.com/devesh-1006/pastebin-clone">GitHub <svg style={{display:"inline",verticalAlign:"middle"}} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg></a>
      </header>
      <h1>Share a snippet<span>.</span></h1>
      <p>Paste your text or code, set access limits and share one link.</p>
      <form onSubmit={handleSubmit}>
        <section className="stage">
          <div className="editor">
            <div className="tools"><span><em aria-hidden="true">● ● ●</em> &nbsp; draft.txt</span>
              <button type="button" aria-pressed={wrap} onClick={()=>setWrap(!wrap)}>Wrap {wrap?"on":"off"}</button>
            </div>
            <textarea id="paste-content" aria-label="Paste content" spellCheck={false}
              placeholder="// Paste or type here…" wrap={wrap?"soft":"off"}
              value={content} onChange={e=>setContent(e.target.value)}/>
            <div className="tools"><span>{lines} {lines===1?"line":"lines"} · {content.length} characters</span>
              <button type="button" onClick={()=>setContent("")} disabled={!content}>Clear</button>
            </div>
          </div>
        </section>
        <aside>
          <h2>Sharing settings</h2>
          <label htmlFor="ttl-seconds">Expires after <small>seconds</small></label>
          <input id="ttl-seconds" type="number" min={1} value={ttlSeconds} onChange={e=>setTtlSeconds(e.target.value)} placeholder="No expiry"/>
          <div className="shortcuts">{[["5 min","300"],["1 hour","3600"],["1 day","86400"]].map(([name,time])=>
            <button type="button" aria-pressed={ttlSeconds===time} key={name} onClick={()=>setTtlSeconds(ttlSeconds===time?"":time)}>{name}</button>)}</div>
          <label htmlFor="max-views">Maximum views</label>
          <input id="max-views" type="number" min={1} value={maxViews} onChange={e=>setMaxViews(e.target.value)} placeholder="Unlimited"/>
          <p>Anyone with the link can read this paste. Leave out passwords and private data.</p>
          <button className="publish" disabled={loading || !content.trim()} type="submit">{loading?"Creating…":"Create paste"} <span><svg style={{display:"inline",verticalAlign:"middle"}} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg></span></button>
          {error && <p role="alert">{error}</p>}
          {link && <div role="status"><label htmlFor="url">Share link</label><input readOnly id="url" value={link} onFocus={e=>e.target.select()}/><button type="button" className="publish" onClick={copyLink}>{copied?"Copied":"Copy link"}</button></div>}
        </aside>
      </form>
    </main>
  );
}
