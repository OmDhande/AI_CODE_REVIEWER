import ast

class CodeAnalyzer(ast.NodeVisitor):
    def __init__(self):
        self.functions = []
        self.loops = 0
        self.conditionals = 0

    def visit_FunctionDef(self, node):
        self.functions.append(node.name)
        self.generic_visit(node)

    def visit_For(self, node):
        self.loops += 1
        self.generic_visit(node)

    def visit_While(self, node):
        self.loops += 1
        self.generic_visit(node)

    def visit_If(self, node):
        self.conditionals += 1
        self.generic_visit(node)


def analyze_code(code):
    try:
        tree = ast.parse(code)
        analyzer = CodeAnalyzer()
        analyzer.visit(tree)

        return {
            "functions": analyzer.functions,
            "num_functions": len(analyzer.functions),
            "loops": analyzer.loops,
            "conditionals": analyzer.conditionals
        }
    except SyntaxError:
        # Return empty analysis if code can't be parsed as Python
        return {
            "functions": [],
            "num_functions": 0,
            "loops": 0,
            "conditionals": 0
        }
