import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Project name must be at least 3 characters")
    .max(80, "Project name is too long"),
  description: z.string().trim().max(500, "Description is too long"),
});

export default function ProjectForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(isEdit);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    api(`/projects/${id}`)
      .then((data) => {
        if (!cancelled) {
          reset({
            name: data.project.name,
            description: data.project.description || "",
          });
        }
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

  const onSubmit = async (values) => {
    setServerError("");
    try {
      if (isEdit) {
        await api(`/projects/${id}`, { method: "PUT", body: values });
        navigate(`/projects/${id}`);
      } else {
        const data = await api("/projects", { method: "POST", body: values });
        navigate(`/projects/${data.project._id}`);
      }
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-blue-700">
            {isEdit ? "Edit Project" : "New Project"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="name">Project name</Label>
                <Input id="name" placeholder="Tech Symposium 2026" {...register("name")} />
                {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="What event or place are you simulating?"
                  className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              {serverError && <p className="text-sm text-red-600">{serverError}</p>}

              <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : isEdit ? "Save changes" : "Create project"}
                </Button>
                <Link
                  to={isEdit ? `/projects/${id}` : "/projects"}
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