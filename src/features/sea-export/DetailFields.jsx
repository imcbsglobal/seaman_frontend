export default function DetailFields({ fields, columns = "" }) {
  return (
    <dl className={`grid grid-cols-2 gap-x-4 gap-y-2 ${columns}`}>
      {fields.map(([label, value, span]) => (
        <div key={label} className={`min-w-0 ${span || ""}`}>
          <dt className="text-[11px] leading-4 text-slate-600">{label}</dt>
          <dd className="break-words text-xs font-medium leading-4 text-slate-900">
            {value ?? "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CustomerDetails({ customer }) {
  return (
    <DetailFields
      columns="sm:grid-cols-4 lg:grid-cols-2"
      fields={[
        ["Phone No.", customer?.phone || null],
        ["Place", customer?.country || null],
        ["Address", customer?.address || null, "col-span-2"],
      ]}
    />
  );
}
