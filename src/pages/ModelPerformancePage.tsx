import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Loader2
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { fetchModelPerformanceApi } from '../services/api';
import { ModelPerformanceData } from '../types';

export const ModelPerformancePage: React.FC = () => {
  const [data, setData] = useState<ModelPerformanceData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const res = await fetchModelPerformanceApi();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2 font-mono text-xs font-bold">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
        <span>LOADING LEGAL-BERT QUANTITATIVE EVALUATION METRICS...</span>
      </div>
    );
  }

  const { overallMetrics, perClassPerformance, confusionMatrix, trainingEpochs } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-md border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-blue-400 uppercase tracking-wider mb-1">
            <Cpu className="w-4 h-4 text-blue-400" />
            <span>QUANTITATIVE NEURAL BENCHMARKS</span>
          </div>
          <h1 className="text-xl font-bold">{data.modelName}</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl font-mono">
            Trained on <strong>{data.datasetName}</strong> ({data.totalTrainingSamples.toLocaleString()} annotated clause records across CUAD v1.0 corpus).
          </p>
        </div>

        <div className="bg-slate-800 p-3.5 rounded-lg border border-slate-700 text-right">
          <span className="text-[10px] text-slate-400 uppercase block font-mono font-bold">HOLDOUT TEST ACCURACY</span>
          <span className="text-2xl font-extrabold text-emerald-400 font-mono">{overallMetrics.accuracy}%</span>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase font-mono">PRECISION</span>
          <p className="text-2xl font-black text-blue-600 mt-1 font-mono">{overallMetrics.precision}%</p>
          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Macro Precision</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase font-mono">RECALL</span>
          <p className="text-2xl font-black text-blue-600 mt-1 font-mono">{overallMetrics.recall}%</p>
          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Macro Recall</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase font-mono">F1-SCORE</span>
          <p className="text-2xl font-black text-blue-600 mt-1 font-mono">{overallMetrics.f1Score}%</p>
          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Weighted F1 Score</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 font-bold uppercase font-mono">CROSS-ENTROPY LOSS</span>
          <p className="text-2xl font-black text-slate-900 mt-1 font-mono">{overallMetrics.loss}</p>
          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Validation Loss</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-5">
        
        {/* Training & Validation Loss Curves */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono block">LOSS CONVERGENCE</span>
              <h2 className="text-sm font-bold text-slate-900">Training & Validation Loss Curves</h2>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">5 EPOCHS</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainingEpochs} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', color: '#fff', fontSize: '11px', borderRadius: '6px' }} />
                <Line type="monotone" dataKey="trainLoss" stroke="#2563eb" name="Train Loss" strokeWidth={2} />
                <Line type="monotone" dataKey="valLoss" stroke="#dc2626" name="Val Loss" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-Class F1 Score Bar Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono block">CATEGORY PERFORMANCE</span>
              <h2 className="text-sm font-bold text-slate-900">Per-Category F1-Score Breakdown</h2>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">10 CLASSES</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perClassPerformance.slice(0, 10)} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#64748b' }} interval={0} angle={-30} textAnchor="end" />
                <YAxis domain={[80, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', color: '#fff', fontSize: '11px', borderRadius: '6px' }} />
                <Bar dataKey="f1Score" fill="#10b981" radius={[3, 3, 0, 0]} name="F1 Score (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Confusion Matrix Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono block">EVALUATION MATRIX</span>
            <h2 className="text-sm font-bold text-slate-900">Multiclass Confusion Matrix Visualizer</h2>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500">TEST SET EVALUATION</span>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-center text-xs border border-slate-200 font-mono">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 text-[11px]">
              <tr>
                <th className="p-2 border-r bg-slate-200/80">Actual / Predicted</th>
                {confusionMatrix.labels.map((lbl, idx) => (
                  <th key={idx} className="p-2 border-r">{lbl}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {confusionMatrix.matrix.map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-slate-200">
                  <td className="p-2 font-bold bg-slate-50 border-r text-left text-slate-900 text-[11px]">
                    {confusionMatrix.labels[rIdx]}
                  </td>
                  {row.map((val, cIdx) => {
                    const isDiagonal = rIdx === cIdx;
                    return (
                      <td
                        key={cIdx}
                        className={`p-2 border-r text-[11px] font-semibold ${
                          isDiagonal ? 'bg-emerald-100 text-emerald-950 font-extrabold' : val > 0 ? 'bg-amber-50 text-amber-950' : 'text-slate-400'
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

