"use client";

import { useState } from "react";
import { Modal } from "@heroui/react";
import { IconCheck, IconCopy } from "@tabler/icons-react";

import Button from "@/components/ui/button";

export default function InviteModal({
  className,
  joinCode,
  isOpen,
  onOpenChange,
}: {
  className: string;
  joinCode: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} variant="blur">
        <Modal.Container placement="center" size="md">
          <Modal.Dialog>
            <Modal.Header className="flex flex-row items-center justify-between gap-2 px-4 py-3">
              <Modal.Heading className="text-base font-semibold">Pievienot skolēnus</Modal.Heading>
              <Modal.CloseTrigger aria-label="Aizvērt" />
            </Modal.Header>
            <Modal.Body className="px-4 pb-4 text-default-900">
              <InviteLink className={className} joinCode={joinCode} />
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

// Rendered only after a click, so `window` is always available.
function InviteLink({ className, joinCode }: { className: string; joinCode: string }) {
  const [copied, setCopied] = useState(false);
  const address = `${window.location.host}/join/${joinCode}`;

  return (
    <div className="flex flex-col gap-3">
      <p>
        Nosūtiet šo saiti skolēniem vai uzrakstiet to uz tāfeles. Katrs
        pievienojas klasei &quot;{className}&quot; ar savu kontu.
      </p>
      <p className="select-all break-all rounded-sm bg-[#f4f4f4] px-2 py-4 text-center text-lg">
        {address}
      </p>
      <Button
        fullWidth
        icon={copied ? <IconCheck size={18} aria-hidden /> : <IconCopy size={18} aria-hidden />}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(`${window.location.origin}/join/${joinCode}`);
            setCopied(true);
          } catch {
            // The address above stays selectable.
          }
        }}
      >
        {copied ? "Nokopēts" : "Kopēt saiti"}
      </Button>
    </div>
  );
}
