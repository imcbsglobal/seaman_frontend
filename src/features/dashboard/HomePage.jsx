import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity, ArrowRight, ArrowUpRight, Briefcase, Clock3, DollarSign,
  ChartPie, FileText, LayoutDashboard, RefreshCw, Ship,
} from "lucide-react";
import { apiFetch } from "../../shared/api";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/data-display/StatusBadge";
import PageHeader from "../../shared/PageHeader";
import SectionHeading from "../../shared/SectionHeading";
import { TABLE_HEAD_CLASS, TABLE_ROW_CLASS } from "../../utils/uiStyles";
import { useAuth } from "../auth/AuthContext";
import harbour from "./harbour.svg";
import MetricIllustration from "./MetricIllustration";
import "./dashboard.css";

const series = [
  { key: "quotation", label: "Quotations", color: "var(--color-tide)", icon: FileText },
  { key: "booking", label: "Bookings", color: "var(--color-blue-800)", icon: Briefcase },
  { key: "invoice", label: "Invoices", color: "var(--color-teal-700)", icon: DollarSign },
];
const number = value => value == null ? "—" : value.toLocaleString();
const report = type => `/report/reports/${type}`;
const dateLabel = (date, options) => date.toLocaleDateString("en-GB", options);
const timeLabel = value => new Date(value).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function activityBuckets(data, period) {
  if (period === "1D") {
    const today = data.updated.slice(0, 10);
    const counts = data.activity[today] || {};
    return [{
      key: today,
      label: dateLabel(new Date(today + "T12:00:00"), { day: "numeric", month: "short" }),
      quotation: counts.quotation || 0,
      booking: counts.booking || 0,
      invoice: counts.invoice || 0,
    }];
  }
  const monthly = period === "6M";
  const days = period === "7D" ? 7 : 30;
  const today = new Date(data.updated.slice(0, 10) + "T12:00:00");
  const count = monthly ? 6 : days;
  const buckets = Array.from({ length: count }, (_, i) => {
    const date = new Date(today);
    if (monthly) date.setMonth(today.getMonth() + i - 5, 1);
    else date.setDate(today.getDate() + i - days + 1);
    const key = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(part => String(part).padStart(2, "0")).join("-");
    return {
      key: monthly ? key.slice(0, 7) : key,
      label: dateLabel(date, monthly ? { month: "short" } : { day: "numeric", month: "short" }),
      quotation: 0, booking: 0, invoice: 0,
    };
  });
  const byKey = new Map(buckets.map(bucket => [bucket.key, bucket]));
  for (const [day, counts] of Object.entries(data.activity)) {
    const bucket = byKey.get(monthly ? day.slice(0, 7) : day);
    if (bucket) series.forEach(({ key }) => { bucket[key] += counts[key] || 0; });
  }
  return buckets;
}

function ActivityChart({ data }) {
  const [period, setPeriod] = useState("7D");
  const [selected, setSelected] = useState(null);
  const visible = selected ? series.filter(item => item.key === selected) : series;
  const buckets = activityBuckets(data, period);
  const peak = Math.max(...buckets.flatMap(row => visible.map(s => row[s.key])));
  const step = Math.max(1, Math.ceil(peak / 4));
  return (
    <section className="ui-panel dash-chart">
      <div className="dash-heading">
        <SectionHeading icon={Activity}>Transaction activity</SectionHeading>
        <div className="dash-period" role="group" aria-label="Activity period">
          {["1D", "7D", "30D", "6M"].map(value => (
            <button key={value} aria-pressed={period === value} onClick={() => setPeriod(value)}>
              {value}
            </button>
          ))}
        </div>
      </div>
      <div className="dash-legend" role="group" aria-label="Highlight a transaction type">
        {series.map(({ key, label, color }) => (
          <button key={key} aria-pressed={selected === key}
            title={selected === key ? "Show all transactions" : `Show only ${label.toLowerCase()}`}
            onClick={() => setSelected(selected === key ? null : key)}>
            <i style={{ background: color }} />{label}
            <b>{number(buckets.reduce((sum, row) => sum + row[key], 0))}</b>
          </button>
        ))}
      </div>
      {peak ? (
        <div className="dash-plot">
          {[0, 1, 2, 3, 4].map(tick => (
            <div className="dash-gridline" key={tick} style={{ bottom: tick * 25 + "%" }}>
              <span>{number(tick * step)}</span>
            </div>
          ))}
          {buckets.map((row, index) => (
            <div key={row.key} className="dash-bars" tabIndex={0}
              aria-label={[row.label, ...visible.map(s => s.label + " " + row[s.key])].join(", ")}>
              {visible.map(({ key, color }) => (
                <i key={key} style={{ background: color, height: row[key] ? `max(2px, ${row[key] / (4 * step) * 100}%)` : 0 }} />
              ))}
              {(period !== "30D" || index % 6 === 2) && <small>{row.label}</small>}
              <div className="dash-tooltip" aria-hidden="true" style={{
                left: index < buckets.length / 3 ? 0 : undefined,
                right: index > buckets.length * 2 / 3 ? 0 : undefined,
              }}>
                <b>{row.label}</b>
                {visible.map(s => <span key={s.key}>{s.label} <b>{number(row[s.key])}</b></span>)}
              </div>
            </div>
          ))}
        </div>
      ) : <p className="dash-empty">No {selected ? visible[0].label.toLowerCase() : "transactions"} in this period</p>}
    </section>
  );
}

function Departures({ sailings }) {
  return (
    <section className="ui-panel dash-departures">
      <div className="dash-heading">
        <SectionHeading icon={Ship}>Upcoming sailings</SectionHeading>
        <Link to={report("booking")}>Bookings <ArrowUpRight /></Link>
      </div>
      <div className="dash-harbour" aria-hidden="true">
        <img src={harbour} alt="" width="600" height="140" />
      </div>
      {sailings.length ? sailings.map((row, index) => {
        const date = new Date(row.date + "T12:00:00");
        return (
          <div className="dash-sailing" key={row.job} data-next={index === 0}>
            <time dateTime={row.date}>
              <b>{date.getDate()}</b>{dateLabel(date, { month: "short" })}
            </time>
            <div className="min-w-0 flex-1">
              <div className="dash-route">
                <span title={row.origin}>{row.origin}</span>
                {index === 0 ? (
                  <span className="dash-route-line" aria-hidden="true"><Ship size={16} /></span>
                ) : <ArrowRight className="shrink-0 text-tide" size={14} aria-hidden="true" />}
                <span className="sr-only">to</span>
                <span title={row.destination}>{row.destination}</span>
              </div>
              <p className="mt-1 truncate text-xs text-slate-500">{[row.vessel, row.job].filter(Boolean).join(" · ")}</p>
            </div>
            {index === 0 && <span className="dash-next">Next</span>}
          </div>
        );
      }) : <p className="dash-empty">No upcoming sailings scheduled</p>}
    </section>
  );
}

function RecentRecords({ recent }) {
  return (
    <section className="ui-panel dash-recent">
      <div className="dash-heading"><SectionHeading icon={Clock3}>Recent records</SectionHeading></div>
      {recent.length > 0 && (
        <div className={`dash-columns ${TABLE_HEAD_CLASS}`} aria-hidden="true">
          <span>Reference</span><span>Customer</span><span>Status</span><span>Created</span>
        </div>
      )}
      {recent.length ? recent.map(row => {
        const item = series.find(s => s.key === row.type);
        const Icon = item.icon;
        return (
          <Link className={`dash-record ${TABLE_ROW_CLASS}`} key={row.type + row.number} to={report(row.type)}
            title={`Open ${item.label.toLowerCase()} report`}>
            <span className="flex min-w-0 items-center gap-2 font-medium">
              <span className="dash-icon" style={{ color: item.color }}><Icon size={15} /></span>
              <span className="truncate">{row.number}</span>
            </span>
            <span className="hidden truncate text-slate-600 sm:block">{row.customer || "—"}</span>
            <StatusBadge status={row.status} size="sm" className="justify-self-start" />
            <time dateTime={row.created}>{dateLabel(new Date(row.created), { day: "numeric", month: "short" })} · {timeLabel(row.created)}</time>
            <ArrowUpRight size={14} className="hidden text-slate-500 sm:block" />
          </Link>
        );
      }) : <p className="dash-empty">No records yet</p>}
    </section>
  );
}

const bookingColors = {
  pending: "var(--color-brass)",
  closed: "var(--color-green-800)",
};

function BookingStatus({ counts, total }) {
  const statuses = Object.keys(bookingColors).map(key => ({
    key, color: bookingColors[key], count: counts?.[key] ?? 0,
  }));
  const other = total - statuses.reduce((sum, item) => sum + item.count, 0);
  if (other > 0) statuses.push({ key: "other", color: "var(--color-slate-400)", count: other });

  const segments = [];
  let cumulative = 0;
  for (const { count, color } of statuses) {
    if (!count) continue;
    cumulative += count;
    segments.push(`${color} 0 ${100 * cumulative / total}%`);
  }

  return (
    <section className="ui-panel">
      <div className="dash-heading"><SectionHeading icon={ChartPie}>Booking status</SectionHeading></div>
      {!total || !counts ? (
        <p className="dash-empty">{total ? "Booking status unavailable" : "No bookings yet"}</p>
      ) : (
        <div className="dash-breakdown">
          <div className="dash-ring" style={{ background: `conic-gradient(${segments.join(", ")})` }}>
            <div><strong>{number(total)}</strong>Total</div>
          </div>
          <dl>
            {statuses.map(({ key, color, count }) => (
              <div key={key}>
                <dt><i style={{ background: color }} />{key}</dt>
                <dd>{number(count)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef(false);
  const refresh = useCallback(async () => {
    if (pending.current || document.hidden) return;
    pending.current = true;
    setRefreshing(true);
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await apiFetch(`/transactions/dashboard/?tz=${encodeURIComponent(zone)}`);
      if (!result?.totals || !result.activity || !Array.isArray(result.recent) || !Array.isArray(result.sailings)) {
        throw new Error("Invalid dashboard response");
      }
      setData(result);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setRefreshing(false);
      pending.current = false;
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(refresh, 0);
    const interval = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [refresh]);

  const totals = data?.totals;
  const invoicesThisMonth = data && Object.entries(data.activity)
    .filter(([day]) => day.startsWith(data.updated.slice(0, 7)))
    .reduce((sum, [, counts]) => sum + (counts.invoice || 0), 0);
  const metrics = [
    ["Open quotations", totals?.open, "quotation", `${number(totals?.quotations)} total quotations`],
    ["Bookings", totals?.bookings, "booking", `${number(totals?.pending)} pending`],
    ["Invoices issued", totals?.invoices, "invoice", `${number(invoicesThisMonth)} this month`],
  ];
  return (
    <div className="dashboard">
      <PageHeader title="Operations overview" icon={LayoutDashboard} spacing="none"
        loading={!data && !failed}
        description={`${user?.username || "Dashboard"} · ${dateLabel(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`}
        actions={<>
          {data && <span className="dash-sync"><i className={failed ? "bg-amber-600" : "bg-emerald-600"} />
            Updated {timeLabel(data.updated)}</span>}
          <Button size="sm" variant="secondary" icon={RefreshCw} onClick={refresh} loading={refreshing}>
            Refresh
          </Button>
        </>} />
      {failed && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        {data ? "Refresh failed. Showing the last available readings." : "Dashboard unavailable. Select Refresh to retry."}
      </p>}
      <div className="dash-metrics">
        {metrics.map(([label, value, type, caption]) => (
          <Link key={type} className="dash-metric ui-panel" data-type={type} to={report(type)}>
            <div>
              <span>{label}<ArrowUpRight size={14} /></span>
              <strong>{number(value)}</strong>
              <small>{caption}</small>
            </div>
            <MetricIllustration type={type} />
          </Link>
        ))}
      </div>
      <div className="dash-grid">
        {data && <ActivityChart data={data} />}
        {data && <Departures sailings={data.sailings} />}
        {data && <RecentRecords recent={data.recent} />}
        {data && <BookingStatus counts={data.booking_status} total={totals.bookings} />}
      </div>
    </div>
  );
}
