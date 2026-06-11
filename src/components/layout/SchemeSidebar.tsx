import { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  GitCompare,
  FileText,
} from 'lucide-react';
import { useSolarStore } from '../../store/useSolarStore';
import { cn } from '../../lib/utils';

export function SchemeSidebar() {
  const {
    schemes,
    activeSchemeId,
    compareSchemeIds,
    sidebarOpen,
    switchScheme,
    deleteScheme,
    updateName,
    toggleCompare,
    createScheme,
  } = useSolarStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const startEditing = (id: string, name: string) => {
    setEditingId(id);
    setEditValue(name);
  };

  const commitEdit = async () => {
    if (editingId) {
      const trimmed = editValue.trim();
      if (trimmed) {
        await updateName(editingId, trimmed);
      }
      setEditingId(null);
      setEditValue('');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleCreate = async () => {
    const name = `我的方案 ${(schemes.length + 1).toString().padStart(2, '0')}`;
    await createScheme({ name });
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个方案吗？')) {
      await deleteScheme(id);
    }
  };

  if (!sidebarOpen) {
    return (
      <aside className="hidden lg:block w-0 overflow-hidden border-r border-ink-100 transition-all duration-300" />
    );
  }

  return (
    <aside
      className={cn(
        'fixed lg:static inset-y-0 left-0 z-20 flex w-[280px] flex-col',
        'border-r border-ink-100 bg-white/95 backdrop-blur-sm',
        'transition-all duration-300',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:border-0 lg:overflow-hidden'
      )}
    >
      <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
        <h2 className="font-display text-base text-ink-900">我的方案</h2>
        <button
          onClick={handleCreate}
          className="btn-ghost !p-1.5"
          title="新建方案"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {schemes.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-solar-50">
            <FileText className="h-7 w-7 text-solar-500" />
          </div>
          <p className="text-sm text-ink-500">
            还没有方案，点击新建方案开始
          </p>
          <button onClick={handleCreate} className="btn-primary mt-1">
            <Plus className="h-4 w-4" />
            新建方案
          </button>
        </div>
      ) : (
        <div className="scroll-thin flex-1 overflow-y-auto py-2">
          {schemes.map((scheme) => {
            const isActive = scheme.id === activeSchemeId;
            const isComparing = compareSchemeIds.includes(scheme.id);
            const isEditing = editingId === scheme.id;

            return (
              <div
                key={scheme.id}
                onClick={() => !isEditing && switchScheme(scheme.id)}
                className={cn(
                  'group relative mx-2 mb-1 cursor-pointer rounded-xl px-3 py-2.5',
                  'transition-all duration-200',
                  isActive
                    ? 'bg-solar-gradient text-white shadow-gradient-border'
                    : 'hover:bg-ink-50 text-ink-800'
                )}
              >
                {isEditing ? (
                  <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
                    <input
                      ref={inputRef}
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={commitEdit}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit();
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      className="input-base !py-1 !text-sm !w-full !bg-white/95"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="min-w-0 flex-1"
                        onDoubleClick={() => startEditing(scheme.id, scheme.name)}
                      >
                        <div
                          className={cn(
                            'truncate text-sm font-medium',
                            isActive ? 'text-white' : 'text-ink-800'
                          )}
                        >
                          {scheme.name}
                        </div>
                        <div
                          className={cn(
                            'mt-0.5 truncate text-[11px]',
                            isActive ? 'text-white/80' : 'text-ink-500'
                          )}
                        >
                          {scheme.params.roofArea}㎡ · {scheme.params.orientation}向
                          {scheme.result?.paybackYears
                            ? ` · 回本${scheme.result.paybackYears.toFixed(1)}年`
                            : ''}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditing(scheme.id, scheme.name);
                          }}
                          className={cn(
                            'rounded-lg p-1 transition-opacity',
                            'opacity-0 group-hover:opacity-100 focus:opacity-100',
                            isActive
                              ? 'hover:bg-white/20 text-white'
                              : 'hover:bg-ink-100 text-ink-500'
                          )}
                          title="重命名"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(scheme.id, e)}
                          className={cn(
                            'rounded-lg p-1 transition-opacity',
                            'opacity-0 group-hover:opacity-100 focus:opacity-100',
                            isActive
                              ? 'hover:bg-white/20 text-white'
                              : 'hover:bg-rose-50 text-rose-500'
                          )}
                          title="删除"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompare(scheme.id);
                        }}
                        className={cn(
                          'flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-all',
                          isComparing
                            ? isActive
                              ? 'bg-white/25 text-white'
                              : 'bg-solar-100 text-solar-700'
                            : isActive
                              ? 'bg-white/10 text-white/70 hover:bg-white/20'
                              : 'bg-ink-50 text-ink-500 hover:bg-ink-100'
                        )}
                        title={isComparing ? '移出对比' : '加入对比'}
                      >
                        <GitCompare className="h-3 w-3" />
                        {isComparing ? '对比中' : '对比'}
                      </button>
                      {isComparing && (
                        <span
                          className={cn(
                            'flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold',
                            isActive
                              ? 'bg-white text-solar-700'
                              : 'bg-solar-600 text-white'
                          )}
                        >
                          {compareSchemeIds.indexOf(scheme.id) + 1}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="border-t border-ink-100 px-4 py-2.5 text-[11px] text-ink-400">
        共 {schemes.length} 个方案
      </div>
    </aside>
  );
}
