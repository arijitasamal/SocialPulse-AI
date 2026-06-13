import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Loader, BarChart3, Activity, ShieldCheck, HelpCircle, X } from 'lucide-react';

export const ModelComparison = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({});
  const [selectedModel, setSelectedModel] = useState(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analysis/models/metrics');
        if (res.success) {
          setMetrics(res.data);
        }
      } catch (err) {
        toast.error('Failed to load model evaluation metrics');
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
          <Loader className="animate-spin text-accentPrimary" size={36} />
          <p className="text-xs text-textSecondary font-medium">Loading model diagnostics...</p>
        </div>
      </Layout>
    );
  }

  const modelDescriptions = {
    logistic_regression: 'Linear classifier that maps term TF-IDF frequencies to sentiment log-odds. Ideal for real-time inference.',
    naive_bayes: 'Probabilistic classifier based on Bayes\' theorem, assuming feature independence. High performance on sparse vectors.',
    svm: 'Boundary optimization classifier that separates classes using linear hyperplanes. Exceptionally robust on dense data.',
    random_forest: 'Ensemble decision tree method aggregating individual predictions. Minimizes training overfitting anomalies.',
    transformer: 'Deep learning RoBERTa transformer featuring self-attention heads. Highly accurate but computationally heavy.'
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Sentiment Models Comparison</h1>
          <p className="text-xs text-textSecondary mt-1">Audit accuracy, precision thresholds, training latency, and confusion matrix profiles of our 5 classifiers.</p>
        </div>

        {/* Model Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(metrics).map(([key, data]) => (
            <div 
              key={key}
              onClick={() => setSelectedModel({ name: key, ...data })}
              className="glass-card p-5 border border-black/5 hover:border-accentPrimary/35 transition-all text-left flex flex-col justify-between cursor-pointer hover:shadow-md"
            >
              <div>
                {/* Header title */}
                <div className="flex items-center justify-between border-b border-black/5 pb-3 mb-3">
                  <span className="text-xs font-bold text-textPrimary uppercase tracking-wide">
                    {key.replace('_', ' ')}
                  </span>
                  <span className="text-[9px] font-mono bg-black/5 text-textSecondary px-2 py-0.5 rounded font-bold">
                    {data.training_time_s.toFixed(3)}s train
                  </span>
                </div>
                
                <p className="text-[11px] text-textSecondary leading-relaxed mb-4">
                  {modelDescriptions[key] || 'Standard classification model.'}
                </p>

                {/* Metric list values */}
                <div className="flex flex-col gap-2">
                  {[
                    { label: 'Accuracy', value: data.accuracy, color: 'bg-accentPrimary' },
                    { label: 'Precision', value: data.precision, color: 'bg-accentSecondary' },
                    { label: 'Recall', value: data.recall, color: 'bg-accentTertiary' },
                    { label: 'F1-Score', value: data.f1_score, color: 'bg-purple-500' }
                  ].map((m) => (
                    <div key={m.label} className="text-left">
                      <div className="flex justify-between items-center text-[10px] font-semibold">
                        <span className="text-textSecondary">{m.label}</span>
                        <span className="text-textPrimary font-mono font-bold">{(m.value * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-black/5 h-1.5 rounded-full mt-1 overflow-hidden">
                        <div 
                          className={`h-full ${m.color}`} 
                          style={{ width: `${m.value * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action link */}
              <div className="border-t border-black/5 pt-3 mt-4 text-[10px] text-accentPrimary font-bold text-center">
                Click to inspect Confusion Matrix
              </div>
            </div>
          ))}
        </div>

        {/* Matrix Modal */}
        {selectedModel && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A2E]/35 backdrop-blur-sm"
            onClick={() => setSelectedModel(null)}
          >
            <div 
              className="w-full max-w-md glass-card bg-white/95 shadow-2xl overflow-hidden border border-black/10 text-left p-6 relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button 
                onClick={() => setSelectedModel(null)}
                className="absolute top-4 right-4 p-1 hover:bg-black/5 rounded-md text-textSecondary"
              >
                <X size={18} />
              </button>

              <h2 className="text-sm font-bold text-textPrimary uppercase tracking-wide border-b border-black/5 pb-2 mb-4">
                {selectedModel.name.replace('_', ' ')} Confusion Matrix
              </h2>

              <p className="text-[11px] text-textSecondary leading-relaxed mb-6">
                Inspect how class labels were predicted by the model on test partitions. Columns represent predicted sentiments, and rows represent ground truth tags.
              </p>

              {/* Confusion Matrix grid layout */}
              <div className="flex flex-col gap-2 items-center">
                {/* Labels headers */}
                <div className="flex text-[10px] font-bold text-textSecondary w-full pl-16">
                  {selectedModel.labels.map((l) => (
                    <div key={l} className="flex-1 text-center capitalize">{l}</div>
                  ))}
                </div>
                
                {/* Rows */}
                {selectedModel.confusion_matrix.map((row, rIdx) => {
                  const truthLabel = selectedModel.labels[rIdx];
                  return (
                    <div key={rIdx} className="flex items-center w-full gap-2 text-xs font-semibold">
                      <div className="w-14 text-right text-[10px] font-bold text-textSecondary capitalize truncate pr-2" title={truthLabel}>
                        {truthLabel}
                      </div>
                      
                      {row.map((val, cIdx) => {
                        const isCorrect = rIdx === cIdx;
                        let bgCell = 'bg-black/2 text-textSecondary';
                        if (isCorrect) {
                          if (val > 30) bgCell = 'bg-accentPrimary text-white';
                          else if (val > 15) bgCell = 'bg-accentPrimary/70 text-white';
                          else bgCell = 'bg-accentPrimary/40 text-textPrimary';
                        }
                        
                        return (
                          <div 
                            key={cIdx} 
                            className={`flex-1 py-4 rounded-xl text-center font-mono font-bold border border-white/50 ${bgCell}`}
                          >
                            {val}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              {/* Matrix Label indicators */}
              <div className="flex justify-between text-[9px] text-textSecondary font-bold mt-6 px-1">
                <span>Rows: GROUND TRUTH</span>
                <span>Columns: PREDICTED SENTIMENT</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ModelComparison;
