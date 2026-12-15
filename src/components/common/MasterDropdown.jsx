import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { apiFetch } from '../../shared/api';
import {
  ChevronDown,
  ChevronRight,
  Users,
  User,
  DollarSign,
  Percent,
  Receipt,
  Ship,
  Anchor,
  Route,
  Box,
  Package,
  MapPin,
  Ruler,
  Plane,
  PlaneTakeoff,
} from 'lucide-react';

// Map master names to permission keys
const MASTER_PERMISSION_KEYS = {
  customer: "master.customer",
  user: "master.user",
  currency: "master.currency",
  tax: "master.tax",
  billingitem: "master.billingitem",
  vessel: "master.vessel",
  port: "master.port",
  line: "master.line",
  cargosize: "master.cargosize",
  cargotype: "master.cargotype",
  location: "master.location",
  unit: "master.unit",
  airport: "master.airport",
  flight: "master.flight",
};

// Main masters (independent tiles in the primary panel)
const mainMasters = [
  { name: 'customer', label: 'Customer', icon: Users },
  { name: 'user', label: 'User', icon: User },
  { name: 'currency', label: 'Currency', icon: DollarSign },
  { name: 'tax', label: 'Tax', icon: Percent },
];

// Freight masters (shown in the floating flyout)
const freightMasters = [
  { name: 'billingitem', label: 'Billing Item', icon: Receipt },
  { name: 'vessel', label: 'Vessel', icon: Ship },
  { name: 'port', label: 'Port', icon: Anchor },
  { name: 'line', label: 'Line', icon: Route },
  { name: 'cargosize', label: 'Cargo Size', icon: Ruler },
  { name: 'cargotype', label: 'Cargo Type', icon: Box },
  { name: 'location', label: 'Location', icon: MapPin },
  { name: 'unit', label: 'Unit', icon: Package },
  { name: 'airport', label: 'Airport', icon: Plane },
  { name: 'flight', label: 'Flight', icon: PlaneTakeoff },
];

const allMasters = [...mainMasters, ...freightMasters];

/**
 * Master Dropdown Component
 * - 2x2 icon tiles for the independent masters
 * - "Billing Item" row opens a separate floating flyout (on click only), aligned to that row
 * - Navigation is handled by the parent through onChange(masterName)
 */
export default function MasterDropdown({ value, onChange }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showFlyout, setShowFlyout] = useState(false);
  const [permissions, setPermissions] = useState({});
  const [loadingPerms, setLoadingPerms] = useState(true);
  const containerRef = useRef(null);

  // Load permissions
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        if (user?.username && user?.clientId) {
          const result = await apiFetch(`/user-control/permissions/${user.username}/`);
          const perms = {};
          if (Array.isArray(result)) {
            result.forEach(p => {
              perms[p.menu] = p.allowed;
            });
          } else if (result?.permissions) {
            Object.keys(result.permissions).forEach(key => {
              perms[key] = result.permissions[key];
            });
          }
          setPermissions(perms);
        }
      } catch (err) {
        console.warn('Failed to load permissions:', err);
      } finally {
        setLoadingPerms(false);
      }
    };
    
    loadPermissions();
  }, [user?.username, user?.clientId]);

  const selectedMaster = allMasters.find((m) => m.name === value);
  const freightActive = freightMasters.some((m) => m.name === value);
  
  // Check if user is admin
  const isAdmin = !user?.clientId || user?.role === 'admin';
  
  // Filter masters based on permissions
  const hasPermission = (masterName) => {
    return isAdmin || (!loadingPerms && permissions[MASTER_PERMISSION_KEYS[masterName]] === true);
  };
  
  const filteredMainMasters = mainMasters.filter(m => hasPermission(m.name));
  const filteredFreightMasters = freightMasters.filter(m => hasPermission(m.name));

  const closeAll = () => {
    setIsOpen(false);
    setShowFlyout(false);
  };

  // Close on outside click and Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        closeAll();
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') closeAll();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleSelect = (masterName) => {
    onChange?.(masterName);
    closeAll();
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => (isOpen ? closeAll() : setIsOpen(true))}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={`flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2 text-[13px] font-medium text-slate-700 shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-tide/25 ${
          isOpen
            ? 'border-tide/50 ring-2 ring-tide/15'
            : 'border-slate-300 hover:border-slate-400'
        }`}
      >
        {selectedMaster ? (
          <>
            <selectedMaster.icon size={14} className="text-tide" />
            <span>{selectedMaster.label}</span>
          </>
        ) : (
          <span className="text-slate-500">Select master...</span>
        )}
        <ChevronDown
          size={14}
          className={`ml-1 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Main panel */}
      <div
        role="menu"
        className={`absolute left-0 top-full z-50 mt-2 w-60 origin-top-left rounded-2xl bg-white p-1.5 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5 transition duration-150 ${
          isOpen
            ? 'translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
        }`}
      >
        {/* 2x2 independent tiles */}
        <div className="grid grid-cols-2 gap-1">
          {filteredMainMasters.map((master) => {
            const Icon = master.icon;
            const isSelected = value === master.name;

            return (
              <button
                key={master.name}
                type="button"
                role="menuitem"
                onClick={() => handleSelect(master.name)}
                className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-all ${
                  isSelected
                    ? 'border-tide bg-red-50 text-tide-dark'
                    : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  size={18}
                  strokeWidth={1.75}
                  className={isSelected ? 'text-tide' : 'text-slate-500'}
                />
                <span className="text-xs font-medium">{master.label}</span>
              </button>
            );
          })}
        </div>

        {/* Divider */}
        <div className="mx-1 my-1 h-px bg-slate-100" />

        {/* Billing Item row + floating flyout */}
        {filteredFreightMasters.length > 0 && (
          <div className="relative">
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={showFlyout}
              onClick={() => setShowFlyout((s) => !s)}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-all ${
                showFlyout ? 'bg-slate-100' : 'hover:bg-slate-50'
              } ${freightActive ? 'text-tide-dark' : 'text-slate-700'}`}
            >
              <Receipt
                size={14}
                className={freightActive ? 'text-tide' : 'text-slate-500'}
              />
              <span className="flex-1">Billing Item</span>
              <ChevronRight
                size={14}
                className={`text-slate-400 transition-transform duration-200 ${
                  showFlyout ? 'translate-x-0.5' : ''
                }`}
              />
            </button>

            {/* Flyout: left-full = beside the row, -top-1.5 = aligned with row top, opens on click only */}
            <div
              className={`absolute -top-1.5 left-full z-50 pl-2.5 transition duration-150 ${
                showFlyout
                  ? 'translate-x-0 opacity-100'
                  : 'pointer-events-none -translate-x-1 opacity-0'
              }`}
            >
              <div className="w-[16.5rem] rounded-2xl bg-white p-1.5 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5">
                <div className="grid grid-cols-2 gap-0.5">
                  {filteredFreightMasters.map((master) => {
                    const Icon = master.icon;
                    const isSelected = value === master.name;

                    return (
                      <button
                        key={master.name}
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelect(master.name)}
                        className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-red-50 text-tide-dark'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Icon
                          size={14}
                          className={isSelected ? 'text-tide' : 'text-slate-500'}
                        />
                        {master.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}