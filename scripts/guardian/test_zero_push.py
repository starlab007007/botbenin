import ast
import re
import unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]

class ZeroPushTests(unittest.TestCase):
    def test_read_only_schedule_never_deploys_or_pushes_code(self):
        for path in ('waouh-guardian.yml','guardian-resilience.yml'):
            body=(ROOT/'.github/workflows'/path).read_text()
            self.assertIsNone(re.search(r'^\s*(repository_dispatch|workflow_run):',body,re.M),path)
            if path == 'waouh-guardian.yml':
                self.assertIn("if: github.event_name != 'schedule'",body)
                self.assertIn("github.event_name == 'schedule' || needs.deploy.result == 'success'",body)
                activation=body.split('Activate only after healthy baselines',1)[1]
                self.assertIn("if: github.event_name != 'schedule'",activation)
            else:
                self.assertIsNone(re.search(r'^\s*schedule:',body,re.M))
            self.assertIn('contents: read',body)
            self.assertIsNone(re.search(r'\b(?:git\s+(?:commit|push)|gh\s+(?:pr|workflow|api))\b',body),path)
    def test_agent_only_fixed_docker_commands(self):
        tree=ast.parse((ROOT/'scripts/guardian/agent.py').read_text())
        for node in ast.walk(tree):
            if isinstance(node,ast.Call) and isinstance(node.func,ast.Attribute) and isinstance(node.func.value,ast.Name) and node.func.value.id=='subprocess':
                self.assertEqual(node.func.attr,'run')
                self.assertIsInstance(node.args[0],ast.List)
                self.assertEqual(node.args[0].elts[0].value,'docker')
                self.assertIn(node.args[0].elts[1].value,('inspect','restart'))
