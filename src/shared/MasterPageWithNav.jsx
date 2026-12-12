import { useNavigate, useLocation } from "react-router-dom";
import { MasterDropdown } from "../components";

export default function MasterPageWithNav({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Get current master name from URL
  const currentMasterName = location.pathname.split("/").pop();

  const handleMasterChange = (masterName) => {
    navigate(`/master/${masterName}`);
  };

  return (
    <div>
      {/* Navbar with Master Dropdown (relative z-30 lets the flyout float above page content) */}
      <div className="relative z-30 mb-6 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-4">
            {/* Master Label */}
            <span className="text-sm font-semibold text-slate-700">Master :</span>

            {/* Premium Master Dropdown */}
            <MasterDropdown
              value={currentMasterName}
              onChange={handleMasterChange}
            />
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