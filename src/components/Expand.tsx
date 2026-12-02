import type { ReactNode } from "react";

/**
 * A part of the page that opens and closes smoothly (terminal.css: its row grows from 0 to the content's
 * height). The content stays mounted; while closed it is hidden and inert, so neither a pointer, the
 * keyboard nor a screen reader reaches it. Reduced motion opens it at once.
 */
export function Expand({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div className="grant-expand" data-open={open} inert={!open}>
      <div className="grant-expand__inner">{children}</div>
    </div>
  );
}
