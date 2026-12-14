export default function ShipmentDetails({ details }) {
  if (!details?.length) return null;
  return (
    <section aria-labelledby="details-heading" className="bg-white border border-line rounded-3xl px-5 sm:px-8 py-7">
      <h2 id="details-heading" className="display text-xl sm:text-2xl">
        Shipment details
      </h2>
      <dl className="mt-5 divide-y divide-line">
        {details.map((d) => (
          <div key={d.label} className="grid grid-cols-[minmax(7rem,40%)_1fr] gap-4 py-2.5">
            <dt className="text-sm text-muted">{d.label}</dt>
            <dd className="text-sm font-semibold break-words">{d.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-muted">Names and phone numbers are partly hidden to protect privacy.</p>
    </section>
  );
}
