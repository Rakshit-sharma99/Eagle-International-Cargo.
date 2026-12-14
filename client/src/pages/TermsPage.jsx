// Starting-point terms. The client should review them before launch.
import LegalPage from '../components/LegalPage.jsx';
import { site } from '../config/site.js';

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="November 2026">
      <section>
        <h2>About the tracking information</h2>
        <p>
          Tracking information on this site comes from the carrier handling your shipment. It is shown as received and
          may be delayed, incomplete or changed by the carrier. For official delivery records or claims, contact{' '}
          {site.name} or the carrier directly.
        </p>
      </section>
      <section>
        <h2>Carrier names</h2>
        <p>
          Carrier names and trademarks belong to their respective owners. Showing them on this site identifies who is
          handling a shipment and does not mean this site is operated or endorsed by that carrier. Where we link to a
          carrier’s official tracking page, that page is governed by the carrier’s own terms.
        </p>
      </section>
      <section>
        <h2>Acceptable use</h2>
        <p>
          Use this site to track shipments you sent or expect to receive. Automated or bulk searching is not permitted,
          and searches may be limited to keep the service available for everyone.
        </p>
      </section>
      <section>
        <h2>Availability</h2>
        <p>
          We aim to keep tracking available at all times but cannot guarantee it, especially when a carrier’s own
          systems are down.
        </p>
      </section>
    </LegalPage>
  );
}
