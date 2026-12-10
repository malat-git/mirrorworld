import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { getCanvasLayout } from "@/lib/scale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MAX_PEOPLE_PER_SQM = 4;

const spaceSchema = z
  .object({
    name: z.string().trim().min(3, "Name must be at least 3 characters").max(80, "Name is too long"),
    lengthM: z.coerce.number().min(5, "Length must be at least 5 m").max(200, "Length cannot exceed 200 m"),
    widthM: z.coerce.number().min(5, "Width must be at least 5 m").max(200, "Width cannot exceed 200 m"),
    capacity: z.coerce
      .number()
      .int("Capacity must be a whole number")
      .min(1, "Capacity must be at least 1")
      .max(50000, "Capacity is too large"),
    entrances: z.coerce.number().int("Whole number only").min(1, "At least 1 entrance").max(10, "Maximum 10"),
    exits: z.coerce.number().int("Whole number only").min(1, "At least 1 exit").max(10, "Maximum 10"),
  })
  .refine((d) => d.capacity <= d.lengthM * d.widthM * MAX_PEOPLE_PER_SQM, {
    message: `Capacity is too high for this area (maximum ${MAX_PEOPLE_PER_SQM} people per m²)`,
    path: ["capacity"],
  });

function Field({ id, label, error, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function SpaceForm() {
  const { projectId, id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [backProjectId, setBackProjectId] = useState(projectId || "");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(spaceSchema),
    defaultValues: {
      name: "Main Auditorium",
      lengthM: 40,
      widthM: 25,
      capacity: 1200,
      entrances: 2,
      exits: 2,
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    api(`/spaces/${id}`)
      .then((data) => {
        if (cancelled) return;
        const s = data.space;
        setBackProjectId(s.project._id);
        reset({
          name: s.name,
          lengthM: s.lengthM,
          widthM: s.widthM,
          capacity: s.capacity,
          entrances: s.entrances,
          exits: s.exits,
        });
      })
      .catch((err) => {
        if (!cancelled) setServerError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, reset]);

  const lengthM = Number(watch("lengthM"));
  const widthM = Number(watch("widthM"));
  const validSize = lengthM >= 5 && widthM >= 5;
  const layout = validSize ? getCanvasLayout(lengthM, widthM) : null;

  const onSubmit = async (values) => {
    setServerError("");
    try {
      if (isEdit) {
        await api(`/spaces/${id}`, { method: "PUT", body: values });
        navigate(`/spaces/${id}`);
      } else {
        const data = await api(`/projects/${projectId}/spaces`, {
          method: "POST",
          body: values,
        });
        navigate(`/spaces/${data.space._id}`);
      }
    } catch (err) {
      setServerError(err.message);
    }
  };

  const cancelTo = isEdit ? `/spaces/${id}` : `/projects/${projectId}`;

  return (
    <div className="mx-auto max-w-xl">
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-blue-700">
            {isEdit ? "Edit Virtual World" : "New Virtual World (Manual Setup)"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <Field id="name" label="Name" error={errors.name?.message}>
                <Input id="name" {...register("name")} />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field id="lengthM" label="Length (metres)" error={errors.lengthM?.message}>
                  <Input id="lengthM" type="number" step="any" {...register("lengthM")} />
                </Field>
                <Field id="widthM" label="Width (metres)" error={errors.widthM?.message}>
                  <Input id="widthM" type="number" step="any" {...register("widthM")} />
                </Field>
              </div>

              <Field id="capacity" label="Venue capacity (people)" error={errors.capacity?.message}>
                <Input id="capacity" type="number" step="1" {...register("capacity")} />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field id="entrances" label="Entrances" error={errors.entrances?.message}>
                  <Input id="entrances" type="number" step="1" {...register("entrances")} />
                </Field>
                <Field id="exits" label="Exits" error={errors.exits?.message}>
                  <Input id="exits" type="number" step="1" {...register("exits")} />
                </Field>
              </div>

              {layout && (
                <div className="rounded-lg bg-blue-50 p-3 text-sm text-slate-700">
                  <p>
                    Area: <b>{(lengthM * widthM).toFixed(0)} m²</b>
                  </p>
                  <p>
                    Canvas: <b>{layout.widthPx} × {layout.heightPx} px</b>
                  </p>
                  <p>
                    Scale: <b>1 m = {layout.pxPerM.toFixed(1)} px</b> (calculated automatically to fit the canvas)
                  </p>
                </div>
              )}

              {serverError && <p className="text-sm text-red-600">{serverError}</p>}

              <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : isEdit ? "Save changes" : "Create virtual world"}
                </Button>
                <Link
                  to={cancelTo}
                  className="rounded-lg border px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </Link>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}