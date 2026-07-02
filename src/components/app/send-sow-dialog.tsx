"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function SendSowDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="sm" className="flex-1" />}>
        Send for signing
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Statement of Work</DialogTitle>
          <DialogDescription>
            A signing request will be sent to the client admin. Powered by DocuSign
            (integration pending).
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="recipient">Recipient</Label>
            <Input id="recipient" defaultValue="dana.keller@northwind.com.au" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              rows={2}
              defaultValue="Hi Dana — the SOW is ready for your signature. Happy to walk through it."
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose
            render={
              <Button onClick={() => toast.success("Signing request sent to Dana Keller.")} />
            }
          >
            Send request
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
