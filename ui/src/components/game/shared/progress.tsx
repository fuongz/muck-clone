"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
	value?: number;
	indicatorClassName?: string;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
	({ className, value = 0, indicatorClassName, ...props }, ref) => {
		return (
			<div
				ref={ref}
				role="progressbar"
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={value}
				className={cn(
					"relative h-2 w-full overflow-hidden rounded-full bg-gray-700",
					className,
				)}
				{...props}
			>
				<div
					className={cn(
						"h-full w-full flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 transition-all duration-300 ease-in-out shadow-[0_0_10px_rgba(234,179,8,0.5)]",
						indicatorClassName,
					)}
					style={{ transform: `translateX(-${100 - value}%)` }}
				/>
			</div>
		);
	},
);

Progress.displayName = "Progress";

export { Progress };
