// Renders accessible tab buttons with prototype button classes.
export function Tabs({ ariaLabel, tabs = [], activeKey, onChange }) {
  return (
    <div aria-label={ariaLabel} className="topbar-actions" role="tablist">
      {tabs.map((tab) => {
        const selected = tab.key === activeKey

        return (
          <button
            aria-selected={selected}
            className={selected ? 'btn-primary' : 'btn-secondary'}
            id={`${tab.key}-tab`}
            key={tab.key}
            onClick={() => onChange(tab.key)}
            role="tab"
            type="button"
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
