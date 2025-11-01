"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export const DeleteAccountCard = () => {
  return (
    <Card className="border-destructive/50">
      <CardHeader>
        <CardTitle className="text-destructive">Delete Account</CardTitle>
        <CardDescription>Permanently delete your account and all associated data</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
          <div>
            <p className="font-medium text-sm">Delete Your Account</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              This action cannot be undone
            </p>
          </div>
          <Button variant="destructive" size="sm" disabled className="gap-2">
            <Trash2 className="size-4" />
            Delete Account
            <span className="ml-1 text-xs opacity-60">Soon</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
