"""Render 02-distributed-orchestration.png: Temporal + n8n orchestration."""

from diagrams import Cluster, Diagram, Edge
from diagrams.generic.compute import Rack
from diagrams.onprem.compute import Server
from diagrams.onprem.database import Postgresql
from diagrams.onprem.network import Traefik
from diagrams.onprem.workflow import Airflow
from diagrams.programming.framework import Fastapi
from diagrams.programming.language import Python
from diagrams.saas.cdn import Cloudflare

from _common import (
    CLUSTER_AI,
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
        "Part 1 — Distributed Workflow Orchestration (Temporal + n8n)",
        filename=str(out_dir / "02-distributed-orchestration"),
        outformat="png",
        show=False,
        direction="LR",
        graph_attr=GRAPH_ATTR,
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        caller = Cloudflare("Cloudflare Pages /\nAuthenticated Caller")

        with Cluster("Master Node Ingress (Traefik)", graph_attr=CLUSTER_SECURITY):
            traefik = Traefik("Traefik Reverse Proxy\n/webhook/* Public\n/ Admin Private Allowlist")

        with Cluster("Temporal Control Plane (DevDooly Core)", graph_attr=CLUSTER_CORE):
            gw = Fastapi("FastAPI Gateway\nPOST /webhook/research")
            temporal = Airflow("Temporal Server\n& 30m Schedule")
            pg_state = Postgresql("PostgreSQL\nWorkflow History")
            pg_ledger = Postgresql("PostgreSQL\nEvaluation Ledger")

        with Cluster("n8n Automation Control (DevDooly Core)", graph_attr=CLUSTER_INFRA):
            n8n_master = Server("n8n Master\nHealthcheck & Dispatch")
            n8n_ops = Server("n8n Workflows\n(Loops / Retrain / Rollback)")

        with Cluster("Distributed Worker Pool (Main / Sub Fallback)", graph_attr=CLUSTER_AI):
            main_worker = Python("Main PC Worker\n(Primary Queue)")
            sub_worker = Python("Sub Node Worker\n(Timeout Fallback)")
            ml_worker = Rack("Dedicated ML Worker\n(Pinned Snapshot)")

        caller >> Edge(label="HTTPS TLS") >> traefik
        traefik >> Edge(label="Auth Webhook") >> gw
        traefik >> Edge(label="Auth Webhook") >> n8n_master

        gw >> Edge(label="Start Workflow\nHTTP 202 + Run ID") >> temporal
        temporal >> Edge(label="Persist State") >> pg_state

        temporal >> Edge(label="Primary Dispatch") >> main_worker
        temporal >> Edge(label="Fallback on\nNo-Ack Timeout") >> sub_worker
        temporal >> Edge(label="Panel Hash\nRetrain Task") >> ml_worker

        ml_worker >> Edge(label="Idempotent Receipt\n(record_result)") >> pg_ledger

        n8n_master >> Edge(label="Private Overlay\nHealth & Webhook") >> n8n_ops
        n8n_ops >> Edge(label="Loop Trigger") >> main_worker


if __name__ == "__main__":
    build()
