import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileSpreadsheet, X, Loader2 } from 'lucide-react';

interface FileUploadProps {
  onUpload: (file: File) => void;
  isUploading: boolean;
  fileName: string | null;
  error: string | null;
}

export function FileUpload({ onUpload, isUploading, fileName, error }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      onUpload(file);
    }
  }, [onUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  }, [onUpload]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 transition-all duration-300
          ${isDragging 
            ? 'border-primary bg-primary/5 scale-[1.02]' 
            : 'border-border hover:border-primary/50 hover:bg-muted/30'
          }
          ${isUploading ? 'pointer-events-none opacity-70' : 'cursor-pointer'}
        `}
      >
        <input
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isUploading}
        />
        
        <div className="flex flex-col items-center gap-4 text-center">
          {isUploading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center"
              >
                <Loader2 className="w-7 h-7 text-primary-foreground" />
              </motion.div>
              <div>
                <p className="text-lg font-semibold text-foreground">Analyzing {fileName}...</p>
                <p className="text-sm text-muted-foreground mt-1">Running comprehensive data analysis</p>
              </div>
            </>
          ) : fileName ? (
            <>
              <div className="w-14 h-14 rounded-full bg-severity-low/20 flex items-center justify-center">
                <FileSpreadsheet className="w-7 h-7 text-severity-low" />
              </div>
              <div>
                <p className="text-lg font-semibold text-foreground">{fileName}</p>
                <p className="text-sm text-muted-foreground mt-1">Analysis complete • Drop another file to replace</p>
              </div>
            </>
          ) : (
            <>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center shadow-glow"
              >
                <Upload className="w-7 h-7 text-primary-foreground" />
              </motion.div>
              <div>
                <p className="text-lg font-semibold text-foreground">
                  Drop your CSV file here
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse • CSV files only
                </p>
              </div>
            </>
          )}
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 rounded-lg bg-severity-high-bg border border-severity-high/20 flex items-center gap-2"
          >
            <X className="w-4 h-4 text-severity-high flex-shrink-0" />
            <p className="text-sm text-severity-high">{error}</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
