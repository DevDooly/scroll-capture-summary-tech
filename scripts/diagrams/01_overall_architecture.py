"""Render 01-overall-architecture.png: Full system overview across all domains."""

from diagrams import Cluster, Diagram, Edge
from diagrams.generic.database import SQL
from diagrams.generic.os import Windows
from diagrams.onprem.ci import GithubActions
from diagrams.onprem.client import Users
from diagrams.onprem.compute import Server
from diagrams.onprem.container import Docker
from diagrams.onprem.database import Postgresql
from diagrams.onprem.network import Traefik
from diagrams.onprem.workflow import Airflow
from diagrams.programming.framework import Fastapi
from diagrams.programming.language import Python
from diagrams.saas.cdn import Cloudflare
from diagrams.saas.chat import Telegram

from _common import (
    CLUSTER_AI,
    CLUSTER_COLLAB,
    CLUSTER_CORE,
    CLUSTER_INFRA,
    CLUSTER_SECURITY,
    EDGE_ATTR,
    GRAPH_ATTR,
    NODE_ATTR,
    ensure_graphviz,
)


def build() -> None:
    out_dir = ensure_graphviz()
    with Diagram(
        "scroll-capture-summary — Overall System Architecture",
        filename=str(out_dir / "01-overall-architecture"),
        outformat="png",
        show=False,
        direction="LR",
        graph_attr=GRAPH_ATTR,
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        user = Users("Users / Operators\n& Browser Extension")
        tg = Telegram("Telegram Bot\nAlerts & Commands")

        with Cluster("Edge & Web Service (Collaborative / Yong-SJ Primary)", graph_attr=CLUSTER_COLLAB):
            cf_pages = Cloudflare("Cloudflare Pages\n& Functions API")
            cf_do = Cloudflare("Workers +\nDurable Objects (ScalpDO)")

        with Cluster("Control Plane & Orchestration (DevDooly Core)", graph_attr=CLUSTER_CORE):
            traefik = Traefik("Traefik Proxy\n(Path Split + Allowlist)")
            gw = Fastapi("FastAPI\nWebhook Gateway")
            temporal = Airflow("Temporal Server\n& Schedules")
            pg = Postgresql("PostgreSQL\n(Workflow & Eval Ledger)")
            n8n = Server("n8n Master /\nWorker Nodes")

        with Cluster("AI / ML Runtime & Resource Guard (DevDooly Core)", graph_attr=CLUSTER_AI):
            mem_guard = Windows("Windows Host\nMemory Guard")
            ml_worker = Python("ML Workers\n(XGBoost / Backtrader)")
            ollama = Server("Local Ollama LLM\n(Grounded Diagnosis)")

        with Cluster("Multi-Device Handoff & Relay (DevDooly Core)", graph_attr=CLUSTER_SECURITY):
            relay = Cloudflare("Worker Relay\n(Service Binding Auth)")
            collab_db = SQL("SQLite Handoff\n(Optimistic Lock + TX)")

        with Cluster("CI/CD & Verification (Collaborative)", graph_attr=CLUSTER_INFRA):
            gha = GithubActions("GitHub Actions\n(5 Workflows)")
            runner = Docker("Self-Hosted Runner\n& Watchdog")

        user >> Edge(label="HTTPS") >> cf_pages
        cf_pages >> Edge(label="Service Binding") >> cf_do
        cf_pages >> Edge(label="Webhook") >> tg

        cf_pages >> Edge(label="HTTPS /webhook/*") >> traefik
        traefik >> Edge(label="REST") >> gw
        traefik >> Edge(label="Webhook") >> n8n
        gw >> Edge(label="gRPC / HTTP 202") >> temporal
        temporal >> Edge(label="State / Ledger") >> pg

        temporal >> Edge(label="Task Queue") >> ml_worker
        n8n >> Edge(label="Private Overlay\nDispatch") >> ml_worker
        mem_guard >> Edge(label="Admission Gate") >> ml_worker
        ml_worker >> Edge(label="JSON Schema\nValidation") >> ollama
        ml_worker >> Edge(label="Read-Only\nResults") >> cf_pages

        user >> Edge(label="Handoff Sync") >> relay
        relay >> Edge(label="Internal Bridge") >> collab_db

        gha >> Edge(label="CI / Schedule") >> runner
        runner >> Edge(label="Health & Alerts") >> tg


if __name__ == "__main__":
    build()
