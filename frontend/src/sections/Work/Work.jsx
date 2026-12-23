// Projects grid rendered from site data
export default function Work() {
  return (
    <>
      <section className="sec" id="work"><div className="wrap">{" "}<div className="kick">{"$ kubectl get deployments -n work"}</div>{" "}<h2>{"Projects"}</h2>{" "}<p className="sub">{"Real-world systems I've built, deployed and kept running."}</p>{" "}<div className="work" id="workGrid"></div>{" "}</div></section>
    </>
  );
}
