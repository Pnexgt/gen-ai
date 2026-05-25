import { Sidebar } from "./Sidebar";
import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useState } from "react";

export const DashboardLayout = () => {
    // We can track sidebar state here if we want to adjust the main content margin dynamically
    // For simplicity, we'll assume the desktop sidebar starts expanded or collapsed and use a media query style margin
    // But since the sidebar width changes, we should ideally coordinate this.
    // For this iteration, we'll use a fixed margin for the "expanded" state or use a context.
    // To keep it simple and smooth: The content will have a left margin accommodating the expanded sidebar (256px) on large screens.

    return (
        <div className="min-h-screen bg-background font-sans text-foreground flex">
            <Sidebar />

            <main className={cn(
                "flex-1 min-h-screen transition-all duration-300 ease-in-out",
                "lg:pl-64", // Default to expanded width for now. 
                // In a real app we'd use context to switch between pl-20 and pl-64
            )}>
                <div className="container mx-auto p-4 md:p-8 pt-20 lg:pt-8 max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
