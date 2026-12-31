import { ME } from '../../config/site-data.js';

// Paper ticket next to the form: fills itself in while the visitor types, stamped SENT once the ticket is out (liveTicket.js).
// It only repeats the form and my address, so screen readers skip it.
export default function LiveTicket() {
  return (
    <div className="ltk" id="ltk" aria-hidden="true">
      <div className="ltk-h"><b>TICKET</b><span id="ltkP"></span></div>
      <dl><dt>From</dt><dd id="ltkN"></dd><dt>To</dt><dd>{ME.email}</dd></dl>
      <p id="ltkM"></p>
      <div className="ltk-f"><div className="ltk-bar" id="ltkB"></div><span className="ltk-s" id="ltkS"></span></div>
      <div className="ltk-st">SENT</div>
    </div>
  );
}
