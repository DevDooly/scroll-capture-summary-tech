"""Common Graphviz setup and visual styling for architecture diagrams."""

from pathlib import Path
import os
import shutil

ROOT = Path(__file__).resolve().parents[2]
IMAGES_DIR = ROOT / "docs" / "images"


def ensure_graphviz() -> Path:
    """Ensure Graphviz `dot` is reachable on PATH and output dir exists."""
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    if shutil.which("dot") is None:
        win_bin = Path(r"C:\Program Files\Graphviz\bin")
        if (win_bin / "dot.exe").is_file():
            os.environ["PATH"] = str(win_bin) + os.pathsep + os.environ.get("PATH", "")
    if shutil.which("dot") is None:
        raise RuntimeError(
            "Graphviz 'dot' executable was not found. "
            "Install it via 'winget install Graphviz.Graphviz' and retry."
        )
    return IMAGES_DIR


GRAPH_ATTR = {
    "fontsize": "18",
    "fontname": "Segoe UI",
    "fontcolor": "#1E293B",
    "bgcolor": "#FFFFFF",
    "pad": "0.55",
    "splines": "spline",
    "nodesep": "0.65",
    "ranksep": "0.85",
    "dpi": "160",
}

NODE_ATTR = {
    "fontsize": "11",
    "fontname": "Segoe UI",
    "fontcolor": "#0F172A",
}

EDGE_ATTR = {
    "fontsize": "9.5",
    "fontname": "Segoe UI",
    "fontcolor": "#334155",
    "color": "#64748B",
    "penwidth": "1.3",
}

CLUSTER_CORE = {
    "bgcolor": "#EFF6FF",
    "pencolor": "#3B82F6",
    "fontcolor": "#1D4ED8",
    "fontsize": "12",
    "fontname": "Segoe UI Semibold",
    "style": "rounded",
    "margin": "18",
}

CLUSTER_COLLAB = {
    "bgcolor": "#F8FAFC",
    "pencolor": "#94A3B8",
    "fontcolor": "#334155",
    "fontsize": "12",
    "fontname": "Segoe UI Semibold",
    "style": "rounded",
    "margin": "18",
}

CLUSTER_SECURITY = {
    "bgcolor": "#FEF3C7",
    "pencolor": "#D97706",
    "fontcolor": "#92400E",
    "fontsize": "12",
    "fontname": "Segoe UI Semibold",
    "style": "rounded",
    "margin": "18",
}

CLUSTER_AI = {
    "bgcolor": "#F0FDF4",
    "pencolor": "#16A34A",
    "fontcolor": "#166534",
    "fontsize": "12",
    "fontname": "Segoe UI Semibold",
    "style": "rounded",
    "margin": "18",
}

CLUSTER_INFRA = {
    "bgcolor": "#F5F3FF",
    "pencolor": "#7C3AED",
    "fontcolor": "#5B21B6",
    "fontsize": "12",
    "fontname": "Segoe UI Semibold",
    "style": "rounded",
    "margin": "18",
}
