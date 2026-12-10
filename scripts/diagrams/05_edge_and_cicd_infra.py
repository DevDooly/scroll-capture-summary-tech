"""Render 05-edge-and-cicd-infra.png: Edge web service, Durable Objects, and CI/CD guardrails."""

from diagrams import Cluster, Diagram, Edge
from diagrams.generic.network import Firewall
from diagrams.onprem.ci import GithubActions
from diagrams.onprem.client import Users
from diagrams.onprem.container import Docker
from diagrams.onprem.vcs import Github
from diagrams.programming.language import Javascript, Nodejs, Python
from diagrams.saas.cdn import Cloudflare
from diagrams.saas.chat import Telegram

from _common import (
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
        "Part 4 — Edge Web Service, Real-Time Workers & CI/CD Guardrails",
        filename=str(out_dir / "05-edge-and-cicd-infra"),
        outformat="png",
        show=False,
        direction="LR",
        graph_attr=GRAPH_ATTR,
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        user = Users("Web Users &\nChrome Extension")
        tg = Telegram("Telegram Bot\nNotifications")

        with Cluster("Cloudflare Edge Layer (Yong-SJ Primary / DevDooly Research UI)", graph_attr=CLUSTER_COLLAB):
            pages = Cloudflare("Cloudflare Pages\n(Static Web + Research UI)")
            funcs = Javascript("Pages Functions\n(/api/* + _middleware)")
            scalp_do = Cloudflare("Workers + Durable Objects\n(ScalpDO SQLite State)")
            cron_w = Cloudflare("Cron Worker\n(Scheduled Tasks)")

        with Cluster("Git Guardrails & Boundary Checks (DevDooly Core)", graph_attr=CLUSTER_SECURITY):
            hooks = Github("Git Hooks\n(pre-commit / pre-push)")
            guards = Nodejs("Boundary & Contract\nValidators (Node 22)")

        with Cluster("GitHub Actions CI/CD & Watchdog (Collaborative)", graph_attr=CLUSTER_INFRA):
            ci_fast = GithubActions("ci-web & ci-engine\n(ubuntu-latest)")
            ci_learn = GithubActions("ci-learn & watch\n(Self-Hosted Runner)")
            watchdog = Python("Watchdog & Market\nCron Workflows")
            mini_pc = Docker("Self-Hosted Runner\n(Private Network)")

        with Cluster("Network Security Boundary", graph_attr=CLUSTER_CORE):
            net = Firewall("Private Overlay + LAN\nAdmin Allowlist")

        user >> Edge(label="HTTPS") >> pages
        pages >> Edge(label="REST / JSON") >> funcs
        funcs >> Edge(label="Service Binding") >> scalp_do
        cron_w >> Edge(label="Scheduled Trigger") >> funcs
        funcs >> Edge(label="Webhook") >> tg

        hooks >> Edge(label="Local Check") >> guards
        guards >> Edge(label="PR / Push") >> ci_fast
        ci_fast >> Edge(label="ML Path Filter") >> ci_learn
        ci_learn >> Edge(label="Offload Heavy Tests") >> mini_pc
        mini_pc >> Edge(label="Protected Ingress") >> net
        watchdog >> Edge(label="Health Check / Issue") >> tg


if __name__ == "__main__":
    build()
