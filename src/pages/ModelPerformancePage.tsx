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
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2 text-xs font-semibold">
        <Loader2 className="w-5 h-5 animate-spin text-[#6355d8]" />
        <span>Loading Legal-BERT quantitative evaluation metrics...</span>
      </div>
    );
  }

  const { overallMetrics, perClassPerformance, confusionMatrix, trainingEpochs } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ede9fe] text-[#6355d8] text-xs font-semibold mb-2">
            <Cpu className="w-3.5 h-3.5 text-[#6355d8]" />
            <span>Quantitative Neural Benchmarks</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{data.modelName}</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            Trained on <strong className="text-slate-700">{data.datasetName}</strong> ({data.totalTrainingSamples.toLocaleString()} annotated clause records across CUAD v1.0 corpus).
          </p>
        </div>

        <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 text-right">
          <span className="text-[11px] text-slate-500 font-medium uppercase block">Holdout Test Accuracy</span>
          <span className="text-2xl font-bold text-emerald-600">{overallMetrics.accuracy}%</span>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">Precision</span>
          <p className="text-2xl font-bold text-[#6355d8] mt-1">{overallMetrics.precision}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Macro Precision</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">Recall</span>
          <p className="text-2xl font-bold text-[#6355d8] mt-1">{overallMetrics.recall}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Macro Recall</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">F1-Score</span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{overallMetrics.f1Score}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Weighted F1 Score</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">Cross-Entropy Loss</span>
          <p className="text-2xl font-bold text-slate-800 mt-1">{overallMetrics.loss}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Validation Loss</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-5">
        
        {/* Training & Validation Loss Curves */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
                <span className="text-xs font-semibold text-slate-500">Loss Convergence</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">Training & Validation Loss Curves</h2>
            </div>
            <span className="text-xs font-semibold text-slate-400">5 Epochs</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainingEpochs} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="epoch" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', color: '#fff', fontSize: '11px', borderRadius: '12px', border: 'none' }} />
                <Line type="monotone" dataKey="trainLoss" stroke="#6355d8" name="Train Loss" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="valLoss" stroke="#f43f5e" name="Val Loss" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-Class F1 Score Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-slate-500">Category Accuracy</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">Per-Category F1-Score Breakdown</h2>
            </div>
            <span className="text-xs font-semibold text-slate-400">Top Classes</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perClassPerformance.slice(0, 10)} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#64748b' }} interval={0} angle={-30} textAnchor="end" />
                <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', color: '#fff', fontSize: '11px', borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="f1Score" fill="#6355d8" radius={[6, 6, 0, 0]} name="F1 Score (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Confusion Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-0">
        <div className="p-4 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
              <span className="text-xs font-semibold text-slate-500">Evaluation Matrix</span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">Multiclass Confusion Matrix Visualizer</h2>
          </div>
          <span className="text-xs font-medium text-slate-500">Test Set Evaluation</span>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-center text-xs border border-slate-200/80 rounded-xl overflow-hidden font-mono">
            <thead className="bg-slate-50/80 text-slate-700 font-semibold border-b border-slate-200/80 text-[11px]">
              <tr>
                <th className="p-2.5 border-r border-slate-200/80 bg-slate-100/70">Actual / Predicted</th>
                {confusionMatrix.labels.map((lbl, idx) => (
                  <th key={idx} className="p-2.5 border-r border-slate-200/80">{lbl}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {confusionMatrix.matrix.map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="p-2.5 font-bold bg-slate-50/70 border-r border-slate-200/80 text-left text-slate-900 text-[11px]">
                    {confusionMatrix.labels[rIdx]}
                  </td>
                  {row.map((val, cIdx) => {
                    const isDiagonal = rIdx === cIdx;
                    return (
                      <td
                        key={cIdx}
                        className={`p-2.5 border-r border-slate-100 text-[11px] font-semibold ${
                          isDiagonal ? 'bg-[#ede9fe] text-[#6355d8] font-bold' : val > 0 ? 'bg-amber-50/60 text-amber-900' : 'text-slate-300'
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

