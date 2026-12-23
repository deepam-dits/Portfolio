// Interactive ssh-style terminal
export default function Terminal() {
  return (
    <>
      <section className="sec" id="shell"><div className="wrap">{" "}<div className="kick">{"$ ssh visitor@deepam-prod"}</div>{" "}<h2>{"Interactive Terminal"}</h2>{" "}<p className="sub">{"For the curious. Type "}<span className="mono">{"help"}</span>{" to see what this box understands."}</p>{" "}<div className="term" id="term">{" "}<div className="tbar"><i></i><i></i><i></i><span>{"visitor@deepam-prod: ~"}</span></div>{" "}<div className="tout" id="tout" tabIndex="0" aria-live="polite"></div>{" "}<form className="tin" id="tform" style={{background:"none",border:"0",borderTop:"1px solid var(--line)",borderRadius:"0",padding:"10px 14px",flexDirection:"row",gap:"8px"}}><label htmlFor="tin">{"$"}</label><span className="tw"><input id="tin" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Terminal command" placeholder=" " /><i className="tcur" aria-hidden="true"></i></span></form>{" "}</div>{" "}<div className="quick" id="quick"></div>{" "}</div></section>
    </>
  );
}
