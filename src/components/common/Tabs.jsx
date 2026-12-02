import { useState } from 'react';

/**
 * Global Tabs Component
 * Tabbed interface with consistent styling
 */
export default function Tabs({
  tabs = [], // [{label: string, id: string, icon?: React.Component, content: React.ReactNode}, ...]
  defaultTab,
  onChange,
  className = '',
}) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    onChange?.(tabId);
  };

  const activeTabData = tabs.find(tab => tab.id === activeTab);

  return (
    <div className={className}>
      {/* Tab List */}
      <div className="flex rounded-t-lg border-b border-slate-200 bg-white">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-tide text-tide'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.icon && <tab.icon size={16} />}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-b-lg border border-t-0 border-slate-200 bg-white p-5">
        {activeTabData?.content}
      </div>
    </div>
  );
}
