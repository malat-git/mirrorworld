import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api(`/projects/${id}`), api(`/projects/${id}/spaces`)])
      .then(([projectData, spacesData]) => {
        if (cancelled) return;
        setProject(projectData.project);
        setSpaces(spacesData.spaces);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDelete = async () => {
    if (deleting) return;
    if (!window.confirm("Delete this project and its virtual worlds? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await api(`/projects/${id}`, { method: "DELETE" });
      navigate("/projects");
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;

  if (error || !project) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-red-600">{error || "Project not found"}</p>
        <Link to="/projects" className="text-sm text-blue-700 hover:underline">
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/projects" className="text-sm text-blue-700 hover:underline">
        ← Back to projects
      </Link>

      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl text-slate-800">{project.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">{project.description || "No description"}</p>
          <div className="text-xs text-slate-400">
            <p>Type: {project.environmentType.replace("_", " ")}</p>
            <p>Created: {new Date(project.createdAt).toLocaleString()}</p>
            <p>Updated: {new Date(project.updatedAt).toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            <Link
              to={`/projects/${project._id}/edit`}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg text-slate-800">Virtual Worlds</CardTitle>
          <Link
            to={`/projects/${project._id}/spaces/new`}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            + Add virtual world
          </Link>
        </CardHeader>
        <CardContent className="space-y-2">
          {spaces.length === 0 && (
            <p className="text-sm text-slate-500">
              No virtual world yet. Create one to start building your 2D layout.
            </p>
          )}
          {spaces.map((s) => (
            <Link
              key={s._id}
              to={`/spaces/${s._id}`}
              className="block rounded-lg border p-3 hover:bg-blue-50"
            >
              <p className="font-medium text-slate-800">{s.name}</p>
              <p className="text-xs text-slate-500">
                {s.lengthM} m × {s.widthM} m · capacity {s.capacity}
              </p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}