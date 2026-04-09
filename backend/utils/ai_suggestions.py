import os
import json
from openai import OpenAI

def get_ai_suggestions(code, language="python"):
    """
    Get AI-powered code review suggestions using OpenAI
    Returns structured JSON with bugs, optimizations, security, and improved code
    """
    api_key = os.getenv("OPENAI_API_KEY")
    client = None
    
    if api_key:
        client = OpenAI(api_key=api_key)
    
    try:
        if client is None:
            raise Exception("API key not set")
        
        # Create a structured prompt for better output
        system_prompt = f"""You are a senior software engineer reviewing {language} code. 
Analyze the code and return a JSON response with the following structure:
{{
  "bugs": ["list of bugs found"],
  "security": ["list of security issues"],
  "optimizations": ["list of optimization suggestions"],
  "improved_code": "the improved version of the code"
}}

If no issues found in a category, return an empty array. Be specific and actionable."""
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Analyze this {language} code:\n\n{code}"}
            ],
            response_format={"type": "json_object"}
        )
        
        # Parse the JSON response
        result = json.loads(response.choices[0].message.content)
        return result
    
    except Exception as e:
        # Fallback to basic suggestions if AI fails
        return generate_basic_suggestions_structured(code, language)


def generate_basic_suggestions_structured(code, language="python"):
    """
    Generate structured rule-based suggestions as fallback
    """
    bugs = []
    security = []
    optimizations = []
    
    # Bug detection
    if language.lower() == "python":
        if "== None" in code:
            bugs.append("Use 'is None' instead of '== None' for None comparisons")
        if "except:" in code and "except Exception:" not in code:
            bugs.append("Bare except clause catches all exceptions including system exits")
    
    # Security issues
    if "eval(" in code:
        security.append("Using eval() is dangerous - it executes arbitrary code")
    if "exec(" in code:
        security.append("Using exec() can lead to code injection vulnerabilities")
    if "pickle" in code:
        security.append("Pickle can execute arbitrary code during deserialization")
    if "input(" in code and language.lower() == "python":
        security.append("Validate and sanitize user input to prevent injection attacks")
    if "password" in code.lower() and ("=" in code or ":" in code):
        security.append("Avoid hardcoding passwords in source code")
    
    # Optimizations
    if "for" in code or "while" in code:
        optimizations.append("Consider loop optimization and caching repeated calculations")
    if "+" in code and "str" in code:
        optimizations.append("For string concatenation in loops, use join() for better performance")
    if language.lower() == "python":
        if "range(len(" in code:
            optimizations.append("Use enumerate() instead of range(len()) for more Pythonic code")
    
    if language.lower() == "javascript":
        if "var " in code:
            optimizations.append("Use 'let' or 'const' instead of 'var' for better scoping")
        if "==" in code:
            optimizations.append("Use '===' for strict equality checks in JavaScript")
    
    # Generate improved code suggestion
    improved_code = None
    if bugs or optimizations:
        improved_code = f"# Suggested improvements:\n# - Fix identified bugs\n# - Apply security best practices\n# - Optimize performance bottlenecks\n\n{code}"
    
    return {
        "bugs": bugs if bugs else ["No major bugs detected"],
        "security": security if security else ["No obvious security issues found"],
        "optimizations": optimizations if optimizations else ["Code looks reasonable, consider adding error handling and documentation"],
        "improved_code": improved_code
    }
