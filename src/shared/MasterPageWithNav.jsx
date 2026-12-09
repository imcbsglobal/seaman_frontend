import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import { masterPages_list } from "../features/registry";

// Split masters into standalone and General
const standaloneMasters = masterPages_list.slice(0, 4); // First 4: Customer, User, Currency, Tax
const generalMasters = masterPages_list.slice(4); // Last 10: Billing Item through Line

export default function MasterPageWithNav({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [generalOpen, setGeneralOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!dropdownOpen && !generalOpen) return undefined;

    const closeDropdowns = () => {
      setDropdownOpen(false);
      setGeneralOpen(false);
    };
    const handleOutsideClick = (event) => {
      if (!dropdownRef.current?.contains(event.target)) closeDropdowns();
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") closeDropdowns();
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [dropdownOpen, generalOpen]);

  // Get current master name from URL
  const currentMasterName = location.pathname.split("/").pop();
  const currentMaster = masterPages_list.find((m) => m.name === currentMasterName);
  const selectedMaster = currentMaster || { name: "", label: "Select Master" };
  const selectedGeneralMaster = generalMasters.find((m) => m.name === selectedMaster.name);
  const generalSelection = selectedGeneralMaster || generalMasters[0];
  const generalMasterLabel = generalSelection.label;

  const handleSelectMaster = (name) => {
    navigate(`/master/${name}`);
    setDropdownOpen(false);
    setGeneralOpen(false);
  };

  return (
    <div>
      {/* Navbar with Master Dropdown */}
      <div className="mb-6 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div ref={dropdownRef} className="flex items-center gap-4 justify-start relative">
            {/* Master Label */}
            <span className="text-sm font-semibold text-slate-700">Master :</span>

            {/* Master Pages Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  const nextOpen = !dropdownOpen;
                  setDropdownOpen(nextOpen);
                  if (!nextOpen) setGeneralOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide transition-colors"
              >
                <div className="h-2 w-2 rounded-full bg-tide"></div>
                {selectedMaster.label}
                <ChevronDown size={16} className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-1 w-56 rounded-md border border-slate-200 bg-white shadow-lg"
                >
                  <ul className="max-h-96 overflow-y-auto py-1">
                    {standaloneMasters.map((page) => (
                      <li key={page.name}>
                        <button
                          role="menuitem"
                          onClick={() => handleSelectMaster(page.name)}
                          className={`w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-tide ${
                            selectedMaster.name === page.name
                              ? "bg-tide/10 text-tide font-medium"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <div className={`h-1.5 w-1.5 rounded-full ${
                            selectedMaster.name === page.name ? "bg-tide" : "bg-slate-400"
                          }`}></div>
                          {page.label}
                        </button>
                      </li>
                    ))}
                    <li className="mx-3 border-t border-slate-100"></li>
                  </ul>
                  <div className="relative flex items-center">
                    <button
                      role="menuitem"
                      onClick={() => handleSelectMaster(generalSelection.name)}
                      className={`flex-1 text-left flex items-center gap-3 px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-tide ${
                        selectedGeneralMaster
                          ? "bg-tide/10 text-tide font-medium"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div className={`h-1.5 w-1.5 rounded-full ${
                        selectedGeneralMaster ? "bg-tide" : "bg-slate-400"
                      }`}></div>
                      {generalMasterLabel}
                    </button>
                    <button
                      type="button"
                      aria-label={`Show other masters for ${generalSelection.label}`}
                      aria-haspopup="menu"
                      aria-expanded={generalOpen}
                      onClick={() => setGeneralOpen((open) => !open)}
                      className="self-stretch px-3 text-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-tide"
                    >
                      <ChevronRight size={16} />
                    </button>
                    {generalOpen && (
                      <div className="absolute left-full top-0 z-50 ml-1 w-56 rounded-md border border-slate-200 bg-white shadow-lg">
                        <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 border-b border-slate-100">
                          {generalMasterLabel}
                        </div>
                        <ul>
                          {generalMasters.map((page) => (
                            <li key={page.name}>
                              <button
                                role="menuitem"
                                onClick={() => handleSelectMaster(page.name)}
                                className={`w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-tide ${
                                  selectedMaster.name === page.name
                                    ? "bg-tide/10 text-tide font-medium"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                <div className={`h-1.5 w-1.5 rounded-full ${
                                  selectedMaster.name === page.name ? "bg-tide" : "bg-slate-300"
                                }`}></div>
                                {page.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="mx-auto max-w-7xl px-4">
        {children}
      </div>
    </div>
  );
}
