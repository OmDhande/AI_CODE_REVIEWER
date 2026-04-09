import os
from openai import OpenAI

def get_ai_suggestions(code, language="python"):
    """
    Get AI-powered code review suggestions using OpenAI
    """
    api_key = os.getenv("OPENAI_API_KEY")
    client = None
    
    if api_key:
        client = OpenAI(api_key=api_key)
    
    try:
        if client is None:
            raise Exception("API key not set")
        
        # Create a language-appropriate prompt
        system_prompt = f"You are a senior software engineer reviewing {language} code. Provide concise, practical improvements, optimizations, and identify any bugs or security issues."
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Review this {language} code and provide:\n1. Bugs (if any)\n2. Security issues\n3. Optimizations\n4. Improved version\n\nCode:\n\n{code}"}
            ]
        )
        
        return response.choices[0].message.content
    
    except Exception as e:
        # Fallback to basic suggestions if AI fails
        return generate_basic_suggestions(code, language)


def generate_basic_suggestions(code, language="python"):
    """
    Generate basic rule-based suggestions as fallback
    """
    suggestions = []
    
    # Language-agnostic checks
    if "for" in code or "while" in code:
        suggestions.append("• Consider loop optimization for better performance")
    
    if "while" in code and "true" in code.lower():
        suggestions.append("• Check for infinite loop conditions")
    
    if "if" in code:
        suggestions.append("• Review conditional logic for simplification")
    
    # Python-specific
    if language.lower() == "python":
        if "print(" in code:
            suggestions.append("• Remove debug print statements before production")
        
        if "== None" in code:
            suggestions.append("• Use 'is None' instead of '== None' for Pythonic code")
    
    # JavaScript/C++/Java common patterns
    if language.lower() in ["javascript", "java", "c++"]:
        if "var " in code and language.lower() == "javascript":
            suggestions.append("• Consider using 'let' or 'const' instead of 'var'")
        
        if "==" in code and language.lower() == "javascript":
            suggestions.append("• Consider using '===' for strict equality in JavaScript")
    
    if len(suggestions) == 0:
        suggestions.append("• Add comments and docstrings for better code documentation")
        suggestions.append("• Consider adding error handling")
        suggestions.append("• Review variable naming for clarity")
    
    return "\n".join(suggestions)
