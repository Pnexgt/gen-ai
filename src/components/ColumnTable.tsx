import { motion } from 'framer-motion';
import { Hash, Type, Calendar, ToggleLeft, Shuffle } from 'lucide-react';
import type { ColumnInfo } from '@/types/analysis';

interface ColumnTableProps {
  columns: ColumnInfo[];
  rowCount: number;
}

const typeIcons = {
  number: Hash,
  string: Type,
  date: Calendar,
  boolean: ToggleLeft,
  mixed: Shuffle,
};

const typeColors = {
  number: 'text-blue-500 bg-blue-500/10',
  string: 'text-purple-500 bg-purple-500/10',
  date: 'text-green-500 bg-green-500/10',
  boolean: 'text-orange-500 bg-orange-500/10',
  mixed: 'text-gray-500 bg-gray-500/10',
};

export function ColumnTable({ columns, rowCount }: ColumnTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden shadow-sm"
    >
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <h3 className="font-semibold text-foreground">Column Analysis</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{columns.length} columns detected</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Column</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Non-Null</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Missing</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Unique</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Sample</th>
            </tr>
          </thead>
          <tbody>
            {columns.map((col, index) => {
              const Icon = typeIcons[col.type];
              const colorClass = typeColors[col.type];
              const missingPercent = (col.nullCount / rowCount) * 100;
              
              return (
                <motion.tr
                  key={col.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.03 }}
                  className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-foreground">{col.name}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${colorClass}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {col.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-foreground">{col.nonNullCount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={missingPercent > 10 ? 'text-severity-high font-medium' : 'text-muted-foreground'}>
                      {col.nullCount.toLocaleString()} ({missingPercent.toFixed(1)}%)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{col.uniqueCount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs max-w-[200px] truncate">
                    {col.sampleValues.slice(0, 3).map(String).join(', ')}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
