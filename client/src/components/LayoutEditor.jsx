import { useEffect, useRef, useState } from "react";
import SpaceCanvas from "@/components/SpaceCanvas";
import { api } from "@/lib/api";
import { getCanvasLayout } from "@/lib/scale";
import { OBJECT_TYPES, OBJECT_KINDS, MIN_SIZE } from "@/lib/objectTypes";
import { Button } from "@/components/ui/button";

const MAX_OBJECTS = 300;

const snap = (v) => Math.round(v * 10) / 10;
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const newId = () =>
  `o_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const normalize = (list) =>
  (list || []).map(({ id, kind, x, y, w, h }) => ({ id, kind, x, y, w, h }));

export default function LayoutEditor({ space, readOnly }) {
  const { lengthM, widthM } = space;
  const { pxPerM } = getCanvasLayout(lengthM, widthM);

  const [objects, setObjects] = useState(() => normalize(space.objects));
  const [savedJson, setSavedJson] = useState(() =>
    JSON.stringify(normalize(space.objects))
  );
  const [selectedId, setSelectedId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const canvasRef = useRef(null);
  const dragRef = useRef(null);

  const dirty = JSON.stringify(objects) !== savedJson;
  const selected = objects.find((o) => o.id === selectedId) || null;

  const countOf = (kind) => objects.filter((o) => o.kind === kind).length;
  const limitOf = (kind) =>
    kind === "entrance" ? space.entrances : kind === "exit" ? space.exits : Infinity;

  // warn before closing the tab with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const toMetres = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    return {
      mx: ((e.clientX - rect.left) * sx) / pxPerM,
      my: ((e.clientY - rect.top) * sy) / pxPerM,
    };
  };

  const handlePointerDown = (e) => {
    if (readOnly) return;
    const { mx, my } = toMetres(e);
    const handleR = 12 / pxPerM;
    const pad = 4 / pxPerM;

    // 1. resize handle of the selected object
    if (selected) {
      if (
        Math.abs(mx - (selected.x + selected.w)) <= handleR &&
        Math.abs(my - (selected.y + selected.h)) <= handleR
      ) {
        dragRef.current = { mode: "resize", id: selected.id };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    // 2. topmost object under the pointer
    let hit = null;
    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i];
      if (
        mx >= o.x - pad &&
        mx <= o.x + o.w + pad &&
        my >= o.y - pad &&
        my <= o.y + o.h + pad
      ) {
        hit = o;
        break;
      }
    }

    if (hit) {
      setSelectedId(hit.id);
      dragRef.current = { mode: "move", id: hit.id, offX: mx - hit.x, offY: my - hit.y };
      e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      setSelectedId(null);
      dragRef.current = null;
    }
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const { mx, my } = toMetres(e);

    setObjects((prev) =>
      prev.map((o) => {
        if (o.id !== d.id) return o;
        if (d.mode === "move") {
          return {
            ...o,
            x: clamp(snap(mx - d.offX), 0, lengthM - o.w),
            y: clamp(snap(my - d.offY), 0, widthM - o.h),
          };
        }
        return {
          ...o,
          w: clamp(snap(mx - o.x), MIN_SIZE, lengthM - o.x),
          h: clamp(snap(my - o.y), MIN_SIZE, widthM - o.y),
        };
      })
    );
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const addObject = (kind) => {
    if (readOnly) return;
    if (objects.length >= MAX_OBJECTS) {
      setError(`Maximum ${MAX_OBJECTS} objects allowed`);
      return;
    }
    if (countOf(kind) >= limitOf(kind)) return;

    const cfg = OBJECT_TYPES[kind];
    const w = Math.min(cfg.w, lengthM);
    const h = Math.min(cfg.h, widthM);
    let x = snap((lengthM - w) / 2);
    let y = snap((widthM - h) / 2);

    if (kind === "entrance" || kind === "exit") {
      x = clamp(snap(2 + countOf(kind) * (w + 2)), 0, lengthM - w);
      y = kind === "entrance" ? 0 : snap(widthM - h);
    }

    const obj = { id: newId(), kind, x, y, w, h };
    setObjects((prev) => [...prev, obj]);
    setSelectedId(obj.id);
    setMessage("");
    setError("");
  };

  const rotateSelected = () => {
    if (!selected) return;
    const w = selected.h;
    const h = selected.w;
    if (w > lengthM || h > widthM) return;
    setObjects((prev) =>
      prev.map((o) =>
        o.id === selected.id
          ? { ...o, w, h, x: clamp(o.x, 0, lengthM - w), y: clamp(o.y, 0, widthM - h) }
          : o
      )
    );
  };

  const deleteSelected = () => {
    if (!selected) return;
    setObjects((prev) => prev.filter((o) => o.id !== selected.id));
    setSelectedId(null);
  };

  const discardChanges = () => {
    setObjects(JSON.parse(savedJson));
    setSelectedId(null);
    setMessage("");
    setError("");
  };

  const saveLayout = async () => {
    if (saving || !dirty) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api(`/spaces/${space._id}/layout`, {
        method: "PUT",
        body: { objects },
      });
      setSavedJson(JSON.stringify(objects));
      setMessage("Layout saved");
    } catch (err) {
      const detail = err.errors?.[0]?.message;
      setError(detail ? `${err.message}: ${detail}` : err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {!readOnly && (
        <div className="flex flex-wrap gap-2">
          {OBJECT_KINDS.map((kind) => {
            const count = countOf(kind);
            const limit = limitOf(kind);
            const full = count >= limit;
            return (
              <button
                key={kind}
                onClick={() => addObject(kind)}
                disabled={full}
                className="rounded-lg border bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                + {OBJECT_TYPES[kind].label}
                {limit !== Infinity && ` (${count}/${limit})`}
              </button>
            );
          })}
        </div>
      )}

      <div className="overflow-x-auto">
        <SpaceCanvas
          lengthM={lengthM}
          widthM={widthM}
          objects={objects}
          selectedId={selectedId}
          canvasRef={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
      </div>

      {!readOnly && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {selected ? (
              <>
                <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-slate-700">
                  Selected: <b>{OBJECT_TYPES[selected.kind].label}</b> · {selected.w} × {selected.h} m
                </span>
                <button
                  onClick={rotateSelected}
                  className="rounded-lg border px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                >
                  Rotate 90°
                </button>
                <button
                  onClick={deleteSelected}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-red-600 hover:bg-red-50"
                >
                  Delete object
                </button>
              </>
            ) : (
              <span className="text-slate-500">
                Click an object to select it. Drag to move. Drag the blue corner square to resize.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={saveLayout} disabled={!dirty || saving}>
              {saving ? "Saving..." : "Save layout"}
            </Button>
            <button
              onClick={discardChanges}
              disabled={!dirty || saving}
              className="rounded-lg border px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Discard changes
            </button>
            {dirty && <span className="text-sm text-amber-600">Unsaved changes</span>}
            {message && !dirty && <span className="text-sm text-green-600">{message}</span>}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      )}

      {readOnly && (
        <p className="text-sm text-slate-500">You have view-only access to this layout.</p>
      )}
    </div>
  );
}