import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { AgentSettings, AgentRole, ResponseStyle } from "@/types/settings";
import { User, Sparkles, Brain } from "lucide-react";

interface IdentitySectionProps {
    settings: AgentSettings;
    onUpdate: (updates: Partial<AgentSettings>) => void;
}

export const IdentitySection = ({ settings, onUpdate }: IdentitySectionProps) => {
    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10">
                        <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <CardTitle>Agent Identity & Behavior</CardTitle>
                        <CardDescription>Define how your AI assistant presents itself and thinks.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Name & Role */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Agent Name</Label>
                        <Input
                            id="name"
                            value={settings.name}
                            onChange={(e) => onUpdate({ name: e.target.value })}
                            className="bg-background/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="role">Role / Persona</Label>
                        <Select
                            value={settings.role}
                            onValueChange={(val) => onUpdate({ role: val as AgentRole })}
                        >
                            <SelectTrigger id="role" className="bg-background/50">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Data Quality Analyst">Data Quality Analyst</SelectItem>
                                <SelectItem value="ML Analyst">ML Analyst</SelectItem>
                                <SelectItem value="BI Analyst">BI Analyst</SelectItem>
                                <SelectItem value="General Data Assistant">General Data Assistant</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Response Style */}
                <div className="space-y-4 pt-4 border-t border-border/50">
                    <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Sparkles className="w-4 h-4" /> Interaction Style
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                        {(['Concise', 'Balanced', 'Detailed'] as ResponseStyle[]).map((style) => (
                            <div
                                key={style}
                                className={`cursor-pointer rounded-lg border p-4 transition-all hover:bg-accent/50 ${settings.responseStyle === style
                                        ? 'border-primary bg-primary/5 shadow-sm'
                                        : 'border-border/50 bg-background/50'
                                    }`}
                                onClick={() => onUpdate({ responseStyle: style })}
                            >
                                <div className="font-medium text-sm mb-1">{style}</div>
                                <div className="text-xs text-muted-foreground">
                                    {style === 'Concise' && "Brief, direct answers. Good for quick facts."}
                                    {style === 'Balanced' && "Standard detail. Optimal for most queries."}
                                    {style === 'Detailed' && "In-depth explanations. Best for learning."}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Reasoning Mode */}
                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                            <Label className="text-base">Deterministic Reasoning</Label>
                            <Brain className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Prioritize rule-based logic over AI generation for exactness.
                        </p>
                    </div>
                    <Switch
                        checked={settings.reasoningMode === 'deterministic_first'}
                        onCheckedChange={(checked) => onUpdate({
                            reasoningMode: checked ? 'deterministic_first' : 'ai_first'
                        })}
                    />
                </div>
            </CardContent>
        </Card>
    );
};
