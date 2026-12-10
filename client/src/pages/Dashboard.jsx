import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/projects")
      .then((data) => {
        if (!cancelled) setProjects(data.projects);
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
  }, []);

  const recent = projects.slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
          <p className="text-sm text-slate-500">Your MirrorWorld overview</p>
        </div>
        <Link
          to="/projects/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + New Project
        </Link>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">Total Projects</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold text-blue-700">
            {loading ? "..." : projects.length}
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">Virtual Worlds</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-400">Available after the builder step</CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">Simulations</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-400">Available after the engine step</CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle>Recent Projects</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {loading && <p className="text-sm text-slate-500">Loading...</p>}
          {!loading && recent.length === 0 && (
            <p className="text-sm text-slate-500">No projects yet. Create your first one.</p>
          )}
          {recent.map((p) => (
            <Link
              key={p._id}
              to={`/projects/${p._id}`}
              className="block rounded-lg border p-3 hover:bg-blue-50"
            >
              <p className="font-medium text-slate-800">{p.name}</p>
              <p className="text-xs text-slate-500">
                Created {new Date(p.createdAt).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}