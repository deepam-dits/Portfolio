// Tools, skill levels and certifications
export default function Stack() {
  return (
    <>
      <section className="sec" id="stack"><div className="wrap">{" "}<div className="kick">{"$ helm get skills deepam"}</div>{" "}<h2>{"Stack"}</h2>{" "}<p className="sub">{"Tools I trust in production."}</p>{" "}<div className="term skw"><div className="tbar"><i></i><i></i><i></i><span>{"skills.txt"}</span></div><div className="skt"><table><thead><tr><th>{"TOOL"}</th><th>{"LAYER"}</th><th>{"LEVEL"}</th></tr></thead><tbody id="skRows"></tbody></table></div></div>{" "}<div className="rsm"><span>{"Want the full picture of my experience?"}</span><a className="btn y" id="resumeBtn2" href="#" target="_blank" rel="noopener"><span className="dla">{"↓"}</span>{" Download resume"}</a></div>{" "}<div className="certs"><div className="ck">{"$ ls ~/certifications"}</div><h3>{"Certifications"}</h3><p className="cs">{"Verified credentials."}</p><div className="cgrid" id="certs"></div></div>{" "}</div></section>
    </>
  );
}
