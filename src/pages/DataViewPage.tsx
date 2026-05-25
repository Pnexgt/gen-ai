import { useAnalysis } from "@/hooks/useAnalysis";
import { ColumnTable } from "@/components/ColumnTable";
import { AlertCircle } from "lucide-react";

export const DataViewPage = () => {
    const { state } = useAnalysis();

    if (!state.isAnalyzed || !state.eda) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8">
                <div className="bg-muted/30 p-6 rounded-full mb-4">
                    <AlertCircle className="w-12 h-12 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">No Data Available</h2>
                <p className="text-muted-foreground max-w-md">
                    Please upload and analyze a dataset in the "Analysis" tab to view data here.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold tracking-tight">Data View</h1>
                <p className="text-muted-foreground mt-2">
                    Explore raw data structure and statistics for {state.fileName}
                </p>
            </header>

            <ColumnTable columns={state.eda.columns} rowCount={state.eda.rowCount} />
        </div>
    );
};
