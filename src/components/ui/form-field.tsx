"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children: React.ReactNode;
    className?: string;
    labelClassName?: string;
}

export function FormField({
    label,
    error,
    hint,
    required,
    children,
    className,
    labelClassName,
}: FormFieldProps) {
    const fieldId = React.useId();

    return (
        <div className={cn("flex flex-col gap-1.5", className)}>
            <label
                htmlFor={fieldId}
                className={cn(
                    "text-sm font-medium text-foreground",
                    labelClassName
                )}
            >
                {label}
                {required && (
                    <span className="text-destructive ml-1" aria-hidden="true">
                        *
                    </span>
                )}
            </label>
            {children}
            {hint && !error && (
                <p className="text-xs text-muted-foreground">{hint}</p>
            )}
            {error && (
                <p
                    id={`${fieldId}-error`}
                    className="text-xs text-destructive font-medium"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

FormField.displayName = "FormField";