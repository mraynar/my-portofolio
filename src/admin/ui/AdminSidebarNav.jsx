import { Icon } from "../../components";

export function AdminSidebarNav({
  tabs,
  activeTab,
  onSelectTab,
  drawerOpen,
  onCloseDrawer,
  connectedLabel,
}) {
  const renderLinks = () => (
    <nav aria-label="Admin sections" className="space-y-1 p-3">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              onSelectTab(tab.id);
              onCloseDrawer();
            }}
            aria-current={isActive ? "page" : undefined}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md px-3 text-sm transition-colors duration-150"
            style={{
              backgroundColor: isActive ? "var(--ink)" : "transparent",
              color: isActive ? "var(--canvas)" : "var(--ink)",
              fontWeight: isActive ? 500 : 400,
            }}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon name={tab.icon} size={16} />
              <span className="truncate">{tab.label}</span>
            </span>
            {tab.count !== null ? (
              <span
                className="font-mono text-xs tabular-nums"
                style={{ opacity: isActive ? 0.9 : 0.6 }}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside
        className="hidden w-64 shrink-0 border-r lg:block"
        style={{ borderColor: "var(--line)", backgroundColor: "var(--canvas)" }}
      >
        <div className="sticky top-[64px] flex h-[calc(100vh-64px)] flex-col justify-between">
          {renderLinks()}
          <div
            className="border-t p-4 font-mono text-xs"
            style={{ borderColor: "var(--line)", color: "var(--muted)" }}
          >
            {connectedLabel}
          </div>
        </div>
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div onClick={onCloseDrawer} className="fixed inset-0 bg-black/50" />
          <div
            className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r"
            style={{ backgroundColor: "var(--canvas)", borderColor: "var(--line)" }}
          >
            <div>
              <div
                className="flex min-h-[64px] items-center justify-between border-b px-4"
                style={{ borderColor: "var(--line)" }}
              >
                <span className="text-sm font-medium">CMS Navigation</span>
                <button
                  type="button"
                  onClick={onCloseDrawer}
                  aria-label="Close drawer"
                  className="editorial-btn-secondary min-w-[44px] px-3"
                >
                  <Icon name="x" size={16} />
                </button>
              </div>
              {renderLinks()}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
