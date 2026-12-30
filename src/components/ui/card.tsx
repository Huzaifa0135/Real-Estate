import * as React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    className?: string;
}

function Card({ className, ...props }: CardProps) {
    return (
        <div
            className={cn(
                "animate-fade-up rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl",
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

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
    className?: string;
}

function CardTitle({ className, ...props }: CardTitleProps) {
    return (
        <h3 className={cn("text-lg font-semibold leading-none tracking-tight", className)} {...props} />
    );
}
CardTitle.displayName = "CardTitle";

export { Card, CardHeader, CardTitle, CardContent, CardFooter };