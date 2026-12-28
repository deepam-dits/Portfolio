// Tools, skill levels and certifications
export default function Stack() {
  return (
    <>
      <section className="sec" id="stack"><div className="wrap">{" "}<div className="kick">{"$ helm get skills deepam"}</div>{" "}<h2>{"Stack"}</h2>{" "}<p className="sub">{"Tools I trust in production."}</p>{" "}<div className="term skw"><div className="tbar"><i></i><i></i><i></i><span>{"skills.txt"}</span></div><div className="skt"><table><thead><tr><th>{"TOOL"}</th><th>{"LAYER"}</th><th>{"LEVEL"}</th></tr></thead><tbody id="skRows"></tbody></table></div></div>{" "}<div className="rsm"><span>{"Want the full picture of my experience?"}</span><button type="button" className="btn y" id="resumeBtn2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>{"View resume"}</button></div>{" "}<div className="certs"><div className="ck">{"$ ls ~/certifications"}</div><h3>{"Certifications"}</h3><p className="cs">{"Verified credentials."}</p><div className="cgrid" id="certs"></div></div>{" "}</div></section>
    </>
  );
}
