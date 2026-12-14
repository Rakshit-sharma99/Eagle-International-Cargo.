// Starting-point privacy text written to match how this site actually handles data.
// The client should review it (ideally with a legal adviser) before launch.
import LegalPage from '../components/LegalPage.jsx';
import { site } from '../config/site.js';

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="November 2026">
      <section>
        <h2>What this site collects</h2>
        <p>
          When you track a shipment, you enter a tracking number. We send that number to the carrier handling your
          shipment to get its latest status. We do not ask for your name, phone number or any account details, and this
          site does not use advertising or analytics cookies.
        </p>
      </section>
      <section>
        <h2>How long we keep it</h2>
        <ul>
          <li>
            A temporary copy of the tracking result is kept for up to 24 hours so repeat searches load quickly and the
            last known status can be shown if a carrier is briefly unavailable. It is then deleted automatically.
          </li>
          <li>
            We keep anonymous counts of searches (which carrier, and whether a result was found) for up to 90 days to
            monitor the service. These counts contain no tracking numbers or personal details.
          </li>
          <li>Our hosting providers may keep standard technical logs, such as IP addresses, for security purposes.</li>
        </ul>
      </section>
      <section>
        <h2>Personal details in tracking results</h2>
        <p>
          Carrier results can include names, phone numbers or addresses. We hide addresses and email addresses entirely
          and show only initials and the last four digits of phone numbers.
        </p>
      </section>
      <section>
        <h2>Sharing</h2>
        <p>
          Your tracking number is shared only with the carrier needed to answer your search. We do not sell or share
          your information with anyone else.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          For questions about this policy, contact {site.name}
          {site.email ? ` at ${site.email}` : ''}.
        </p>
      </section>
    </LegalPage>
  );
}
