"""Reproducible Chromium acceptance against real research models; no credential output."""
import argparse,os,subprocess,tempfile
from pathlib import Path

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--academic-root',required=True,type=Path);args=parser.parse_args()
    root=Path(__file__).resolve().parents[2]
    with tempfile.TemporaryDirectory(prefix='vl-ml-e2e-') as directory:
        env={**os.environ,'VL_TEST_ACADEMIC_ROOT':str(args.academic_root.resolve()),'ML_LAB_TEST_TOKEN_FILE':directory+'/capability'}
        return subprocess.run(['npx','playwright','test','--config','playwright.ml-lab.config.ts'],cwd=root/'frontend',env=env).returncode
if __name__=='__main__':raise SystemExit(main())
