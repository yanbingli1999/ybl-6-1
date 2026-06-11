import { Sun, Plus, Save, GitCompare, Menu, Loader, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSolarStore } from '../../store/useSolarStore';
import { useState } from 'react';

interface NewSchemeDialogProps {
  open: boolean;
  onClose: () => void;
}

function NewSchemeDialog({ open, onClose }: NewSchemeDialogProps) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const createScheme = useSolarStore((s) => s.createScheme);
  const schemes = useSolarStore((s) => s.schemes);

  if (!open) return null;

  const generateDefaultName = (): string => {
    const count = schemes.length + 1;
    return `方案 ${count.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim() || generateDefaultName();
    setSubmitting(true);
    const result = await createScheme({ name: trimmed });
    setSubmitting(false);
    if (result) {
      setName('');
      onClose();
    } else {
      const lastError = useSolarStore.getState().lastError;
      setError(lastError ?? '创建失败，请重试');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 backdrop-blur-sm animate-fade-in">
      <form
        onSubmit={handleSubmit}
        className="w-[420px] max-w-[92vw] rounded-2xl bg-white p-6 shadow-2xl animate-fade-in-up"
      >
        <h3 className="mb-1 font-display text-xl text-ink-900">新建方案</h3>
        <p className="mb-5 text-sm text-ink-500">起个名字，记录一组参数配置</p>
        <label className="input-label mb-1.5 block">方案名称</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如：南向屋顶 60㎡"
          className={`input-base ${error ? 'input-error mb-2' : 'mb-6'}`}
        />
        {error && (
          <div className="mb-4 flex items-center gap-1.5 text-xs text-rose-500">
            <AlertCircle className="h-3.5 w-3.5" />
            {error}
          </div>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
            disabled={submitting}
          >
            取消
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? <Loader className="h-4 w-4 animate-spin" /> : null}
            {submitting ? '创建中' : '创建方案'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function TopNav() {
  const {
    schemes,
    activeSchemeId,
    switchScheme,
    toggleSidebar,
    saveStatus,
    compareSchemeIds,
    toggleCompare,
    lastError,
  } = useSolarStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;
  const compareActive = compareSchemeIds.length > 0;

  const saveIndicator = () => {
    if (saveStatus === 'saving') {
      return (
        <span className="tag tag-warning">
          <Loader className="h-3 w-3 animate-spin" />
          保存中
        </span>
      );
    }
    if (saveStatus === 'saved') {
      return (
        <span className="tag tag-success">
          <CheckCircle2 className="h-3 w-3" />
          已保存
        </span>
      );
    }
    if (saveStatus === 'error' || lastError) {
      return (
        <span className="tag tag-warning" title={lastError ?? '保存失败'}>
          <AlertCircle className="h-3 w-3" />
          保存异常
        </span>
      );
    }
    return (
      <span className="tag tag-info">
        <Save className="h-3 w-3" />
        自动保存
      </span>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-4 px-4 lg:px-6">
          <button
            onClick={toggleSidebar}
            className="btn-ghost p-2 lg:hidden"
            title="切换方案侧栏"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-solar-gradient shadow-card">
              <Sun className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display text-lg leading-tight text-ink-900">
                太阳能屋顶估算器
              </h1>
              <p className="text-[11px] leading-tight text-ink-500">
                Solar Roof ROI Calculator
              </p>
            </div>
          </div>

          <div className="ml-2 hidden md:block h-8 w-px bg-ink-200" />

          <div className="relative ml-auto md:ml-0">
            <button
              onClick={() => setDropdownOpen((o) => !o)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
              className="btn-secondary !py-1.5 min-w-[180px] max-w-[260px]"
            >
              {activeScheme ? (
                <span className="truncate text-left">{activeScheme.name}</span>
              ) : (
                <span className="text-ink-400">暂无方案</span>
              )}
              <svg
                className={`ml-auto h-4 w-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" strokeLinecap="round" />
              </svg>
            </button>

            {dropdownOpen && schemes.length > 0 && (
              <div className="absolute right-0 top-full mt-1 w-full min-w-[220px] overflow-hidden rounded-xl border border-ink-100 bg-white shadow-2xl z-20 animate-fade-in-up">
                {schemes.slice(0, 8).map((s) => (
                  <button
                    key={s.id}
                    onMouseDown={() => {
                      switchScheme(s.id);
                      setDropdownOpen(false);
                    }}
                    className={`flex w-full flex-col items-start gap-0.5 px-4 py-2.5 text-left transition-colors hover:bg-solar-50 ${s.id === activeSchemeId ? 'bg-solar-50/60' : ''}`}
                  >
                    <span
                      className={`text-sm font-medium ${s.id === activeSchemeId ? 'text-solar-700' : 'text-ink-800'}`}
                    >
                      {s.name}
                    </span>
                    <span className="text-[11px] text-ink-500">
                      {s.params.roofArea}㎡ · {s.params.orientation}向 ·{' '}
                      {s.result?.paybackYears
                        ? `回本${s.result.paybackYears.toFixed(1)}年`
                        : '未计算'}
                    </span>
                  </button>
                ))}
                {schemes.length > 8 && (
                  <div className="border-t border-ink-100 px-4 py-1.5 text-[11px] text-ink-400">
                    还有 {schemes.length - 8} 个方案，在左侧栏查看
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="hidden sm:flex">{saveIndicator()}</div>

          <button
            onClick={() => {
              if (activeScheme) toggleCompare(activeScheme.id);
            }}
            className={`btn-ghost !py-1.5 relative ${compareActive ? 'text-solar-600 bg-solar-50' : ''}`}
            disabled={!activeScheme}
            title="加入方案对比"
          >
            <GitCompare className="h-4 w-4" />
            <span className="hidden sm:inline">对比</span>
            {compareSchemeIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-solar-600 px-1 text-[10px] font-semibold text-white">
                {compareSchemeIds.length}
              </span>
            )}
          </button>

          <button onClick={() => setDialogOpen(true)} className="btn-primary !py-1.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">新建方案</span>
          </button>
        </div>
      </header>

      <NewSchemeDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}
