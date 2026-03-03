"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

interface EmptyNotesProps {
  onCreate?: () => void;
}

export default function EmptyNotes({ onCreate }: EmptyNotesProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
      <Card className="w-full max-w-md p-6 bg-background dark:bg-background-dark border border-border dark:border-border-dark shadow-md">
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <PlusCircle className="w-12 h-12 text-primary dark:text-primary-dark" />
          </div>
          <h2 className="text-xl font-semibold text-foreground dark:text-foreground-dark">
            No Notes Yet
          </h2>
          <p className="text-sm text-muted-foreground dark:text-muted-foreground-dark">
            You haven’t created any notes in this space. Click the button below
            to add your first note and get started!
          </p>
          {onCreate && (
            <Button
              onClick={onCreate}
              className="w-full mt-2"
              variant="default"
            >
              Add New Note
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
