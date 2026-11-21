import * as React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    className?: string;
}

function Card({ className, ...props }: CardProps) {
    return (
        <div
            className={cn(
                "rounded-xl border border-border bg-card text-card-foreground shadow-sm",
                className
            )}
            {...props}
        />
    );
}
Card.displayName = "Card";

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    className?: string;
}

function CardHeader({ className, ...props }: CardHeaderProps) {
    return (
        <div
            className={cn("flex flex-col space-y-1.5 p-6", className)}
            {...props}
        />
    );
}
CardHeader.displayName = "CardHeader";

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
    className?: string;
}

function CardContent({ className, ...props }: CardContentProps) {
    return (
        <div className={cn("p-6 pt-0", className)} {...props} />
    );
}
CardContent.displayName = "CardContent";

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
    className?: string;
}

function CardFooter({ className, ...props }: CardFooterProps) {
    return (
        <div
            className={cn("flex items-center p-6 pt-0", className)}
            {...props}
        />
    );
}
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardContent, CardFooter };