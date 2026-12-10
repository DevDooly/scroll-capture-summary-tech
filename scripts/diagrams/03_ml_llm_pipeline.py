"""Render 03-ml-llm-pipeline.png: ML research loop, memory guard, and grounded LLM diagnosis."""

from diagrams import Cluster, Diagram, Edge
from diagrams.generic.os import Windows
from diagrams.generic.storage import Storage
from diagrams.onprem.compute import Server
from diagrams.programming.language import Nodejs, Python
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
        "Part 2 — AI / ML Research Pipeline, Memory Guard & Grounded LLM",
        filename=str(out_dir / "03-ml-llm-pipeline"),
        outformat="png",
        show=False,
        direction="LR",
        graph_attr=GRAPH_ATTR,
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        with Cluster("Windows Host Admission Control (DevDooly Core)", graph_attr=CLUSTER_SECURITY):
            probe = Windows("Host Memory Probe\n(Available RAM +\nObserved Timestamp)")
            gate = Python("Admission Gate\n(Freshness Check +\nConcurrency Cap)")

        with Cluster("Causal ML & Replay Engine (DevDooly Core)", graph_attr=CLUSTER_AI):
            data_snap = Storage("Read-Only\nHistorical Snapshots")
            ml_engine = Python("Python ML Engine\n(XGBoost / Pandas /\nBacktrader)")
            shadow = Nodejs("Shadow Replay &\nPaper Adapter")

        with Cluster("Grounded Local LLM Diagnosis (DevDooly Core)", graph_attr=CLUSTER_CORE):
            schema_gen = Python("Observed Cause\nSchema Builder")
            ollama = Server("Local Ollama LLM\n(Structured Output)")
            validator = Python("Post-Response\nAllowlist Validator")

        with Cluster("Model Promotion & Publishing", graph_attr=CLUSTER_INFRA):
            hotswap = Nodejs("Zero-Downtime\nChampion Hot-Swap")
            dashboard = Cloudflare("Read-Only Research\nDashboard (Pages)")

        probe >> Edge(label="Fresh Metric") >> gate
        gate >> Edge(label="Admit / Cap\nBefore Heavy Imports") >> ml_engine
        data_snap >> Edge(label="RO Volume\nCausal Split") >> ml_engine

        ml_engine >> Edge(label="Candidate Model") >> shadow
        ml_engine >> Edge(label="Observed Failure\nCauses") >> schema_gen

        schema_gen >> Edge(label="Dynamic JSON Schema") >> ollama
        ollama >> Edge(label="Candidate Diagnosis") >> validator
        validator >> Edge(label="Reject Out-of-List /\nAccept Verified") >> dashboard

        shadow >> Edge(label="Verified Metrics") >> hotswap
        hotswap >> Edge(label="Atomic Swap") >> dashboard


if __name__ == "__main__":
    build()
