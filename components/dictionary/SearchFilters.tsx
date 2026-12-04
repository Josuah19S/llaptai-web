"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// Valores del contrato POST /dictionary.
export type Pos = "s" | "v" | "adj" | "suf" | "pref";
export type Mode = "exact" | "fuzzy";
export type Direction = "jqr" | "esp";

export type Filters = {
  pos: Pos | null;
  mode: Mode;
  direction: Direction;
};

const POS: Pos[] = ["s", "v", "adj", "suf", "pref"];
const MODES: Mode[] = ["fuzzy", "exact"];
const DIRECTIONS: Direction[] = ["jqr", "esp"];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center rounded-[3px] border px-3 text-[0.66rem] font-bold uppercase tracking-[0.06em]",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function SearchFilters({
  value,
  onChange,
}: {
  value: Filters;
  onChange: (filters: Filters) => void;
}) {
  const t = useTranslations("dictionary");
  const [open, setOpen] = useState(false);

  // Pos es opcional: pulsar el chip activo lo deselecciona.
  const togglePos = (pos: Pos) =>
    onChange({ ...value, pos: value.pos === pos ? null : pos });

  const groups = (
    <div className="grid gap-2.5">
      <div className="flex flex-wrap gap-1.5">
        <span className="w-full text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {t("labels.category")}
        </span>
        {POS.map((pos) => (
          <Chip key={pos} active={value.pos === pos} onClick={() => togglePos(pos)}>
            {t(`pos.${pos}`)}
          </Chip>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="w-full text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {t("labels.mode")}
        </span>
        {MODES.map((mode) => (
          <Chip
            key={mode}
            active={value.mode === mode}
            onClick={() => onChange({ ...value, mode })}
          >
            {t(`mode.${mode}`)}
          </Chip>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="w-full text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {t("labels.direction")}
        </span>
        {DIRECTIONS.map((direction) => (
          <Chip
            key={direction}
            active={value.direction === direction}
            onClick={() => onChange({ ...value, direction })}
          >
            {t(direction === "jqr" ? "direction.jqrToEs" : "direction.esToJqr")}
          </Chip>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Móvil: los filtros viven en un sheet inferior tras un botón. */}
      <Button
        type="button"
        variant="outline"
        className="md:hidden min-h-11"
        onClick={() => setOpen(true)}
      >
        {t("filters")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none">
          <DialogHeader>
            <DialogTitle>{t("filters")}</DialogTitle>
          </DialogHeader>
          {groups}
          <Button type="button" className="min-h-11" onClick={() => setOpen(false)}>
            {t("done")}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Escritorio: inline bajo la búsqueda. */}
      <div className="hidden md:block">{groups}</div>
    </>
  );
}
