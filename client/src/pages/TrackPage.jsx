import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import TrackHero from '../components/tracking/TrackHero.jsx';
import ShipmentOverview from '../components/tracking/ShipmentOverview.jsx';
import TrackingTimeline from '../components/tracking/TrackingTimeline.jsx';
import ShipmentDetails from '../components/tracking/ShipmentDetails.jsx';
import ExternalCarrier from '../components/tracking/ExternalCarrier.jsx';
import CarrierLookup from '../components/tracking/CarrierLookup.jsx';
import TrackingSkeleton from '../components/tracking/TrackingSkeleton.jsx';
import ErrorMessage from '../components/feedback/ErrorMessage.jsx';
import { useTracking } from '../hooks/useTracking.js';
import { site } from '../config/site.js';
import { scrollToTarget } from '../motion/lenis.js';

export default function TrackPage() {
  const [params] = useSearchParams();
  const awb = (params.get('awb') || '').trim();
  const { status, data, error, retry } = useTracking(awb);
  const results = useRef(null);

  // Bring the answer into view once it arrives (the hero fills the first screen).
  useEffect(() => {
    if ((status === 'success' || status === 'error') && results.current) {
      scrollToTarget(results.current, { offset: -96, duration: 1.2 });
    }
  }, [status]);

  useEffect(() => {
    document.title = awb ? `${awb} | Tracking | ${site.name}` : `Track a shipment | ${site.name}`;
  }, [awb]);

  return (
    <div className="bg-white">
      <TrackHero id="track-page" compact headingLevel="h1" initialAwb={awb} autoFocus={!awb} status={status} data={data} />

      <div ref={results} className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] pb-24" aria-live="polite">
        {status === 'loading' && <TrackingSkeleton />}
        {status === 'error' && <ErrorMessage error={error} onRetry={retry} />}
        {status === 'success' && data.mode === 'external' && <ExternalCarrier data={data} />}
        {status === 'success' && data.mode === 'lookup' && <CarrierLookup data={data} onRetry={retry} />}
        {status === 'success' && data.mode === 'live' && (
          <div className="reveal space-y-5">
            <h2 className="sr-only">Tracking result for {data.trackingNumber}</h2>
            <ShipmentOverview data={data} onRefresh={retry} />
            <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr] items-start">
              <TrackingTimeline events={data.events} />
              <ShipmentDetails details={data.details} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
