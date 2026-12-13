import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  BookOpen,
  GitBranch,
  Code2,
  Terminal,
  HelpCircle,
  Play,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { runStreamsErpDemo } from '../../api/client';

const TABS = [
  { id: 'theory', label: 'Aim & Theory', icon: BookOpen },
  { id: 'flowchart', label: 'Flowchart', icon: GitBranch },
  { id: 'code', label: 'Source Code', icon: Code2 },
  { id: 'output', label: 'Output & Run', icon: Terminal },
  { id: 'viva', label: 'Viva Q&A', icon: HelpCircle },
];

export default function ExperimentDetailView({
  experiment,
  completed,
  onToggleComplete,
  onBack,
  onSelectExperiment,
  isStudent,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState('theory');
  const [expandedBlocks, setExpandedBlocks] = useState({ 0: true });
  const [erpStreamsResult, setErpStreamsResult] = useState(null);
  const [runningErpDemo, setRunningErpDemo] = useState(false);

  function copyCode() {
    navigator.clipboard.writeText(experiment.code);
    showToast(`Copied ${experiment.fileName} to clipboard`);
  }

  function downloadCode() {
    const blob = new Blob([experiment.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = experiment.fileName;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${experiment.fileName}`);
  }

  async function handleRunLiveStreams() {
    setRunningErpDemo(true);
    try {
      const res = await runStreamsErpDemo();
      setErpStreamsResult(res);
      showToast('Executed Java Streams analysis on live H2 marks');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunningErpDemo(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-forest-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Java Lab Hub
        </button>

        <div className="flex items-center gap-2">
          {experiment.number > 1 && (
            <button
              onClick={() => onSelectExperiment(experiment.number - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Prev
            </button>
          )}
          {experiment.number < 12 && (
            <button
              onClick={() => onSelectExperiment(experiment.number + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {isStudent && (
            <button
              onClick={() => onToggleComplete(experiment.number)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                completed
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-forest-900 text-white hover:bg-forest-800'
              }`}
            >
              {completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              {completed ? 'Completed' : 'Mark as Completed'}
            </button>
          )}
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-forest-900 text-white rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-200">
          <span className="px-2 py-0.5 rounded bg-forest-800 border border-forest-700">
            Experiment {experiment.number} of 12
          </span>
          <span>{experiment.category}</span>
          <span>&bull;</span>
          <span>{experiment.executionMode}</span>
        </div>
        <h2 className="mt-2 text-xl sm:text-2xl font-bold">{experiment.title}</h2>
        <p className="mt-1.5 text-sm text-emerald-100/85">{experiment.aim}</p>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1.5 border-b border-slate-200 pb-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-forest-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'theory' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-base font-semibold text-slate-900">Concept Explanation</h3>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">{experiment.explanation}</p>

              <h4 className="mt-5 text-sm font-semibold text-slate-900">Why This Concept Is Useful</h4>
              <p className="mt-1 text-sm text-slate-600">{experiment.whyUseful}</p>

              <h4 className="mt-5 text-sm font-semibold text-slate-900">Step-by-Step Working</h4>
              <ol className="mt-2 space-y-1.5 list-decimal list-inside text-sm text-slate-700">
                {experiment.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-base font-semibold text-slate-900">Real-World &amp; CampusOne ERP Connection</h3>
              <p className="mt-2 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Real-World Use: </span>
                {experiment.realWorld}
              </p>
              <div className="mt-3 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-950">
                <span className="font-semibold">CampusOne Connection: </span>
                {experiment.erpConnection}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 h-fit">
            <h3 className="text-base font-semibold text-slate-900 mb-3">Key Java Terminology</h3>
            <div className="space-y-3">
              {experiment.terminology.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="font-mono text-xs font-bold text-emerald-800">{item.term}</div>
                  <div className="mt-1 text-xs text-slate-600 leading-relaxed">{item.def}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'flowchart' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Execution Flowchart</h3>
          <div className="flex flex-col items-center space-y-2 max-w-md mx-auto">
            {experiment.flowchart.map((node, idx) => (
              <React.Fragment key={idx}>
                <div className="w-full px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-300 text-center text-sm font-medium text-forest-950">
                  {node}
                </div>
                {idx < experiment.flowchart.length - 1 && (
                  <div className="text-emerald-700 font-bold text-sm">&darr;</div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'code' && (
        <div className="space-y-5">
          <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
            <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-emerald-300">{experiment.fileName}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyCode}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button
                  onClick={downloadCode}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-xs text-white"
                >
                  <Download className="w-3.5 h-3.5" /> Download .java
                </button>
              </div>
            </div>
            <pre className="p-4 text-xs sm:text-sm text-slate-100 overflow-x-auto font-mono leading-relaxed">
              <code>{experiment.code}</code>
            </pre>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2.5">
            <h3 className="text-base font-semibold text-slate-900">Code Explanation (Block by Block)</h3>
            {experiment.codeBlocks.map((b, idx) => {
              const open = Boolean(expandedBlocks[idx]);
              return (
                <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedBlocks((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="w-full px-4 py-3 bg-slate-50 flex items-center justify-between text-left text-sm font-medium text-slate-900"
                  >
                    <span>{b.title}</span>
                    {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </button>
                  {open && <div className="px-4 py-3 text-sm text-slate-600 bg-white">{b.detail}</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'output' && (
        <div className="space-y-5">
          {experiment.number === 7 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-forest-950 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-700" />
                    Interactive Live ERP Streams Demo
                  </h3>
                  <p className="text-xs text-emerald-900">
                    Runs Java Streams (filter, mapToInt, average, max, min, count) directly on CampusOne&apos;s H2 marks table.
                  </p>
                </div>
                <button
                  onClick={handleRunLiveStreams}
                  disabled={runningErpDemo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold rounded-lg"
                >
                  <Play className="w-3.5 h-3.5" />
                  {runningErpDemo ? 'Running...' : 'Run Live ERP Streams Analysis'}
                </button>
              </div>
              {erpStreamsResult && (
                <div className="bg-white rounded-lg border border-emerald-200 p-4 text-xs sm:text-sm space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div><span className="text-slate-500">Total Records:</span> <b>{erpStreamsResult.totalRecords}</b></div>
                    <div><span className="text-slate-500">Average:</span> <b>{erpStreamsResult.averageMarks}</b></div>
                    <div><span className="text-slate-500">Passed:</span> <b className="text-emerald-700">{erpStreamsResult.passedCount}</b></div>
                    <div><span className="text-slate-500">Failed:</span> <b className="text-red-600">{erpStreamsResult.failedCount}</b></div>
                  </div>
                  {erpStreamsResult.topScorer?.studentName && (
                    <div>
                      <span className="text-slate-500">Top Scorer: </span>
                      <b>{erpStreamsResult.topScorer.studentName}</b> ({erpStreamsResult.topScorer.subjectCode}: {erpStreamsResult.topScorer.totalMarks})
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">Sample Input</h3>
              <p className="text-sm text-slate-600">{experiment.sampleInput}</p>
              <h3 className="text-base font-semibold text-slate-900 pt-2">Expected Output</h3>
              <pre className="p-3.5 rounded-lg bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto">
                {experiment.expectedOutput}
              </pre>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">How to Compile &amp; Run Locally</h3>
              <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                {experiment.compileRun}
              </pre>
              <h3 className="text-base font-semibold text-slate-900 pt-2 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Common Errors &amp; Solutions
              </h3>
              <div className="space-y-2">
                {experiment.commonErrors.map((err, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                    <div className="font-mono font-semibold text-amber-900">{err.error}</div>
                    <div className="mt-1 text-amber-800">{err.fix}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'viva' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900">Viva Questions &amp; Answers</h3>
          {experiment.viva.map((v, idx) => (
            <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-sm font-semibold text-slate-900">Q{idx + 1}. {v.q}</div>
              <div className="mt-1 text-sm text-slate-700">{v.a}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
