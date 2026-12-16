"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS_COLORS: Record<string, string> = {
    AVAILABLE: "bg-success text-white",
    RESERVED: "bg-warning text-white",
    SOLD: "bg-destructive text-destructive-foreground",
    HOLD: "bg-muted-foreground text-white",
    BOOKED: "bg-primary text-primary-foreground",
    UNDER_DISPUTE: "bg-foreground text-background",
};

interface Plot {
    id: string;
    plotNumber: string;
    status: string;
    size: string | null;
}

interface HeatmapData {
    grid: Record<string, Plot[]>;
    total: number;
    summary: Record<string, number>;
}

export function PlotHeatmap({ projectId }: { projectId: string }) {
    const [data, setData] = useState<HeatmapData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/projects/${projectId}/plots/heatmap`)
            .then((res) => {
                if (!res.ok) throw new Error("Failed to load heatmap");
                return res.json();
            })
            .then((d) => {
                setData(d);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [projectId]);

    if (loading) return <div className="p-4 text-center text-muted-foreground">Loading heatmap...</div>;
    if (!data) return <div className="p-4 text-center text-destructive">Failed to load heatmap</div>;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Plot Heatmap ({data.total} plots)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {Object.entries(data.grid).map(([block, plots]) => (
                        <div key={block}>
                            <h3 className="font-bold mb-2 text-sm">Block {block}</h3>
                            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2">
                                {plots.map((plot) => (
                                    <div
                                        key={plot.id}
                                        className={`${STATUS_COLORS[plot.status] || "bg-muted text-muted-foreground"} p-2 rounded text-xs text-center cursor-pointer hover:opacity-80 transition-opacity`}
                                        title={`Plot ${plot.plotNumber} - ${plot.status}`}
                                    >
                                        {plot.plotNumber}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-border text-xs">
                    {Object.entries(STATUS_COLORS).map(([status, color]) => (
                        <div key={status} className="flex items-center gap-1">
                            <div className={`w-3 h-3 rounded ${color}`} />
                            <span className="text-muted-foreground">{status}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}