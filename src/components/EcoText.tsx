import React from "react";
import { cn } from "../lib/utils";

interface EcoTextProps {
  text: string;
  className?: string;
}

export const EcoText: React.FC<EcoTextProps> = ({ text, className }) => {
  return (
    <span className={cn("text-eco-green font-extrabold tracking-tight", className)}>
      {text}
    </span>
  );
};
