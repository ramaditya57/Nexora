"use client";

export default function Loader() {
  return (
    <div className="w-full h-screen flex items-center justify-center bg-foreground dark:bg-background">
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-4 border-muted dark:border-gray-700 border-t-primary animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-4 border-muted dark:border-gray-600 border-t-primary/70 animate-spin animation-delay-200"></div>
      </div>
    </div>
  );
}
