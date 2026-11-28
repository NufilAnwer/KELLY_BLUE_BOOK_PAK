"""
Root Streamlit Cloud Entrypoint for PakValuate Intelligence.
Loads and executes `website/streamlit_app.py` cleanly without module name shadowing.
"""

import importlib.util
import os
import sys

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_FILE = os.path.join(ROOT_DIR, "website", "streamlit_app.py")

if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

_spec = importlib.util.spec_from_file_location("pakvaluate_streamlit_dashboard", APP_FILE)
_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_mod)
_mod.main()
