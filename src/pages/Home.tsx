import { useEffect } from 'react';
import { TopNav } from '@/components/layout/TopNav';
import { SchemeSidebar } from '@/components/layout/SchemeSidebar';
import ParamForm from '@/components/form/ParamForm';
import ResultCards from '@/components/result/ResultCards';
import RevenueChart from '@/components/chart/RevenueChart';
import SensitivityTable from '@/components/analysis/SensitivityTable';
import ComparePanel from '@/components/compare/ComparePanel';
import CalculationHistory from '@/components/history/CalculationHistory';
import { useSolarStore } from '@/store/useSolarStore';
import { Sparkles, Sun, Loader2, History } from 'lucide-react';

function EmptyStateGuide() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-10 text-center animate-fade-in">
      <div className="relative">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-solar-gradient shadow-gradient-border">
          <Sun className="h-12 w-12 text-white" />
        </div>
        <Sparkles className="absolute -right-2 -top-2 h-8 w-8 text-solar-500 animate-pulse" />
      </div>
      <div className="max-w-md">
        <h2 className="font-display text-2xl text-ink-900 mb-2">
          欢迎使用太阳能屋顶估算器
        </h2>
        <p className="text-ink-500 text-sm leading-relaxed">
          点击右上角「
          <span className="text-solar-700 font-semibold">新建方案</span>
          」按钮，输入屋顶面积、朝向、倾角等参数，
          系统将立即为您计算年发电量、投资回本周期和长期收益，并支持多方案对比和敏感性分析。
        </p>
      </div>
      <div className="grid w-full max-w-2xl grid-cols-1 sm:grid-cols-3 gap-3 text-left mt-4">
        {[
          { title: '精准估算', desc: '本地简化物理模型，朝向/倾角系数校正' },
          { title: '收益曲线', desc: '25 年逐年收益推演，标注回本时点' },
          { title: '本地存储', desc: '所有数据仅保存在本机文件，隐私安全' },
        ].map((it, i) => (
          <div
            key={it.title}
            className="card p-4 animate-fade-in-up"
            style={{ animationDelay: `${100 + i * 120}ms` }}
          >
            <h4 className="text-sm font-semibold text-ink-800 mb-1">{it.title}</h4>
            <p className="text-xs text-ink-500 leading-relaxed">{it.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingOverlay() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-ink-500">
        <Loader2 className="h-10 w-10 animate-spin text-solar-600" />
        <p className="text-sm">正在加载数据...</p>
      </div>
    </div>
  );
}

export default function Home() {
  const init = useSolarStore((s) => s.init);
  const initialized = useSolarStore((s) => s.initialized);
  const schemes = useSolarStore((s) => s.schemes);
  const activeSchemeId = useSolarStore((s) => s.activeSchemeId);
  const sidebarOpen = useSolarStore((s) => s.sidebarOpen);
  const compareSchemeIds = useSolarStore((s) => s.compareSchemeIds);

  const activeScheme = schemes.find((s) => s.id === activeSchemeId) ?? null;
  const hasActive = !!activeScheme;
  const showCompare = compareSchemeIds.length > 0;

  useEffect(() => {
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!initialized) {
    return (
      <div className="flex h-screen flex-col">
        <TopNav />
        <div className="flex-1">
          <LoadingOverlay />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-sky-gradient">
      <TopNav />

      <div className="flex flex-1 overflow-hidden">
        <aside
          className={`shrink-0 border-r border-ink-100 bg-white/60 backdrop-blur-sm transition-[width,transform] duration-300 ease-out-cubic overflow-hidden ${sidebarOpen ? 'w-72 lg:w-80 translate-x-0' : 'w-0 -translate-x-full lg:translate-x-0'}`}
        >
          <div className="h-full w-72 lg:w-80">
            <SchemeSidebar />
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto scroll-thin">
          {!hasActive ? (
            <EmptyStateGuide />
          ) : (
            <div className="mx-auto max-w-[1800px] px-4 py-6 lg:px-6 space-y-6">
              <section
                className="animate-fade-in-up"
                style={{ animationDelay: '0ms' }}
              >
                <ResultCards />
              </section>

              <div
                className="grid grid-cols-1 xl:grid-cols-3 gap-6"
                style={{ animationDelay: '80ms' }}
              >
                <div className="xl:col-span-1 animate-fade-in-up">
                  <ParamForm />
                </div>

                <div className="xl:col-span-2 space-y-6">
                  <section
                    className="card animate-fade-in-up"
                    style={{ animationDelay: '120ms' }}
                  >
                    <div className="card-header">
                      <h3 className="font-display text-base text-ink-800">
                        25 年收益推演
                      </h3>
                      <span className="tag tag-info">累计净收益曲线</span>
                    </div>
                    <div className="card-body">
                      <RevenueChart />
                    </div>
                  </section>

                  <section
                    className="card animate-fade-in-up"
                    style={{ animationDelay: '200ms' }}
                  >
                    <div className="card-header">
                      <h3 className="font-display text-base text-ink-800">
                        敏感性分析
                      </h3>
                      <span className="tag tag-warning">单因素 ±10% 扰动</span>
                    </div>
                    <div className="card-body">
                      <SensitivityTable />
                    </div>
                  </section>

                  <section
                    className="card animate-fade-in-up"
                    style={{ animationDelay: '240ms' }}
                  >
                    <div className="card-header">
                      <div className="flex items-center gap-2">
                        <History className="h-4 w-4 text-solar-600" />
                        <h3 className="font-display text-base text-ink-800">
                          历史估算
                        </h3>
                      </div>
                      <span className="tag tag-info">参数修改自动记录</span>
                    </div>
                    <div className="card-body">
                      <CalculationHistory />
                    </div>
                  </section>
                </div>
              </div>

              {showCompare && (
                <section
                  className="card animate-fade-in-up"
                  style={{ animationDelay: '280ms' }}
                >
                  <div className="card-header">
                    <h3 className="font-display text-base text-ink-800">
                      方案对比
                    </h3>
                    <span className="tag tag-success">
                      已选 {compareSchemeIds.length}/3 方案
                    </span>
                  </div>
                  <div className="card-body">
                    <ComparePanel />
                  </div>
                </section>
              )}

              <footer className="pt-2 pb-6 text-center text-[11px] text-ink-400">
                计算模型：简化光伏估算，实际收益受组件品牌、逆变器效率、电网政策等因素影响
              </footer>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
