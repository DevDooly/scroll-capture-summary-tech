"""Render all architecture diagrams in sequence."""

import importlib
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

MODULES = [
    "01_overall_architecture",
    "02_distributed_orchestration",
    "03_ml_llm_pipeline",
    "04_collaboration_relay",
    "05_edge_and_cicd_infra",
]


def main() -> None:
    for mod_name in MODULES:
        mod = importlib.import_module(mod_name)
        mod.build()
        print(f"Rendered: {mod_name}")


if __name__ == "__main__":
    main()
