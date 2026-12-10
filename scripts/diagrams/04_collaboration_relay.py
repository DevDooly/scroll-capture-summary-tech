"""Render 04-collaboration-relay.png: Multi-device handoff ledger and isolated relay."""

from diagrams import Cluster, Diagram, Edge
from diagrams.generic.database import SQL
from diagrams.generic.network import Firewall
from diagrams.onprem.client import Client
from diagrams.onprem.container import Docker
from diagrams.programming.language import Python
from diagrams.saas.cdn import Cloudflare

from _common import (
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
        "Part 3 — Multi-Device Collaboration Ledger & Secure Relay",
        filename=str(out_dir / "04-collaboration-relay"),
        outformat="png",
        show=False,
        direction="LR",
        graph_attr=GRAPH_ATTR,
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        with Cluster("Multi-Device AI / Operator Nodes", graph_attr=CLUSTER_INFRA):
            node_a = Client("Main PC Node\n(Read v1 -> Update v1)")
            node_b = Client("Secondary Node\n(Read v1 -> Update v1)")

        with Cluster("Edge Auth & Relay Layer (DevDooly Core)", graph_attr=CLUSTER_SECURITY):
            relay = Cloudflare("Cloudflare Worker Relay\n(Service Binding Auth)")
            bridge = Docker("Outbound Bridge\nContainer (cap_drop: ALL)")

        with Cluster("Isolated Internal Network (internal: true)", graph_attr=CLUSTER_CORE):
            guard = Firewall("Internal-Only\nNetwork Boundary")
            api = Python("Collaboration Server\n(Optimistic Version Check)")
            sqlite = SQL("SQLite State & Audit\n(Single TX: Current + History)")

        node_a >> Edge(label="HTTPS + Version") >> relay
        node_b >> Edge(label="HTTPS + Version") >> relay

        relay >> Edge(label="Authenticated\nTunnel / Origin Key") >> bridge
        bridge >> Edge(label="Internal HTTP") >> guard
        guard >> Edge(label="Verify Version") >> api
        api >> Edge(label="Atomic TX\n(409 on Conflict)") >> sqlite


if __name__ == "__main__":
    build()
