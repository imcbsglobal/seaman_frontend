import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../../shared/PageHeader";
import { Card, Dropdown } from "../../../components";
import { masterPages_list } from "../../registry";
import { PAGE_WIDTH_CLASS } from "../../../utils/uiStyles";

export default function MasterLanding() {
  const navigate = useNavigate();

  const masterOptions = masterPages_list.map((page) => ({
    label: page.label,
    value: page.name,
  }));

  return (
    <div>
      {/* Master selector bar */}
      <div className="mb-6 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-700">Master :</span>
          <div className="w-56">
            <Dropdown
              options={masterOptions}
              value={null}
              onChange={(name) => navigate(`/master/${name}`)}
              placeholder="Select master"
              searchable
            />
          </div>
        </div>
      </div>

      {/* Page content */}
      <div className={`${PAGE_WIDTH_CLASS} px-4`}>
        <PageHeader
          title="Master Data"
          description="Select a master from the dropdown above or choose from the list below"
        />

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {masterPages_list.map((page) => (
            <Link
              key={page.name}
              to={`/master/${page.name}`}
              className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide"
            >
              <Card className="h-full transition-colors hover:border-tide hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-ink">{page.label}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage {page.label.toLowerCase()}
                    </p>
                  </div>
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-tide" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}