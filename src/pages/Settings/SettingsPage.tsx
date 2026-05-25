import { useState } from "react";
import { useAnalysis } from "@/hooks/useAnalysis";
import { SettingsSidebar } from "./SettingsSidebar";
import { IdentitySection } from "./IdentitySection";
import { ModelSection } from "./ModelSection";
import { AnalysisSection } from "./AnalysisSection";
import { ReasoningSection } from "./ReasoningSection";
import { PerformanceSection } from "./PerformanceSection";
import { Button } from "@/components/ui/button";
import { Save, RotateCcw } from "lucide-react";
import { defaultSettings } from "@/types/settings";
import { useToast } from "@/hooks/use-toast";

const SettingsPage = () => {
    const { settings, updateSettings } = useAnalysis();
    const [activeSection, setActiveSection] = useState('identity');
    const { toast } = useToast();

    // Local state could be added here if we wanted "unsaved changes" behavior
    // For now, we update global state directly but could add a "Save" confirmation visual

    const handleSave = () => {
        // Persist logic is handled in hooks, this acts as visual confirmation
        toast({
            title: "Settings Saved",
            description: "Your configuration has been updated successfully.",
        });
    };

    const handleReset = () => {
        updateSettings(defaultSettings);
        toast({
            title: "Reset to Defaults",
            description: "All settings have been restored to original values.",
        });
    };

    const renderSection = () => {
        switch (activeSection) {
            case 'identity': return <IdentitySection settings={settings} onUpdate={updateSettings} />;
            case 'model': return <ModelSection settings={settings} onUpdate={updateSettings} />;
            case 'analysis': return <AnalysisSection settings={settings} onUpdate={updateSettings} />;
            case 'reasoning': return <ReasoningSection settings={settings} onUpdate={updateSettings} />;
            case 'performance': return <PerformanceSection settings={settings} onUpdate={updateSettings} />;
            default: return <IdentitySection settings={settings} onUpdate={updateSettings} />;
        }
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <SettingsSidebar activeSection={activeSection} onSelect={setActiveSection} />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* Scrollable Content Area */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-3xl mx-auto space-y-6">
                        {renderSection()}
                    </div>
                </div>

                {/* Sticky Footer */}
                <div className="border-t border-border/40 bg-card/50 backdrop-blur-md p-4">
                    <div className="max-w-3xl mx-auto flex items-center justify-between">
                        <Button
                            variant="ghost"
                            onClick={handleReset}
                            className="text-muted-foreground hover:text-foreground"
                        >
                            <RotateCcw className="w-4 h-4 mr-2" /> Reset Defaults
                        </Button>
                        <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
                            <Save className="w-4 h-4 mr-2" /> Save Changes
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SettingsPage;
