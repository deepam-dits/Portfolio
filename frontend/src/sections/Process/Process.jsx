// Delivery pipeline with the run animation
export default function Process() {
  return (
    <>
      <section className="sec alt" id="ship"><div className="wrap">{" "}<div className="kick">{"$ cat .github/workflows/how-i-ship.yml"}</div>{" "}<h2>{"Delivery pipeline"}</h2>{" "}<p className="sub">{"Each stage, and the tool that makes it reliable."}</p>{" "}<div className="pipe" id="pipe"></div>{" "}<div className="runbar"><button className="btn g" id="rerun" type="button"><span className="rri">{"↻"}</span>{" Re-run pipeline"}</button><span id="runtxt">{"run #2024 · triggered on push to main"}</span></div>{" "}</div></section>
    </>
  );
}
