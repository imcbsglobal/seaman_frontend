import SectionHeading from "../../../shared/SectionHeading";
import { useState, useEffect, useMemo, useRef } from "react";
import { ListChecks, Folder, Users, ChevronDown, Search, Check, Mail, Phone } from "lucide-react";
import PageHeader from "../../../shared/PageHeader";
import { apiFetch } from "../../../shared/api";
import { useToast } from "../../../context/useToast.js";
import { Button } from "../../../components";
import { BUTTON_SIZES } from "../../../utils/constants";
import { PAGE_WIDTH_CLASS } from "../../../utils/uiStyles";
import { extractErrorMessage } from "../../../utils/errorFormatter";

/**
 * First key in each group is the parent menu, the rest are its sub-menus.
 * Permissions the backend returns that are not listed here show up under "Other".
 */
const MENU_GROUPS = {
  Dashboard: ["dashboard"],
  "Sea Export": ["seaexport", "seaexport.quotation", "seaexport.booking", "seaexport.invoice"],
  Report: ["report", "report.quotation", "report.booking", "report.invoice"],
  Master: [
    "master",
    "master.customer",
    "master.user",
    "master.currency",
    "master.tax",
    "master.billingitem",
    "master.vessel",
    "master.location",
    "master.unit",
    "master.port",
    "master.airport",
    "master.flight",
    "master.cargosize",
    "master.cargotype",
    "master.line",
  ],
  "User Control": ["usercontrol"],
  "Developer Option": ["developer"],
};

/* ───────── Searchable user dropdown ───────── */
function UserSelect({ users, value, onChange, loading }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.username, u.email].some((v) => v?.toLowerCase().includes(q))
    );
  }, [users, query]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => setActive(0), [query, open]);

  // Keep highlighted option in view while using arrow keys
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (user) => {
    onChange(user);
    setOpen(false);
    setQuery("");
  };

  const onKeyDown = (e) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[active]) choose(filtered[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  };

  const selectedLabel = value ? `${value.name || value.username} (${value.username})` : "";

  return (
    <div ref={wrapRef} className="relative">
      <div
        className={`flex items-center gap-2 rounded-md border bg-white px-3 py-2 ${
          open ? "border-red-500 ring-1 ring-red-500" : "border-slate-300"
        }`}
      >
        <Search size={16} className="shrink-0 text-slate-400" />
        <input
          value={open ? query : selectedLabel}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={loading ? "Loading users..." : "Search and select a user"}
          disabled={loading}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle user list"
          className="text-slate-400 hover:text-slate-600"
        >
          <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <ul
          ref={listRef}
          role="listbox"
          className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-3 text-sm text-slate-500">
              {users.length === 0 ? "No users found" : `No users match “${query}”`}
            </li>
          ) : (
            filtered.map((u, i) => {
              const selected = value?.username === u.username;
              return (
                <li
                  key={u.username}
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(u)}
                  className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${
                    i === active ? "bg-slate-100" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">
                      {u.name || u.username}{" "}
                      <span className="font-normal text-slate-500">({u.username})</span>
                    </p>
                    {u.email && <p className="truncate text-xs text-slate-500">{u.email}</p>}
                  </div>
                  {selected && <Check size={16} className="shrink-0 text-red-600" />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

/* ───────── Checkbox card (same look as Clear Data page) ───────── */
function MenuCheck({ checked, onChange, label }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-1.5 text-sm transition-colors ${
        checked
          ? "border-red-200 bg-red-50 text-slate-900"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 cursor-pointer rounded accent-red-600"
      />
      <span className="truncate">{label}</span>
    </label>
  );
}

function GroupCheckbox({ checked, indeterminate, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label="Select whole group"
      className="size-4 cursor-pointer rounded accent-red-600"
    />
  );
}

/* ───────── Page ───────── */
export default function UserControlAssignmentPage() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [original, setOriginal] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingPerms, setLoadingPerms] = useState(false);
  const [saving, setSaving] = useState(false);
  const { showToast, confirmToast } = useToast();

  const dirty = useMemo(
    () => JSON.stringify(permissions) !== JSON.stringify(original),
    [permissions, original]
  );

  useEffect(() => {
    (async () => {
      try {
        setUsers(await apiFetch("/user-control/users/"));
      } catch (err) {
        showToast(`Failed to load users: ${extractErrorMessage(err)}`, "error");
      } finally {
        setLoadingUsers(false);
      }
    })();
  }, [showToast]);

  useEffect(() => {
    if (!selectedUser) return;
    let cancelled = false;
    setLoadingPerms(true);
    (async () => {
      try {
        const data = await apiFetch(`/user-control/permissions/${selectedUser.username}/`);
        if (cancelled) return;
        setPermissions(data);
        setOriginal(data);
      } catch (err) {
        if (!cancelled) showToast(`Failed to load permissions: ${extractErrorMessage(err)}`, "error");
      } finally {
        if (!cancelled) setLoadingPerms(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedUser, showToast]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const selectUser = async (user) => {
    if (user.username === selectedUser?.username) return;
    if (dirty && !(await confirmToast("You have unsaved changes. Discard them and switch user?", "Discard"))) return;
    setPermissions([]);
    setOriginal([]);
    setSelectedUser(user);
  };

  const permMap = useMemo(() => new Map(permissions.map((p) => [p.menu, p])), [permissions]);

  const groups = useMemo(() => {
    const listed = new Set(Object.values(MENU_GROUPS).flat());
    const result = Object.entries(MENU_GROUPS).map(([name, keys]) => ({
      name,
      parent: permMap.get(keys[0]) || null,
      children: keys.slice(1).map((k) => permMap.get(k)).filter(Boolean),
    }));
    const extras = permissions.filter((p) => !listed.has(p.menu));
    if (extras.length) result.push({ name: "Other", parent: null, children: extras });
    return result.filter((g) => g.parent || g.children.length);
  }, [permMap, permissions]);

  const setMenus = (keys, value) =>
    setPermissions((prev) => prev.map((p) => (keys.includes(p.menu) ? { ...p, allowed: value } : p)));

  // Sub-menu on -> parent on. Last sub-menu off -> parent off. Keeps the sidebar consistent.
  const toggleChild = (group, perm) => {
    const next = !perm.allowed;
    if (next) {
      setMenus(group.parent ? [perm.menu, group.parent.menu] : [perm.menu], true);
    } else {
      const othersOn = group.children.some((c) => c.menu !== perm.menu && c.allowed);
      setMenus(!othersOn && group.parent ? [perm.menu, group.parent.menu] : [perm.menu], false);
    }
  };

  const toggleGroup = (group) => {
    const all = [group.parent, ...group.children].filter(Boolean);
    setMenus(
      all.map((p) => p.menu),
      !all.every((p) => p.allowed)
    );
  };

  const setAll = (value) => setMenus(permissions.map((p) => p.menu), value);

  const save = async () => {
    setSaving(true);
    try {
      const body = permissions.reduce((acc, p) => ({ ...acc, [p.menu]: p.allowed }), {});
      await apiFetch(`/user-control/permissions/${selectedUser.username}/`, {
        method: "PATCH",
        body: JSON.stringify({ permissions: body }),
      });
      
      // Reload permissions from backend to ensure sync
      const updated = await apiFetch(`/user-control/permissions/${selectedUser.username}/`);
      setPermissions(updated);
      setOriginal(updated);
      
      showToast(`Permissions saved for ${selectedUser.name || selectedUser.username}`, "success");
    } catch (err) {
      showToast(`Couldn't save permissions: ${extractErrorMessage(err)}`, "error");
    } finally {
      setSaving(false);
    }
  };

  const enabled = permissions.filter((p) => p.allowed).length;

  const renderGroup = (group) => {
    const all = [group.parent, ...group.children].filter(Boolean);
    const onCount = all.filter((p) => p.allowed).length;
    const allOn = onCount === all.length;
    const someOn = onCount > 0 && !allOn;
    const single = group.children.length === 0;

    return (
      <div key={group.name} className="grid gap-2 py-3 first:pt-0 last:pb-0 md:grid-cols-[170px_minmax(0,1fr)]">
        <div className="flex items-start gap-2.5 pt-1.5">
          {!single && (
            <GroupCheckbox checked={allOn} indeterminate={someOn} onChange={() => toggleGroup(group)} />
          )}
          <div>
            <SectionHeading as="h3" icon={Folder}>{group.name}</SectionHeading>
            {!single && (
              <p className="mt-0.5 text-xs text-slate-500">
                {onCount} of {all.length}
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
          {single ? (
            <MenuCheck
              checked={group.parent.allowed}
              onChange={() => toggleGroup(group)}
              label={group.parent.label}
            />
          ) : (
            group.children.map((perm) => (
              <MenuCheck
                key={perm.menu}
                checked={perm.allowed}
                onChange={() => toggleChild(group, perm)}
                label={perm.label}
              />
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={PAGE_WIDTH_CLASS}>
      <PageHeader icon={Users} loading={loadingUsers || loadingPerms} title="User Control" description="Select a user, then choose which menus they can access" />

      {/* Step 1: user */}
      <div className="mt-4 ui-panel p-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <label className="text-sm font-semibold text-slate-900">Select user</label>
          {selectedUser && (
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
              {selectedUser.email && (
                <span className="flex items-center gap-1.5">
                  <Mail size={14} className="text-slate-400" />
                  {selectedUser.email}
                </span>
              )}
              {selectedUser.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone size={14} className="text-slate-400" />
                  {selectedUser.phone}
                </span>
              )}
            </div>
          )}
        </div>
        <UserSelect users={users} value={selectedUser} onChange={selectUser} loading={loadingUsers} />
      </div>

      {/* Step 2: menus */}
      {selectedUser && (
        <div className="mt-4 ui-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <div>
              <SectionHeading icon={ListChecks}>Select menus to allow</SectionHeading>
              <p className="text-sm text-slate-500">
                {enabled} of {permissions.length} selected
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setAll(true)}
                disabled={loadingPerms}
                className="text-sm font-medium text-slate-700 hover:text-slate-900 disabled:opacity-40"
              >
                Select all
              </button>
              <button
                onClick={() => setAll(false)}
                disabled={loadingPerms || enabled === 0}
                className="text-sm font-medium text-slate-700 hover:text-slate-900 disabled:text-slate-400"
              >
                Deselect all
              </button>
              <Button size={BUTTON_SIZES.SM} onClick={save} disabled={saving || !dirty || loadingPerms}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 p-4">
            {loadingPerms ? (
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-9 animate-pulse rounded-md bg-slate-100" />
                ))}
              </div>
            ) : (
              groups.map(renderGroup)
            )}
          </div>
        </div>
      )}

    </div>
  );
}
