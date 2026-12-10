import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/useAuth";
import { getCanvasLayout } from "@/lib/scale";
import LayoutEditor from "@/components/LayoutEditor";
import ThreeView from "@/components/ThreeView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SpaceView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [tab, setTab] = useState("2d");

  const readOnly = user.role !== "organizer";

  useEffect(() => {
    let cancelled = false;
    api(`/spaces/${id}`)
      .then((data) => {
        if (!cancelled) setSpace(data.space);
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
    if (!window.confirm("Delete this virtual world? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await api(`/spaces/${id}`, { method: "DELETE" });
      navigate(`/projects/${space.project._id}`);
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;

  if (error || !space) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-red-600">{error || "Virtual world not found"}</p>
        <Link to="/projects" className="text-sm text-blue-700 hover:underline">
          Back to projects
        </Link>
      </div>
    );
  }

  const layout = getCanvasLayout(space.lengthM, space.widthM);

  const tabClass = (name) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${
      tab === name ? "bg-blue-600 text-white" : "border bg-white text-slate-700 hover:bg-blue-50"
    }`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to={`/projects/${space.project._id}`} className="text-sm text-blue-700 hover:underline">
        ← Back to {space.project.name}
      </Link>

      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl text-slate-800">{space.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
            <p>
              Size: <b>{space.lengthM} m × {space.widthM} m</b>
            </p>
            <p>
              Area: <b>{(space.lengthM * space.widthM).toFixed(0)} m²</b>
            </p>
            <p>
              Capacity: <b>{space.capacity}</b>
            </p>
            <p>
              Entrances: <b>{space.entrances}</b>
            </p>
            <p>
              Exits: <b>{space.exits}</b>
            </p>
            <p>
              Scale: <b>1 m = {layout.pxPerM.toFixed(1)} px</b>
            </p>
          </div>

          <div className="flex gap-2">
            <button onClick={() => setTab("2d")} className={tabClass("2d")}>
              2D editor
            </button>
            <button onClick={() => setTab("3d")} className={tabClass("3d")}>
              3D view
            </button>
          </div>

          <div className={tab === "2d" ? "" : "hidden"}>
            <LayoutEditor key={space._id} space={space} readOnly={readOnly} />
          </div>

          {tab === "3d" && <ThreeView key={space._id} spaceId={space._id} />}

          {!readOnly && (
            <div className="flex gap-2 border-t pt-4">
              <Link
                to={`/spaces/${space._id}/edit`}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Edit settings
              </Link>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}