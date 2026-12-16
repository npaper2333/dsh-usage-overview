window.__ModuleLoader__.load({
  id: '@local/dsh-usage-overview',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    const NS = 'usageOverview'
    const COLOR_KEY = 'dsh-usage-overview-theme-color-v1'
    const COLOR_EVENT = 'dsh-usage-overview-theme-color'
    const DEFAULT_COLOR = '#4562F5'
    const PRESETS = [
      { hex: '#4562F5', zh: '深海蓝', en: 'Deep blue' },
      { hex: '#22D3EE', zh: '青色', en: 'Cyan' },
      { hex: '#22C55E', zh: '绿色', en: 'Green' },
      { hex: '#EAB308', zh: '黄色', en: 'Yellow' },
      { hex: '#F97316', zh: '橙色', en: 'Orange' },
      { hex: '#EF4444', zh: '红色', en: 'Red' },
      { hex: '#EC4899', zh: '粉色', en: 'Pink' },
      { hex: '#A855F7', zh: '紫色', en: 'Purple' },
      { hex: '#14B8A6', zh: '蓝绿', en: 'Teal' },
      { hex: '#94A3B8', zh: '灰色', en: 'Slate' },
    ]
    const ZERO = Object.freeze({ tokens: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, cost: 0, messages: 0, sessions: 0, byModel: {}, hours: new Array(24).fill(0) })

    const DICT = {
      zh: {
        title: '用量总览',
        subtitle: '本机 DSH 会话 · 本地计算',
        rangeWeek: '过去一周',
        rangeMonth: '过去一月',
        rangeYear: '过去一年',
        today: '今日用量',
        last7: '近 7 天',
        streak: '连续使用',
        days: '天',
        tokens: 'Token',
        cost: '估算费用',
        sessions: '会话',
        calls: '模型调用',
        heatTitle: '用量热力图',
        granularityDay: '每格 = 一天',
        granularityWeek: '每格 = 一周（周一至周日合计）',
        less: '少',
        more: '多',
        themeColor: '主题色',
        custom: '自定义',
        loading: '正在统计本机会话…',
        loadError: '读取本地用量失败',
        retry: '重试',
        noUsage: '这个时段没有用量记录',
        weekTotal: '周合计',
        hoverHint: '悬停任意格子，下方明细实时更新',
        breakdown: 'Token 构成',
        segOutput: '输出',
        segMiss: '未命中缓存输入',
        segHit: '缓存命中输入',
        segWrite: '缓存写入',
        byModel: '按模型',
        byHour: '活跃时段（按小时）',
        daily: '每日明细',
        close: '关闭',
        costNote: '费用为估算：按 deepseek-flash 官方价（北京时间高峰 / 空闲时段）计算；其他模型按 Flash 价估算；法定节假日未单列。',
        other: '其他',
      },
      en: {
        title: 'Usage overview',
        subtitle: 'Local DSH sessions · computed locally',
        rangeWeek: 'Past week',
        rangeMonth: 'Past month',
        rangeYear: 'Past year',
        today: 'Today',
        last7: 'Last 7 days',
        streak: 'Streak',
        days: 'days',
        tokens: 'Tokens',
        cost: 'Est. cost',
        sessions: 'Sessions',
        calls: 'Model calls',
        heatTitle: 'Usage heatmap',
        granularityDay: 'One cell = one day',
        granularityWeek: 'One cell = one week (Mon–Sun)',
        less: 'Less',
        more: 'More',
        themeColor: 'Theme colour',
        custom: 'Custom',
        loading: 'Reading local sessions…',
        loadError: 'Could not read local usage',
        retry: 'Retry',
        noUsage: 'No usage recorded for this period',
        weekTotal: 'Week total',
        hoverHint: 'Hover a cell to update the details below',
        breakdown: 'Token breakdown',
        segOutput: 'Output',
        segMiss: 'Input (cache miss)',
        segHit: 'Input (cache hit)',
        segWrite: 'Cache write',
        byModel: 'By model',
        byHour: 'Activity by hour',
        daily: 'Daily breakdown',
        close: 'Close',
        costNote: 'Cost is estimated from deepseek-flash official list prices at Beijing-time peak/idle periods; other models fall back to Flash rates; statutory holidays are not modelled.',
        other: 'Other',
      },
    }

    const CSS = `
.ug-root{--u-base:${DEFAULT_COLOR};--u-on:#ffffff;--ug-empty:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,var(--dsw-alias-bg-layer-1));--u-radius:14px;--ug-cell:12px;--ug-gap:3px;box-sizing:border-box;width:100%;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:14px;line-height:1.45;-webkit-font-smoothing:antialiased;}
.ug-root.ug-range-week{--ug-cell:26px;--ug-gap:6px;}
.ug-root.ug-range-month{--ug-cell:20px;--ug-gap:5px;}
.ug-root.ug-panel.ug-range-month{--ug-cell:18px;--ug-gap:4px;}
.ug-root.ug-panel.ug-range-year{--ug-cell:10px;--ug-gap:2px;}
.ug-root *{box-sizing:border-box;}
.ug-page{max-width:1040px;margin:0 auto;padding:26px 24px 42px;}
.ug-panel{padding:12px 12px 20px;}
.ug-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px 16px;flex-wrap:wrap;margin-bottom:18px;}
.ug-panel .ug-top{margin-bottom:12px;gap:8px;}
.ug-brand{display:flex;align-items:center;gap:11px;min-width:0;}
.ug-mark{flex:none;display:block;}
.ug-title{margin:0;font-size:21px;line-height:1.2;font-weight:650;letter-spacing:.2px;}
.ug-panel .ug-title{font-size:16px;}
.ug-sub{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:3px;}
.ug-panel .ug-sub{font-size:11px;margin-top:2px;}
.ug-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.ug-seg{display:inline-flex;padding:3px;border-radius:9px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);gap:2px;}
.ug-segbtn{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1.2;padding:5px 10px;border-radius:6px;cursor:pointer;white-space:nowrap;transition:background .12s ease,color .12s ease;}
.ug-segbtn:hover{color:var(--dsw-alias-label-primary);}
.ug-segbtn[aria-pressed="true"]{background:var(--u-base);color:var(--u-on);font-weight:600;}
.ug-panel .ug-segbtn{padding:4px 7px;font-size:11px;}
.ug-palette-wrap{position:relative;}
.ug-colorbtn{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 9px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap;}
.ug-colorbtn:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2);}
.ug-dot{display:inline-block;width:12px;height:12px;border-radius:4px;background:var(--u-base);flex:none;}
.ug-chev{font-size:9px;opacity:.65;transform:translateY(-1px);}
.ug-palette{position:fixed;z-index:9999;width:232px;padding:12px;border-radius:13px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);box-shadow:0 10px 30px rgba(0,0,0,.2);}
.ug-palette-title{font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:9px;font-weight:600;}
.ug-swatches{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;}
.ug-swatch{appearance:none;width:100%;aspect-ratio:1;padding:0;border-radius:8px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent);cursor:pointer;outline:2px solid transparent;outline-offset:1px;transition:transform .08s ease;}
.ug-swatch:hover{transform:scale(1.08);}
.ug-swatch.ug-swatch-on{outline-color:var(--dsw-alias-label-primary);}
.ug-swatch:focus-visible,.ug-colorbtn:focus-visible,.ug-segbtn:focus-visible,.ug-closebtn:focus-visible,.ug-retry:focus-visible{outline:2px solid var(--dsw-alias-label-primary);outline-offset:2px;}
.ug-custom-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:11px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1);font-size:12px;color:var(--dsw-alias-label-secondary);}
.ug-color-input{width:38px;height:26px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:transparent;cursor:pointer;}
.ug-hex{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;color:var(--dsw-alias-label-secondary);}
.ug-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:14px;margin-bottom:14px;overflow:hidden;}
.ug-panel .ug-kpis{border-radius:12px;margin-bottom:10px;}
.ug-kpi{padding:16px 20px 14px;position:relative;min-width:0;}
.ug-panel .ug-kpi{padding:10px 9px 9px;}
.ug-kpi+.ug-kpi::before{content:"";position:absolute;left:0;top:18px;bottom:18px;width:1px;background:var(--dsw-alias-border-l1);}
.ug-panel .ug-kpi+.ug-kpi::before{top:10px;bottom:10px;}
.ug-kpi-label{font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.ug-panel .ug-kpi-label{font-size:11px;}
.ug-kpi-value{font-size:30px;line-height:1.18;font-weight:650;letter-spacing:-.5px;margin-top:4px;display:flex;align-items:baseline;gap:4px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.ug-panel .ug-kpi-value{font-size:19px;letter-spacing:-.2px;margin-top:3px;}
.ug-kpi-unit{font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary);letter-spacing:0;}
.ug-panel .ug-kpi-unit{font-size:11px;}
.ug-panel .ug-unit-metric{display:none;}
.ug-kpi-foot{font-size:11.5px;color:var(--dsw-alias-label-secondary);opacity:.78;margin-top:2px;}
.ug-panel .ug-kpi-foot{display:none;}
.ug-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:14px;padding:18px 20px 15px;}
.ug-panel .ug-card{padding:12px 12px 11px;border-radius:12px;}
.ug-heat-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:2px;}
.ug-heat-title{font-size:14px;font-weight:650;margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.ug-panel .ug-heat-title{font-size:13px;}
.ug-caption{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:2px;}
.ug-panel .ug-caption{font-size:11px;}
.ug-legend{display:flex;align-items:center;gap:3px;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;flex:none;}
.ug-lsq{width:10px;height:10px;border-radius:2.5px;display:inline-block;background:var(--dsw-alias-bg-layer-2);}
.ug-lsq[data-level="1"]{background:color-mix(in srgb,var(--u-base) 18%,var(--dsw-alias-bg-layer-2));}
.ug-lsq[data-level="2"]{background:color-mix(in srgb,var(--u-base) 36%,var(--dsw-alias-bg-layer-2));}
.ug-lsq[data-level="3"]{background:color-mix(in srgb,var(--u-base) 62%,var(--dsw-alias-bg-layer-2));}
.ug-lsq[data-level="4"]{background:var(--u-base);}
.ug-heat-area{margin-top:12px;}
.ug-panel .ug-heat-area{margin-top:10px;}
.ug-week-wrap{display:flex;flex-direction:column;gap:5px;width:max-content;max-width:100%;}
.ug-grid-week,.ug-week-labels{display:grid;grid-auto-flow:column;grid-auto-columns:var(--ug-cell);gap:var(--ug-gap);width:max-content;}
.ug-week-day{font-size:10.5px;color:var(--dsw-alias-label-secondary);text-align:center;line-height:1.1;white-space:nowrap;}
.ug-github-scroll{overflow-x:auto;overflow-y:hidden;padding-bottom:4px;max-width:100%;}
.ug-github{width:max-content;}
.ug-months{display:grid;gap:var(--ug-gap);margin-left:24px;margin-bottom:3px;height:15px;width:max-content;}
.ug-months span{font-size:10.5px;line-height:15px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:visible;}
.ug-github-body{display:flex;gap:6px;align-items:flex-start;}
.ug-wd{display:grid;grid-template-rows:repeat(7,var(--ug-cell));gap:var(--ug-gap);width:18px;flex:none;}
.ug-wd span{font-size:10px;line-height:var(--ug-cell);height:var(--ug-cell);color:var(--dsw-alias-label-secondary);text-align:left;}
.ug-grid{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,var(--ug-cell));grid-auto-columns:var(--ug-cell);gap:var(--ug-gap);width:max-content;}
.ug-cell{appearance:none;position:relative;display:block;border:0;padding:0;margin:0;width:var(--ug-cell);height:var(--ug-cell);border-radius:3px;cursor:pointer;background:var(--ug-empty);color:var(--dsw-alias-label-primary);font:inherit;transition:transform .08s ease,outline-color .08s ease;outline:1.5px solid transparent;outline-offset:1px;}
.ug-cell-void{visibility:hidden;pointer-events:none;}
.ug-cell:hover,.ug-cell:focus-visible{outline-color:var(--u-base);transform:scale(1.18);z-index:2;}
.ug-cell:focus-visible{outline-style:solid;}
.ug-cell[data-level="1"]{background:color-mix(in srgb,var(--u-base) 18%,var(--ug-empty));}
.ug-cell[data-level="2"]{background:color-mix(in srgb,var(--u-base) 36%,var(--ug-empty));}
.ug-cell[data-level="3"]{background:color-mix(in srgb,var(--u-base) 62%,var(--ug-empty));color:var(--dsw-alias-label-primary);}
.ug-cell[data-level="4"]{background:var(--u-base);color:var(--u-on);}
.ug-cell.ug-selected{outline:2px solid var(--u-base);outline-offset:1px;box-shadow:0 0 0 3px color-mix(in srgb,var(--u-base) 24%,transparent);}
.ug-readout{display:flex;align-items:center;flex-wrap:wrap;gap:3px 10px;margin-top:11px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1);font-size:12px;color:var(--dsw-alias-label-secondary);min-height:30px;}
.ug-panel .ug-readout{font-size:11px;gap:3px 8px;margin-top:10px;padding-top:9px;}
.ug-readout-title{color:var(--dsw-alias-label-primary);font-weight:600;white-space:nowrap;}
.ug-metric{display:inline-flex;align-items:baseline;gap:4px;white-space:nowrap;}
.ug-mlabel{color:var(--dsw-alias-label-secondary);}
.ug-metric b{color:var(--dsw-alias-label-primary);font-weight:600;font-variant-numeric:tabular-nums;}
.ug-tip{position:fixed;z-index:9999;pointer-events:none;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:9px 11px;box-shadow:0 8px 26px rgba(0,0,0,.22);font-size:12px;line-height:1.55;white-space:nowrap;transform:translate(-50%,calc(-100% - 12px));}
.ug-tip.ug-tip-below{transform:translate(-50%,14px);}
.ug-tip-title{font-weight:650;margin-bottom:3px;}
.ug-tip-row{display:flex;justify-content:space-between;gap:14px;}
.ug-tip-row span{color:var(--dsw-alias-label-secondary);}
.ug-tip-row b{font-weight:650;font-variant-numeric:tabular-nums;}
.ug-state{padding:26px 14px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.6;}
.ug-retry{appearance:none;margin-left:8px;padding:4px 10px;border-radius:7px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer;}
.ug-detail{margin-top:14px;}
.ug-panel .ug-detail{margin-top:10px;}
.ug-detail-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:11px;}
.ug-detail-title{margin:0;font-size:14px;font-weight:650;line-height:1.35;}
.ug-panel .ug-detail-title{font-size:13px;}
.ug-detail-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:2px;}
.ug-closebtn{appearance:none;flex:none;width:24px;height:24px;border-radius:7px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;font-size:15px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0;}
.ug-closebtn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}
.ug-stats4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:4px;}
.ug-panel .ug-stats4{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}
.ug-stat{background:var(--dsw-alias-bg-layer-2);border-radius:9px;padding:8px 10px;min-width:0;}
.ug-panel .ug-stat{padding:7px 8px;border-radius:8px;}
.ug-stat-label{font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.ug-stat-value{font-size:16px;font-weight:650;line-height:1.3;margin-top:2px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.ug-panel .ug-stat-value{font-size:14px;}
.ug-section{margin-top:13px;}
.ug-section-title{font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-secondary);margin:0 0 6px;}
.ug-bd-bar{display:flex;height:8px;border-radius:999px;overflow:hidden;background:var(--dsw-alias-bg-layer-2);gap:1px;}
.ug-bd-seg{height:100%;min-width:0;transition:width .34s cubic-bezier(.22,.61,.36,1);}
.ug-bd-out{background:var(--u-base);}
.ug-bd-miss{background:color-mix(in srgb,var(--u-base) 58%,var(--dsw-alias-bg-layer-2));}
.ug-bd-hit{background:color-mix(in srgb,var(--u-base) 26%,var(--dsw-alias-bg-layer-2));}
.ug-bd-legend{display:flex;flex-wrap:wrap;gap:4px 13px;margin-top:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary);}
.ug-bd-item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;}
.ug-bd-item b{color:var(--dsw-alias-label-primary);font-weight:600;font-variant-numeric:tabular-nums;}
.ug-bd-item i{display:inline-block;width:8px;height:8px;border-radius:2px;flex:none;}
.ug-bd-item em{font-style:normal;opacity:.75;}
.ug-model-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:center;padding:3px 0;}
.ug-model-name{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.5px;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ug-model-val{font-size:11.5px;color:var(--dsw-alias-label-secondary);text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;}
.ug-model-bar{grid-column:1/-1;height:3px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;}
.ug-model-fill{display:block;height:100%;border-radius:inherit;background:var(--u-base);transition:width .34s cubic-bezier(.22,.61,.36,1);}
.ug-hours{display:flex;align-items:flex-end;gap:2px;height:42px;padding-top:2px;}
.ug-hour{flex:1;min-width:0;height:100%;display:flex;align-items:flex-end;background:var(--dsw-alias-bg-layer-2);border-radius:2px 2px 0 0;overflow:hidden;}
.ug-hour > i{display:block;width:100%;border-radius:2px 2px 0 0;background:color-mix(in srgb,var(--u-base) 68%,var(--dsw-alias-bg-layer-2));transition:height .34s cubic-bezier(.22,.61,.36,1),opacity .2s ease;}
.ug-hours-axis{display:flex;justify-content:space-between;margin-top:3px;font-size:10px;color:var(--dsw-alias-label-secondary);opacity:.75;}
.ug-dayrow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;padding:3px 0;}
.ug-dayrow-date{font-size:11.5px;color:var(--dsw-alias-label-primary);white-space:nowrap;}
.ug-daybar{height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;}
.ug-daybar > i{display:block;height:100%;border-radius:inherit;background:var(--u-base);}
.ug-dayrow-val{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums;}
.ug-note{margin-top:12px;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);opacity:.82;}
.ug-panel .ug-note{font-size:10.5px;margin-top:10px;padding-top:8px;}
@media (prefers-reduced-motion:reduce){.ug-root *{transition:none!important;}}
`

    // ---------- helpers ----------
    const pad2 = (n) => String(n).padStart(2, '0')
    const keyOfDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
    const dateFromKey = (key) => { const [y, m, d] = String(key).split('-').map(Number); return new Date(y, m - 1, d) }
    const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
    const mondayOf = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x }
    const langOf = (locale) => {
      const active = String(locale?.getSnapshot?.()?.active ?? 'zh').toLowerCase()
      return active.startsWith('zh') ? 'zh' : 'en'
    }
    const fmtDate = (d, lang) => new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric' }).format(d)
    const fmtWeekday = (d, lang) => new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', { weekday: 'short' }).format(d)
    const weekdaysShort = (lang) => {
      const out = []
      const fmt = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', { weekday: lang === 'zh' ? 'narrow' : 'narrow' })
      for (let i = 0; i < 7; i++) out.push(fmt.format(new Date(2024, 0, 1 + i)))
      return out
    }
    const fmtInt = (n, lang) => Math.round(Number(n) || 0).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')
    const trimZeros = (s) => s.includes('.') ? s.replace(/\.?0+$/, '') : s
    const fmtTokens = (n) => {
      const v = Number(n) || 0
      if (v >= 1e9) return trimZeros((v / 1e9).toFixed(2)) + 'B'
      if (v >= 1e6) return trimZeros((v / 1e6).toFixed(v >= 1e8 ? 1 : 2)) + 'M'
      if (v >= 1e3) return trimZeros((v / 1e3).toFixed(v >= 1e5 ? 0 : 1)) + 'K'
      return String(Math.round(v))
    }
    const fmtCost = (n) => {
      const v = Number(n) || 0
      if (v === 0) return '¥0.00'
      if (v < 0.01) return '¥' + v.toFixed(4)
      return '¥' + v.toFixed(2)
    }
    const normalizeHex = (v) => {
      if (typeof v !== 'string') return null
      const s = v.trim()
      return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : null
    }
    const readStoredColor = () => {
      try { return normalizeHex(window.localStorage.getItem(COLOR_KEY)) || DEFAULT_COLOR } catch { return DEFAULT_COLOR }
    }
    const hexLuminance = (hex) => {
      const n = parseInt(hex.slice(1), 16)
      const arr = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
      return 0.2126 * arr[0] + 0.7152 * arr[1] + 0.0722 * arr[2]
    }
    const onColorFor = (hex) => {
      const lum = hexLuminance(hex)
      const whiteContrast = 1.05 / (lum + 0.05)
      const darkContrast = (lum + 0.05) / (hexLuminance('#111827') + 0.05)
      return darkContrast > whiteContrast ? '#111827' : '#FFFFFF'
    }
    const parseHexColor = (hex) => {
      const n = parseInt(hex.slice(1), 16)
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
    }
    const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase()
    const mixHexColor = (a, b, t) => {
      const A = parseHexColor(a)
      const B = parseHexColor(b)
      const k = Math.max(0, Math.min(1, t))
      return rgbToHex(A.r + (B.r - A.r) * k, A.g + (B.g - A.g) * k, A.b + (B.b - A.b) * k)
    }
    const rgbaOf = (hex, alpha) => {
      const c = parseHexColor(hex)
      return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`
    }
    /** Re-map DSH's blue/business accent tokens onto the selected theme colour. */
    const accentTokenOverrides = (color) => {
      const base = normalizeHex(color) || DEFAULT_COLOR
      const lightPrimary = base
      const darkPrimary = mixHexColor(base, '#FFFFFF', 0.28)
      const lightHover = mixHexColor(base, '#FFFFFF', 0.22)
      const lightTint = mixHexColor(base, '#FFFFFF', 0.86)
      const darkTint = mixHexColor(base, '#16161C', 0.80)
      const lightBubble = mixHexColor(base, '#FFFFFF', 0.86)
      const darkBubble = mixHexColor(base, '#16161C', 0.80)
      const lightBubbleHighlight = mixHexColor(base, '#FFFFFF', 0.72)
      const darkBubbleHighlight = mixHexColor(base, '#16161C', 0.66)
      const lightShimmer = mixHexColor(base, '#000000', 0.25)
      const darkShimmer = mixHexColor(base, '#FFFFFF', 0.42)
      return {
        '--dsw-alias-state-business-primary': { light: lightPrimary, dark: darkPrimary },
        '--dsw-alias-state-business-tertiary': { light: lightTint, dark: darkTint },
        '--dsw-specific-bubble': { light: lightBubble, dark: darkBubble },
        '--dsw-specific-bubble-highlight': { light: lightBubbleHighlight, dark: darkBubbleHighlight },
        '--dsw-alias-button-info-fill': { light: base, dark: darkPrimary },
        '--dsw-alias-button-info-hover': { light: lightHover, dark: base },
        '--dsw-alias-link': { light: base, dark: darkPrimary },
        '--dsw-alias-brand-primary-new-colorprimary-new-color': { light: base, dark: darkPrimary },
        '--dsw-alias-trajectory-accent': { light: base, dark: darkPrimary },
        '--dsw-alias-toast-action': { light: darkPrimary, dark: darkPrimary },
        '--dsw-alias-bg-document-selection': { light: rgbaOf(base, 0.32), dark: rgbaOf(darkPrimary, 0.32) },
        '--dsw-alias-label-deep-diving': { light: base, dark: base },
        '--dsw-alias-label-deep-diving-shimmer': { light: lightShimmer, dark: darkShimmer },
        '--dsw-specific-sidebar-right-flash': { light: base, dark: darkPrimary },
        '--dsw-specific-sidebar-nav-item-active-accent': { light: lightTint, dark: darkTint },
      }
    }
    const clampTip = (x, y) => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1200
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800
      const half = 112
      const cx = Math.min(Math.max(x, half), Math.max(half, vw - half))
      const below = y < 140
      const cy = below ? Math.min(y, Math.max(140, vh - 118)) : Math.max(y, 140)
      return { x: cx, y: cy, below }
    }

    function dayStat(payload, key) { return (payload && payload.days && payload.days[key]) || ZERO }
    function buildCells(range, payload, today) {
      const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      if (range === 'week') {
        const cells = []
        for (let i = 6; i >= 0; i--) {
          const d = addDays(todayMid, -i)
          const key = keyOfDate(d)
          cells.push({ id: 'd:' + key, kind: 'day', key, date: d, stat: dayStat(payload, key) })
        }
        return { grid: 'week', cells }
      }
      const currentMonday = mondayOf(todayMid)
      const cells = []
      const columns = []
      let firstMonday
      let columnCount
      if (range === 'month') {
        firstMonday = mondayOf(addDays(todayMid, -29))
        columnCount = Math.round((currentMonday - firstMonday) / (7 * 86400000)) + 1
      } else {
        firstMonday = addDays(currentMonday, -52 * 7)
        columnCount = 53
      }
      for (let w = 0; w < columnCount; w++) {
        const monday = addDays(firstMonday, w * 7)
        columns.push(monday)
        for (let r = 0; r < 7; r++) {
          const d = addDays(monday, r)
          const key = keyOfDate(d)
          if (d > todayMid || (range === 'month' && d < addDays(todayMid, -29))) {
            cells.push({ id: 'p:' + key, placeholder: true, date: d })
          } else {
            cells.push({ id: 'd:' + key, kind: 'day', key, date: d, stat: dayStat(payload, key) })
          }
        }
      }
      return { grid: 'github', range, cells, columns }
    }

    function monthLabelsFor(columns, lang) {
      const fmt = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', { month: 'short' })
      const labels = new Array(columns.length).fill('')
      for (let i = 0; i < columns.length; i++) {
        if (i === 0) { labels[i] = fmt.format(columns[i]); continue }
        for (let r = 0; r < 7; r++) {
          const d = addDays(columns[i], r)
          if (d.getDate() === 1) { labels[i] = fmt.format(d); break }
        }
      }
      return labels
    }

    function thresholdsFor(cells) {
      const pos = cells.filter(c => !c.placeholder && c.stat.tokens > 0).map(c => c.stat.tokens).sort((a, b) => a - b)
      if (pos.length === 0) return [1, 2, 3, 4]
      if (pos.length < 5) {
        const max = pos[pos.length - 1]
        return [max * 0.2, max * 0.4, max * 0.6, max * 0.8]
      }
      const q = (p) => pos[Math.min(pos.length - 1, Math.floor(p * (pos.length - 1)))]
      return [q(0.2), q(0.45), q(0.7), q(0.88)]
    }
    function levelOf(v, thresholds) {
      if (!(v > 0)) return 0
      let l = 1
      for (let i = 0; i < thresholds.length; i++) if (v > thresholds[i]) l = i + 2
      return Math.min(4, l)
    }

    function cellTitle(cell, t, lang) {
      if (cell.kind === 'week') return `${fmtDate(cell.date, lang)} – ${fmtDate(cell.endDate, lang)} · ${t('weekTotal')}`
      return `${fmtDate(cell.date, lang)} · ${fmtWeekday(cell.date, lang)}`
    }

    function UsageMark({ size = 34 }) {
      return h('svg', { className: 'ug-mark', width: size, height: size, viewBox: '0 0 64 64', 'aria-hidden': 'true' },
        h('rect', { x: 4, y: 4, width: 56, height: 56, rx: 15, fill: 'var(--dsw-alias-bg-layer-2)' }),
        ...[
          [16, 16, .22], [28, 16, .55], [40, 16, .3],
          [16, 28, .5], [28, 28, 1], [40, 28, .7],
          [16, 40, .3], [28, 40, .75], [40, 40, 1],
        ].map(([x, y, o], i) => h('rect', { key: i, x, y, width: 8, height: 8, rx: 2, fill: 'var(--u-base)', opacity: o })),
      )
    }

    function SidebarIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', style: { display: 'block' } },
        h('rect', { x: 3, y: 3, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor', opacity: .28 }),
        h('rect', { x: 9.4, y: 3, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor', opacity: .6 }),
        h('rect', { x: 15.8, y: 3, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor', opacity: .35 }),
        h('rect', { x: 3, y: 9.4, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor', opacity: .5 }),
        h('rect', { x: 9.4, y: 9.4, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor' }),
        h('rect', { x: 15.8, y: 9.4, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor', opacity: .75 }),
        h('rect', { x: 3, y: 15.8, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor', opacity: .35 }),
        h('rect', { x: 9.4, y: 15.8, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor', opacity: .8 }),
        h('rect', { x: 15.8, y: 15.8, width: 5.2, height: 5.2, rx: 1.4, fill: 'currentColor' }),
      )
    }

    function Metric({ label, value }) {
      return h('span', { className: 'ug-metric' }, h('span', { className: 'ug-mlabel' }, label), h('b', null, value))
    }

    function TooltipCard({ cell, t, lang }) {
      const s = cell.stat
      return h('div', { className: 'ug-tip-card' },
        h('div', { className: 'ug-tip-title' }, cellTitle(cell, t, lang)),
        h('div', { className: 'ug-tip-row' }, h('span', null, t('tokens')), h('b', null, fmtTokens(s.tokens))),
        h('div', { className: 'ug-tip-row' }, h('span', null, t('cost')), h('b', null, fmtCost(s.cost))),
        h('div', { className: 'ug-tip-row' }, h('span', null, t('sessions')), h('b', null, String(s.sessions))),
      )
    }

    function useAnimatedNumber(target, duration = 340) {
      const initial = Number(target) || 0
      const [display, setDisplay] = useState(initial)
      const displayRef = useRef(initial)
      useEffect(() => {
        const to = Number(target) || 0
        const from = displayRef.current
        if (from === to) return undefined
        if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          displayRef.current = to
          setDisplay(to)
          return undefined
        }
        const nowFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
        const start = nowFn()
        let raf = 0
        const step = () => {
          const t = Math.min(1, (nowFn() - start) / duration)
          const eased = 1 - Math.pow(1 - t, 3)
          const value = from + (to - from) * eased
          displayRef.current = value
          setDisplay(value)
          if (t < 1) raf = requestAnimationFrame(step)
          else { displayRef.current = to; setDisplay(to) }
        }
        raf = requestAnimationFrame(step)
        return () => cancelAnimationFrame(raf)
      }, [target, duration])
      return display
    }

    function Breakdown({ stat, t, lang }) {
      const outT = stat.outputTokens || 0
      const missT = (stat.inputTokens || 0) + (stat.cacheWriteTokens || 0)
      const hitT = stat.cacheReadTokens || 0
      const totalT = outT + missT + hitT
      const outA = useAnimatedNumber(outT)
      const missA = useAnimatedNumber(missT)
      const hitA = useAnimatedNumber(hitT)
      const segs = [
        { key: 'out', label: t('segOutput'), target: outT, anim: outA },
        { key: 'miss', label: t('segMiss'), target: missT, anim: missA },
        { key: 'hit', label: t('segHit'), target: hitT, anim: hitA },
      ]
      return h('div', { className: 'ug-section' },
        h('div', { className: 'ug-section-title' }, t('breakdown')),
        h('div', { className: 'ug-bd-bar' }, segs.map(s => h('span', { key: s.key, className: 'ug-bd-seg ug-bd-' + s.key, style: { width: (totalT > 0 ? s.target / totalT * 100 : 0) + '%' } }))),
        h('div', { className: 'ug-bd-legend' }, segs.map(s => h('span', { key: s.key, className: 'ug-bd-item' },
          h('i', { className: 'ug-bd-' + s.key, style: { background: s.key === 'out' ? 'var(--u-base)' : undefined } }),
          h('span', null, s.label),
          h('b', null, fmtTokens(Math.round(s.anim))),
          h('em', null, totalT > 0 ? Math.round(s.target / totalT * 100) + '%' : '0%'),
        ))),
      )
    }

    function ModelRow({ name, m, total }) {
      const tokensA = useAnimatedNumber(m.tokens || 0)
      const costA = useAnimatedNumber(m.cost || 0)
      const width = total > 0 && (m.tokens || 0) > 0 ? Math.max(2, Math.min(100, m.tokens / total * 100)) : 0
      return h('div', { className: 'ug-model-row' },
        h('span', { className: 'ug-model-name', title: name }, name),
        h('span', { className: 'ug-model-val' }, `${fmtTokens(Math.round(tokensA))} · ${fmtCost(costA)}`),
        h('span', { className: 'ug-model-bar' }, h('i', { className: 'ug-model-fill', style: { width: width + '%' } })),
      )
    }

    function ModelBreakdown({ stat, t }) {
      const entries = Object.entries(stat.byModel || {}).sort((a, b) => b[1].tokens - a[1].tokens)
      const rows = entries.length > 0 ? entries.slice(0, 6) : [['—', { tokens: 0, cost: 0 }]]
      return h('div', { className: 'ug-section' },
        h('div', { className: 'ug-section-title' }, t('byModel')),
        rows.map(([name, m]) => h(ModelRow, { key: name, name, m, total: stat.tokens || 0 })),
      )
    }

    function HourActivity({ stat, t }) {
      const hours = Array.isArray(stat.hours) && stat.hours.length === 24 ? stat.hours : new Array(24).fill(0)
      const max = Math.max(1, ...hours)
      return h('div', { className: 'ug-section' },
        h('div', { className: 'ug-section-title' }, t('byHour')),
        h('div', { className: 'ug-hours' }, hours.map((v, i) => h('div', { key: i, className: 'ug-hour', title: `${pad2(i)}:00 · ${fmtTokens(v)}` },
          h('i', { style: { height: v > 0 ? Math.max(6, v / max * 100) + '%' : '0%', opacity: v > 0 ? 1 : 0 } }),
        ))),
        h('div', { className: 'ug-hours-axis' }, h('span', null, '00'), h('span', null, '06'), h('span', null, '12'), h('span', null, '18'), h('span', null, '23')),
      )
    }

    function DetailCard({ cell, t, lang }) {
      const stat = cell.stat
      const title = cellTitle(cell, t, lang)
      const tokensA = useAnimatedNumber(stat.tokens || 0)
      const costA = useAnimatedNumber(stat.cost || 0)
      const sessionsA = useAnimatedNumber(stat.sessions || 0)
      const messagesA = useAnimatedNumber(stat.messages || 0)
      return h('div', { className: 'ug-card ug-detail', role: 'region', 'aria-label': title },
        h('div', { className: 'ug-detail-head' },
          h('div', null,
            h('h3', { className: 'ug-detail-title' }, title),
          ),
        ),
        h('div', { className: 'ug-stats4' },
          h('div', { className: 'ug-stat' }, h('div', { className: 'ug-stat-label' }, t('tokens')), h('div', { className: 'ug-stat-value', title: fmtInt(stat.tokens, lang) + ' tokens' }, fmtTokens(tokensA))),
          h('div', { className: 'ug-stat' }, h('div', { className: 'ug-stat-label' }, t('cost')), h('div', { className: 'ug-stat-value' }, fmtCost(costA))),
          h('div', { className: 'ug-stat' }, h('div', { className: 'ug-stat-label' }, t('sessions')), h('div', { className: 'ug-stat-value' }, String(Math.round(sessionsA)))),
          h('div', { className: 'ug-stat' }, h('div', { className: 'ug-stat-label' }, t('calls')), h('div', { className: 'ug-stat-value' }, String(Math.round(messagesA)))),
        ),
        h(Breakdown, { stat, t, lang }),
        h(HourActivity, { stat, t }),
        h(ModelBreakdown, { stat, t }),
        h('div', { className: 'ug-note' }, t('costNote')),
      )
    }

    function PaletteButton({ color, setColor, t, lang }) {
      const [open, setOpen] = useState(false)
      const [pos, setPos] = useState({ left: 8, top: 8 })
      const ref = useRef(null)
      const menuRef = useRef(null)
      useEffect(() => {
        if (!open) return undefined
        const onDown = (e) => {
          const inButton = ref.current && ref.current.contains(e.target)
          const inMenu = menuRef.current && menuRef.current.contains(e.target)
          if (!inButton && !inMenu) setOpen(false)
        }
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
        const close = () => setOpen(false)
        document.addEventListener('pointerdown', onDown, true)
        document.addEventListener('keydown', onKey)
        window.addEventListener('resize', close)
        window.addEventListener('scroll', close, true)
        return () => {
          document.removeEventListener('pointerdown', onDown, true)
          document.removeEventListener('keydown', onKey)
          window.removeEventListener('resize', close)
          window.removeEventListener('scroll', close, true)
        }
      }, [open])
      const toggle = () => {
        if (open) { setOpen(false); return }
        const r = ref.current ? ref.current.getBoundingClientRect() : { left: 8, top: 8, right: 240, bottom: 38 }
        const w = 232
        const h = 205
        const left = Math.min(Math.max(8, r.right - w), Math.max(8, window.innerWidth - w - 8))
        let top = r.bottom + 6
        if (top + h > window.innerHeight) top = Math.max(8, r.top - h - 6)
        setPos({ left, top })
        setOpen(true)
      }
      const menu = (open && typeof document !== 'undefined')
        ? ReactDOM.createPortal(h('div', { ref: menuRef, className: 'ug-palette', role: 'dialog', 'aria-label': t('themeColor'), style: { left: pos.left + 'px', top: pos.top + 'px' } },
          h('div', { className: 'ug-palette-title' }, t('themeColor')),
          h('div', { className: 'ug-swatches' }, PRESETS.map(p => h('button', {
            key: p.hex, type: 'button', className: 'ug-swatch' + (color === p.hex ? ' ug-swatch-on' : ''),
            title: lang === 'zh' ? p.zh : p.en, 'aria-label': (lang === 'zh' ? p.zh : p.en) + ' ' + p.hex,
            'aria-pressed': color === p.hex,
            style: { background: p.hex },
            onClick: () => { setColor(p.hex); setOpen(false) },
          }))),
          h('div', { className: 'ug-custom-row' },
            h('span', null, t('custom')),
            h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 8 } },
              h('span', { className: 'ug-hex' }, color),
              h('input', { type: 'color', className: 'ug-color-input', value: color.toLowerCase(), 'aria-label': t('custom'), onChange: (e) => { const c = normalizeHex(e.target.value); if (c) setColor(c) } }),
            ),
          ),
        ), document.body)
        : null
      return h('div', { className: 'ug-palette-wrap', ref },
        h('button', { type: 'button', className: 'ug-colorbtn', 'aria-haspopup': 'dialog', 'aria-expanded': open, title: t('themeColor'), onClick: toggle },
          h('span', { className: 'ug-dot' }),
          h('span', null, t('themeColor')),
          h('span', { className: 'ug-chev', 'aria-hidden': 'true' }, '▾'),
        ),
        menu,
      )
    }

    function useLocaleTick(locale) {
      const [, setTick] = useState(0)
      useEffect(() => {
        if (!locale || typeof locale.subscribe !== 'function') return undefined
        const off = locale.subscribe(() => setTick(x => x + 1))
        return typeof off === 'function' ? off : undefined
      }, [locale])
    }

    function useUsageData() {
      const [state, setState] = useState({ status: 'loading', data: null, error: null })
      const load = useCallback(() => {
        fetch('/usage-overview/data', { credentials: 'same-origin', cache: 'no-store' })
          .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
          .then(json => { if (json && typeof json === 'object' && json.days) setState({ status: 'ready', data: json, error: null }) })
          .catch(err => { setState(prev => ({ status: prev.data ? 'ready' : 'error', data: prev.data, error: String(err && err.message ? err.message : err) })) })
      }, [])
      useEffect(() => {
        load()
        const timer = window.setInterval(() => { if (!document.hidden) load() }, 30000)
        const onVis = () => { if (!document.hidden) load() }
        document.addEventListener('visibilitychange', onVis)
        return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', onVis) }
      }, [load])
      return { ...state, reload: load }
    }

    function UsageView({ t, locale, variant }) {
      useLocaleTick(locale)
      const lang = langOf(locale)
      const range = 'year'
      const [color, setColorState] = useState(readStoredColor)
      const [hoverId, setHoverId] = useState(null)
      const [tipPos, setTipPos] = useState(null)
      const { status, data, error, reload } = useUsageData()
      const scrollRef = useRef(null)
      const scrollResetRef = useRef(true)

      const setColor = useCallback((c) => {
        const n = normalizeHex(c)
        if (!n) return
        setColorState(n)
        try { window.localStorage.setItem(COLOR_KEY, n) } catch { /* storage unavailable */ }
        try { window.dispatchEvent(new CustomEvent(COLOR_EVENT, { detail: n })) } catch { /* ignore */ }
      }, [])

      useEffect(() => {
        const onStorage = (e) => { if (e.key === COLOR_KEY) { const c = normalizeHex(e.newValue); if (c) setColorState(c) } }
        const onCustom = (e) => { const c = normalizeHex(e.detail); if (c) setColorState(c) }
        window.addEventListener('storage', onStorage)
        window.addEventListener(COLOR_EVENT, onCustom)
        return () => { window.removeEventListener('storage', onStorage); window.removeEventListener(COLOR_EVENT, onCustom) }
      }, [])

      useEffect(() => {
        if (!data || !scrollResetRef.current) return
        const el = scrollRef.current
        if (!el) return
        el.scrollLeft = el.scrollWidth
        scrollResetRef.current = false
      }, [data, variant])

      const today = new Date()
      const cellsView = useMemo(() => buildCells(range, data, today), [range, data])
      const thresholds = useMemo(() => thresholdsFor(cellsView.cells), [cellsView])
      const todayKey = keyOfDate(today)
      const todayStat = dayStat(data, todayKey)
      let last7 = 0
      for (let i = 0; i < 7; i++) last7 += dayStat(data, keyOfDate(addDays(today, -i))).tokens
      let streak = 0
      for (let i = 0; i < 400; i++) {
        const s = dayStat(data, keyOfDate(addDays(today, -i)))
        if (s.tokens > 0) streak++
        else break
      }

      const hoverCell = hoverId ? cellsView.cells.find(c => c.id === hoverId && !c.placeholder) || null : null
      const realCells = cellsView.cells.filter(c => !c.placeholder)
      const defaultCell = realCells.length ? realCells[realCells.length - 1] : null
      const readCell = hoverCell || defaultCell

      const onEnter = (e, cell) => { setHoverId(cell.id); setTipPos(clampTip(e.clientX, e.clientY)) }
      const onMove = (e) => { setTipPos(prev => prev ? clampTip(e.clientX, e.clientY) : prev) }
      const onLeave = () => { setHoverId(null); setTipPos(null) }
      const onFocus = (e, cell) => {
        setHoverId(cell.id)
        const rect = e.currentTarget.getBoundingClientRect()
        setTipPos(clampTip(rect.left + rect.width / 2, rect.top))
      }

      const rootStyle = { '--u-base': color, '--u-on': onColorFor(color) }
      let cardContent
      if (status === 'loading' && !data) {
        cardContent = h('div', { className: 'ug-card' }, h('div', { className: 'ug-state' }, t('loading')))
      } else if (status === 'error' && !data) {
        cardContent = h('div', { className: 'ug-card' }, h('div', { className: 'ug-state' }, t('loadError') + (error ? ' (' + error + ')' : ''), h('button', { type: 'button', className: 'ug-retry', onClick: reload }, t('retry'))))
      } else {
        const weekdayHeads = weekdaysShort(lang)
        function cellButton(cell) {
          const s = cell.stat
          const lvl = levelOf(s.tokens, thresholds)
          const aria = `${cellTitle(cell, t, lang)}, ${t('tokens')} ${fmtTokens(s.tokens)}, ${t('cost')} ${fmtCost(s.cost)}, ${t('sessions')} ${s.sessions}`
          return h('button', {
            key: cell.id, type: 'button', className: 'ug-cell',
            'data-level': lvl, 'aria-label': aria,
            onMouseEnter: (e) => onEnter(e, cell), onMouseMove: onMove, onMouseLeave: onLeave,
            onFocus: (e) => onFocus(e, cell), onBlur: onLeave,
          })
        }

        let heatGrid
        if (cellsView.grid === 'week') {
          heatGrid = h('div', { className: 'ug-week-wrap' },
            h('div', { className: 'ug-grid-week' }, cellsView.cells.map(cell => cellButton(cell))),
            h('div', { className: 'ug-week-labels' }, cellsView.cells.map(cell => h('span', { key: cell.id, className: 'ug-week-day' }, fmtWeekday(cell.date, lang)))),
          )
        } else {
          const cols = cellsView.columns.length
          const monthLabels = monthLabelsFor(cellsView.columns, lang)
          heatGrid = h('div', { className: 'ug-github-scroll', ref: scrollRef },
            h('div', { className: 'ug-github' },
              h('div', { className: 'ug-months', style: { gridTemplateColumns: `repeat(${cols}, var(--ug-cell))` } }, monthLabels.map((label, i) => h('span', { key: i }, label))),
              h('div', { className: 'ug-github-body' },
                h('div', { className: 'ug-wd', 'aria-hidden': 'true' }, weekdayHeads.map((w, i) => h('span', { key: i }, (i === 0 || i === 2 || i === 4) ? w : ''))),
                h('div', { className: 'ug-grid' }, cellsView.cells.map(cell => cell.placeholder
                  ? h('span', { key: cell.id, className: 'ug-cell ug-cell-void', 'aria-hidden': 'true' })
                  : cellButton(cell))),
              ),
            ),
          )
        }

        const tooltip = (typeof document !== 'undefined' && hoverCell && tipPos)
          ? ReactDOM.createPortal(h('div', { className: 'ug-tip' + (tipPos.below ? ' ug-tip-below' : ''), role: 'tooltip', style: { left: tipPos.x + 'px', top: tipPos.y + 'px' } }, h(TooltipCard, { cell: hoverCell, t, lang })), document.body)
          : null

        cardContent = h(React.Fragment, null,
          h('div', { className: 'ug-card' },
            h('div', { className: 'ug-heat-head' },
              h('h2', { className: 'ug-heat-title' }, t('heatTitle')),
            ),
            h('div', { className: 'ug-heat-area' }, heatGrid),
          ),
          readCell ? h(DetailCard, { cell: readCell, t, lang }) : null,
          tooltip,
        )
      }

      return h('div', { className: 'ug-root ' + (variant === 'panel' ? 'ug-panel' : 'ug-page') + ' ug-range-' + range, style: rootStyle },
        h('style', null, CSS),
        h('div', { className: 'ug-top' },
          h('div', { className: 'ug-brand' },
            h(UsageMark, { size: variant === 'panel' ? 30 : 34 }),
            h('div', null,
              h('h1', { className: 'ug-title' }, t('title')),
            ),
          ),
          h('div', { className: 'ug-controls' },
            h(PaletteButton, { color, setColor, t, lang }),
          ),
        ),
        h('div', { className: 'ug-kpis' },
          h('div', { className: 'ug-kpi' },
            h('div', { className: 'ug-kpi-label' }, t('today')),
            h('div', { className: 'ug-kpi-value' }, data ? fmtTokens(todayStat.tokens) : '—', data ? h('span', { className: 'ug-kpi-unit ug-unit-metric' }, 'Token') : null),
            h('div', { className: 'ug-kpi-foot' }, data ? `${fmtDate(today, lang)} · ${fmtCost(todayStat.cost)}` : '\u00a0'),
          ),
          h('div', { className: 'ug-kpi' },
            h('div', { className: 'ug-kpi-label' }, t('last7')),
            h('div', { className: 'ug-kpi-value' }, data ? fmtTokens(last7) : '—', data ? h('span', { className: 'ug-kpi-unit ug-unit-metric' }, 'Token') : null),
            h('div', { className: 'ug-kpi-foot' }, data ? `≈${fmtCost(sumCost7(data, today))}` : '\u00a0'),
          ),
          h('div', { className: 'ug-kpi' },
            h('div', { className: 'ug-kpi-label' }, t('streak')),
            h('div', { className: 'ug-kpi-value' }, data ? String(streak) : '—', data ? h('span', { className: 'ug-kpi-unit' }, t('days')) : null),
            h('div', { className: 'ug-kpi-foot' }, t('today')),
          ),
        ),
        cardContent,
      )
    }

    function sumCost7(payload, today) {
      let s = 0
      for (let i = 0; i < 7; i++) s += dayStat(payload, keyOfDate(addDays(today, -i))).cost
      return s
    }

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs', 'theme'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => {
          const offs = [
            ctx.locale.register(NS, 'zh', DICT.zh),
            ctx.locale.register(NS, 'en', DICT.en),
          ]
          return () => { for (const off of offs) { try { if (typeof off === 'function') off() } catch { /* ignore */ } } }
        }, 'usage-overview: client locale dictionaries')

        ctx.effect(() => {
          let disposeLayer = null
          const applyAccent = (raw) => {
            const hex = normalizeHex(raw) || DEFAULT_COLOR
            disposeLayer = ctx.theme.overrideTokens('@local/dsh-usage-overview', accentTokenOverrides(hex))
          }
          applyAccent(readStoredColor())
          const onCustom = (e) => applyAccent(e && e.detail)
          const onStorage = (e) => { if (e.key === COLOR_KEY) applyAccent(e.newValue) }
          window.addEventListener(COLOR_EVENT, onCustom)
          window.addEventListener('storage', onStorage)
          return () => {
            window.removeEventListener(COLOR_EVENT, onCustom)
            window.removeEventListener('storage', onStorage)
            if (typeof disposeLayer === 'function') disposeLayer()
          }
        }, 'usage-overview: global accent colour')

        const label = () => t('title')
        const PageView = (props) => h(UsageView, { ...props, t, locale: ctx.locale, variant: 'page' })
        const PanelView = (props) => h(UsageView, { ...props, t, locale: ctx.locale, variant: 'panel' })
        const PanelIcon = (props) => h(SidebarIcon, { size: props && props.size ? props.size : 16 })

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: 'usage-overview', order: 58, label,
        }, PanelIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: 'usage-overview', label,
        }, PageView))

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: '@local/dsh-usage-overview',
          kind: 'usage-overview',
          title: () => t('title'),
          keepMounted: false,
          guide: [{
            id: 'usage-overview',
            order: 38,
            title: () => t('title'),
            icon: SidebarIcon,
          }],
        }), 'usage-overview: right sidebar tab type')

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab', key: '@local/dsh-usage-overview',
        }, PanelView))
      },
    }
  },
})
